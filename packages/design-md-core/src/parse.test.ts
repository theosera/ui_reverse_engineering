import { describe, expect, it } from "vitest";
import { parseDesignMarkdown } from "./index.js";

const SAMPLE_KIT = `
## Color Palette

### Primary
#6366F1
CTAs, active states.

### Secondary
#20970B
Brand highlight.

## Typography

Display [General Sans](https://fonts.google.com/specimen/General%20Sans)· 72px · bold

Every letter tells a story worth reading.

Body [DM Sans](https://fonts.google.com/specimen/DM%20Sans)· 15px · regular

Body sample paragraph here.

## Spacing

Base: 4px

4px

8px

16px

## Components

### Buttons

Primary / Secondary labels.

### Cards

Card Title — sample body.

## Do's & Don'ts

### Do

- Use indigo only for interactive elements.
- Maintain the spacing grid.

### Don't

- Use pure black for text.
`;

describe("parseDesignMarkdown", () => {
  it("extracts structured tokens from a kit-like document", () => {
    const { model, validation } = parseDesignMarkdown(SAMPLE_KIT);
    expect(validation.isDesignMd).toBe(true);
    expect(model.colors.length).toBeGreaterThanOrEqual(2);
    expect(model.typography.length).toBeGreaterThanOrEqual(2);
    expect(model.spacing?.steps.length).toBeGreaterThanOrEqual(3);
    expect(model.components.some((c) => c.name === "Buttons")).toBe(true);
    expect(model.dosDonts?.dos.length).toBeGreaterThanOrEqual(1);
  });

  it("rejects plain notes without design substance", () => {
    const md = `# Journal\n\n## Thoughts\n\nNothing design-related here.\n`;
    const { validation } = parseDesignMarkdown(md);
    expect(validation.isDesignMd).toBe(false);
  });
});
