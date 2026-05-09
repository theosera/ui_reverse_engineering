import {
  type ComponentSection,
  type DesignColor,
  type DesignModel,
  type DosDonts,
  type SpacingScale,
  type TypographyScaleItem,
} from "./types.js";
import { classifySection } from "./sections.js";
import { splitMarkdownByHeadings, type MarkdownSection } from "./markdown.js";

const HEX_SOURCE = "#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})\\b";

function hexRegex(): RegExp {
  return new RegExp(HEX_SOURCE, "g");
}

function extractHexList(text: string): string[] {
  const set = new Set<string>();
  const re = hexRegex();
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    set.add(normalizeHex(`#${m[1]}`));
  }
  return [...set];
}

function normalizeHex(hex: string): string {
  let h = hex.trim();
  if (h.length === 4 && h.startsWith("#")) {
    const r = h[1]!;
    const g = h[2]!;
    const b = h[3]!;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return h.toUpperCase();
}

/** Parse Color Palette section — supports "### Name" blocks or "Name\n\n#HEX" patterns */
export function extractColors(sectionBody: string): DesignColor[] {
  const colors: DesignColor[] = [];
  const blocks = sectionBody.split(/\n(?=###\s)/);

  for (const block of blocks) {
    const trimmed = block.trim();
    if (!trimmed) continue;

    const sub = trimmed.match(/^###\s+(.+)\s*\n([\s\S]*)$/);
    if (sub) {
      const name = sub[1]!.trim();
      const rest = sub[2]!;
      const hexMatch = rest.match(new RegExp(HEX_SOURCE, "i"));
      const hex = hexMatch ? normalizeHex(hexMatch[0]!) : "";
      const description = rest
        .replace(new RegExp(HEX_SOURCE, "gi"), "")
        .replace(/\n+/g, " ")
        .trim();
      if (hex) colors.push({ name, hex, description: description || undefined });
      continue;
    }

    const lines = trimmed.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length >= 2) {
      const maybeName = lines[0]!;
      const hexLine = lines.find((l) => new RegExp(HEX_SOURCE, "i").test(l));
      if (hexLine) {
        const hxMatch = hexLine.match(new RegExp(HEX_SOURCE, "i"));
        const hx = normalizeHex(hxMatch?.[0] ?? "");
        const desc = lines
          .slice(1)
          .join(" ")
          .replace(hexLine, "")
          .replace(new RegExp(HEX_SOURCE, "gi"), "")
          .trim();
        if (hx) colors.push({ name: maybeName, hex: hx, description: desc || undefined });
      }
    }
  }

  // Fallback: flat list of hex with preceding capitalized token line
  if (colors.length === 0) {
    const paras = sectionBody.split(/\n\n+/);
    for (const p of paras) {
      const ls = p.split("\n").map((x) => x.trim()).filter(Boolean);
      if (ls.length < 2) continue;
      const name = ls[0]!;
      const hexLine = ls.find((l) => new RegExp(HEX_SOURCE, "i").test(l));
      if (!hexLine) continue;
      const hxMatch = hexLine.match(new RegExp(HEX_SOURCE, "i"));
      const hx = normalizeHex(hxMatch?.[0] ?? "");
      const description = ls
        .slice(1)
        .join(" ")
        .replace(hexLine, "")
        .replace(new RegExp(HEX_SOURCE, "gi"), "")
        .trim();
      if (hx && name.length < 80) colors.push({ name, hex: hx, description: description || undefined });
    }
  }

  return dedupeColors(colors);
}

function dedupeColors(colors: DesignColor[]): DesignColor[] {
  const seen = new Set<string>();
  const out: DesignColor[] = [];
  for (const c of colors) {
    const k = `${c.name}:${c.hex}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(c);
  }
  return out;
}

/** Typography lines like: Display [General Sans](url)· 72px · bold */
export function extractTypography(sectionBody: string): TypographyScaleItem[] {
  const items: TypographyScaleItem[] = [];
  const lines = sectionBody.split("\n");

  const typoLine =
    /^(.+?)\s*\[([^\]]+)\]\(([^)]+)\)\s*·\s*([^·]+)\s*·\s*(.+)$/;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!.trim();
    const m = line.match(typoLine);
    if (m) {
      const sample =
        lines[i + 1]?.trim() &&
        !lines[i + 1]!.trim().startsWith("#") &&
        !lines[i + 1]!.match(typoLine)
          ? lines[i + 1]!.trim()
          : undefined;

      items.push({
        role: m[1]!.trim(),
        fontFamily: m[2]!.trim(),
        fontUrl: m[3]!.trim(),
        size: m[4]!.trim(),
        weight: m[5]!.trim(),
        sampleText: sample,
      });
      if (sample) i++;
    }
  }

  return items;
}

export function extractSpacing(sectionBody: string): SpacingScale | undefined {
  const baseMatch = sectionBody.match(/base\s*:\s*(\d+\s*px)/i);
  const steps: string[] = [];
  const pxMatches = sectionBody.matchAll(/\b(\d+)\s*px\b/g);
  for (const m of pxMatches) {
    steps.push(`${m[1]}px`);
  }
  const unique = [...new Set(steps)];
  if (!baseMatch && unique.length === 0) return undefined;
  return {
    base: baseMatch?.[1]?.replace(/\s+/g, "") ?? undefined,
    steps: unique,
  };
}

/** Components: ### Subsections under ## Components */
export function extractComponents(sectionBody: string): ComponentSection[] {
  const parts = sectionBody.split(/\n(?=###\s)/);
  const out: ComponentSection[] = [];
  for (const p of parts) {
    const m = p.match(/^###\s+(.+)\s*\n?([\s\S]*)$/);
    if (m) {
      out.push({ name: m[1]!.trim(), bodyMarkdown: m[2]!.trim() });
    }
  }
  return out;
}

export function extractDosDonts(sectionBody: string): DosDonts | undefined {
  const dos: string[] = [];
  const donts: string[] = [];
  let mode: "none" | "do" | "dont" = "none";

  const lines = sectionBody.split("\n");
  for (const raw of lines) {
    const line = raw.trim();
    if (/^###\s+do\b/i.test(line)) {
      mode = "do";
      continue;
    }
    if (/^###\s+don't/i.test(line) || /^###\s+dont\b/i.test(line)) {
      mode = "dont";
      continue;
    }
    if (line.startsWith("#")) {
      mode = "none";
      continue;
    }
    const bullet = line.match(/^[-*]\s+(.+)/);
    if (bullet && mode !== "none") {
      if (mode === "do") dos.push(bullet[1]!.trim());
      else donts.push(bullet[1]!.trim());
    }
  }

  if (dos.length === 0 && donts.length === 0) return undefined;
  return { dos, donts };
}

function emptyModel(): DesignModel {
  return {
    colors: [],
    typography: [],
    components: [],
    detectedSections: [],
  };
}

export function extractDesignModel(markdown: string): DesignModel {
  const model = emptyModel();
  const sections = splitMarkdownByHeadings(markdown, 2);

  const sectionTitles = sections.filter((s) => s.level === 2).map((s) => s.title);
  model.detectedSections = sectionTitles;

  const byKind = new Map<string, MarkdownSection[]>();
  for (const sec of sections) {
    if (sec.level !== 2) continue;
    const kind = classifySection(sec.title);
    if (!kind) continue;
    const list = byKind.get(kind) ?? [];
    list.push(sec);
    byKind.set(kind, list);
  }

  const palette = byKind.get("colorPalette");
  if (palette?.[0]) model.colors = extractColors(palette[0].body);

  const typo = byKind.get("typography");
  if (typo?.[0]) model.typography = extractTypography(typo[0].body);

  const spacing = byKind.get("spacing");
  if (spacing?.[0]) model.spacing = extractSpacing(spacing[0].body);

  const comps = byKind.get("components");
  if (comps?.[0]) model.components = extractComponents(comps[0].body);

  const dd = byKind.get("dosDonts");
  if (dd?.[0]) model.dosDonts = extractDosDonts(dd[0].body);

  return model;
}

/** Designer signal: hex tokens anywhere (for validator scoring) */
export function countDesignSignals(markdown: string): {
  hexCount: number;
  hasKnownHeading: boolean;
} {
  const hex = extractHexList(markdown).length;
  const sections = splitMarkdownByHeadings(markdown, 2);
  const titles = sections.filter((s) => s.level === 2).map((s) => classifySection(s.title));
  const hasKnownHeading = titles.some((t) => t !== null);
  return { hexCount: hex, hasKnownHeading };
}
