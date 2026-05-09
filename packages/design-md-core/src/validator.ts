import type { DesignModel, ValidationResult } from "./types.js";
import { splitMarkdownByHeadings } from "./markdown.js";
import { classifySection } from "./sections.js";
import { countDesignSignals } from "./extract.js";

const REQUIRED_HEADING_KEYS = new Set(["colorPalette", "typography", "spacing", "components"]);

function structuralHeadingHits(markdown: string): number {
  const sections = splitMarkdownByHeadings(markdown, 2);
  let hits = 0;
  for (const s of sections) {
    if (s.level !== 2) continue;
    const k = classifySection(s.title);
    if (k && REQUIRED_HEADING_KEYS.has(k)) hits++;
  }
  return hits;
}

function modelStrength(model: DesignModel): number {
  let score = 0;
  score += Math.min(model.colors.length * 8, 40);
  score += Math.min(model.typography.length * 6, 30);
  if (model.spacing && model.spacing.steps.length > 0) score += 10;
  score += Math.min(model.components.length * 5, 15);
  if (model.dosDonts && (model.dosDonts.dos.length || model.dosDonts.donts.length)) score += 10;
  return Math.min(score, 100);
}

/**
 * Heuristic: design.md if recognized ## sections exist AND extracted model has minimal substance.
 */
export function validateDesignMarkdown(markdown: string, model: DesignModel): ValidationResult {
  const reasons: string[] = [];
  const trimmed = markdown.trim();
  if (!trimmed) {
    return { isDesignMd: false, reasons: ["Empty document"], score: 0 };
  }

  const headingHits = structuralHeadingHits(trimdown(markdown));
  const signals = countDesignSignals(markdown);
  const strength = modelStrength(model);

  if (headingHits >= 1) {
    reasons.push(`Matched ${headingHits} core design section heading(s)`);
  }
  if (signals.hexCount > 0) {
    reasons.push(`Found ${signals.hexCount} hex color token(s)`);
  }

  const hasCoreHeading = headingHits >= 1;
  const ddCount =
    (model.dosDonts?.dos.length ?? 0) + (model.dosDonts?.donts.length ?? 0);
  const hasSubstance =
    model.colors.length >= 2 ||
    model.typography.length >= 2 ||
    model.components.length >= 1 ||
    (model.spacing?.steps.length ?? 0) >= 3 ||
    ddCount >= 3;

  const isDesignMd = hasCoreHeading && hasSubstance;

  let score = strength;
  if (!hasCoreHeading) score = Math.min(score, 40);
  if (!hasSubstance) score = Math.min(score, 30);

  if (!isDesignMd) {
    if (!hasCoreHeading)
      reasons.push(
        "No recognized ## sections (Color Palette / Typography / Spacing / Components)"
      );
    if (!hasSubstance)
      reasons.push("Insufficient extracted design tokens — looks like plain Markdown");
  }

  return {
    isDesignMd,
    reasons,
    score,
  };
}

function trimdown(md: string): string {
  return md.trim();
}
