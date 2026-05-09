export type DesignSectionKind =
  | "colorPalette"
  | "typography"
  | "spacing"
  | "components"
  | "elevation"
  | "dosDonts";

/** Normalize heading text for matching (ASCII folding for MVP). */
export function normalizeSectionTitle(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[’']/g, "'")
    .toLowerCase();
}

export const DESIGN_SECTION_ALIASES: Record<string, DesignSectionKind> = {
  "color palette": "colorPalette",
  typography: "typography",
  spacing: "spacing",
  components: "components",
  "elevation & depth": "elevation",
  "elevation and depth": "elevation",
  "do's & don'ts": "dosDonts",
  "dos & don'ts": "dosDonts",
  "dos and donts": "dosDonts",
  "do and don't": "dosDonts",
};

export function classifySection(heading: string): DesignSectionKind | null {
  const n = normalizeSectionTitle(heading);
  const hit = DESIGN_SECTION_ALIASES[n];
  return hit ?? null;
}
