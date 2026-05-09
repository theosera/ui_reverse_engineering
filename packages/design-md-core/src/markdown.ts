export interface MarkdownSection {
  level: number;
  title: string;
  body: string;
}

/**
 * Split markdown on ATX headings (# …). Only headings at exactly `minLevel` start a new section;
 * deeper headings (e.g. ### under ##) stay inside the current section body — required for design kits.
 */
export function splitMarkdownByHeadings(markdown: string, minLevel = 2): MarkdownSection[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const sections: MarkdownSection[] = [];
  let current: MarkdownSection | null = null;

  const headingRe = /^(#{1,6})\s+(.+)$/;

  for (const line of lines) {
    const m = line.match(headingRe);
    if (m) {
      const level = m[1]!.length;
      const title = m[2]!.trim();
      if (level === minLevel) {
        if (current) sections.push(current);
        current = { level, title, body: "" };
        continue;
      }
    }
    if (current) {
      current.body += (current.body ? "\n" : "") + line;
    }
  }
  if (current) sections.push(current);

  return sections.map((s) => ({ ...s, body: s.body.trimEnd() }));
}
