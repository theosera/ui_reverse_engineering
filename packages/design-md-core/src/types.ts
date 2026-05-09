/**
 * Structured representation extracted from a design-oriented Markdown document.
 * Obsidian プラグインやデスクトップアプリからもそのまま参照できるよう、フレームワーク非依存のプレーンオブジェクト。
 */
export interface DesignColor {
  /** Token label e.g. Primary */
  name: string;
  hex: string;
  /** Free-form usage notes from the doc */
  description?: string;
}

export interface TypographyScaleItem {
  /** e.g. Display, Headline, Body */
  role: string;
  fontFamily?: string;
  /** Google Fonts etc. */
  fontUrl?: string;
  size?: string;
  weight?: string;
  /** Sample paragraph shown under the scale row */
  sampleText?: string;
}

export interface SpacingScale {
  /** e.g. "4px" */
  base?: string;
  /** Ordered steps e.g. ["4px","8px",...] */
  steps: string[];
}

export interface ComponentSection {
  /** Subheading under Components e.g. Buttons */
  name: string;
  /** Raw markdown slice for lightweight rendering */
  bodyMarkdown: string;
}

export interface DosDonts {
  dos: string[];
  donts: string[];
}

/** Minimal schema MVP — extend as more kits appear */
export interface DesignModel {
  colors: DesignColor[];
  typography: TypographyScaleItem[];
  spacing?: SpacingScale;
  components: ComponentSection[];
  dosDonts?: DosDonts;
  /** Section titles detected (for debugging / UI) */
  detectedSections: string[];
}

export interface ValidationResult {
  /** Passes structural / heuristic gates */
  isDesignMd: boolean;
  reasons: string[];
  /** 0–100 heuristic confidence */
  score: number;
}

export interface ParseResult {
  model: DesignModel;
  validation: ValidationResult;
}
