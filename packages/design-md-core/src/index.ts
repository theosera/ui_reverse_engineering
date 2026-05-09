export type {
  ComponentSection,
  DesignColor,
  DesignModel,
  DosDonts,
  ParseResult,
  SpacingScale,
  TypographyScaleItem,
  ValidationResult,
} from "./types.js";
export { extractDesignModel, countDesignSignals } from "./extract.js";
export { validateDesignMarkdown } from "./validator.js";
export { splitMarkdownByHeadings } from "./markdown.js";
export type { MarkdownSection } from "./markdown.js";
export { classifySection, normalizeSectionTitle, DESIGN_SECTION_ALIASES } from "./sections.js";

import type { ParseResult } from "./types.js";
import { extractDesignModel } from "./extract.js";
import { validateDesignMarkdown } from "./validator.js";

/** Parse markdown into DesignModel + validation result */
export function parseDesignMarkdown(markdown: string): ParseResult {
  const model = extractDesignModel(markdown);
  const validation = validateDesignMarkdown(markdown, model);
  return { model, validation };
}
