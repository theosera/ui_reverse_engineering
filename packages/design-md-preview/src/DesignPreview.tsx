import type { CSSProperties } from "react";
import type { DesignModel, ValidationResult } from "design-md-core";
import { shell } from "./styles.js";

export interface DesignPreviewProps {
  model: DesignModel;
  validation: ValidationResult;
}

export function DesignPreview({ model, validation }: DesignPreviewProps) {
  if (!validation.isDesignMd) {
    return (
      <div style={emptyWrap}>
        <p style={title}>No design preview</p>
        <p style={muted}>
          This Markdown doesn&apos;t look like a design kit (missing recognized sections or
          extractable tokens).
        </p>
        {validation.reasons.length > 0 && (
          <ul style={reasonList}>
            {validation.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div style={previewRoot}>
      <header style={header}>
        <span style={badge}>Live preview</span>
        <span style={score}>Confidence {validation.score}%</span>
      </header>

      {model.colors.length > 0 && (
        <section style={section}>
          <h2 style={h2}>Color Palette</h2>
          <div style={colorGrid}>
            {model.colors.map((c) => (
              <article key={`${c.name}-${c.hex}`} style={colorCard}>
                <div
                  style={{
                    ...swatch,
                    backgroundColor: c.hex,
                    border:
                      parseLuminance(c.hex) > 0.85 ? `1px solid ${shell.border}` : undefined,
                  }}
                  title={c.hex}
                />
                <div style={colorMeta}>
                  <strong style={strong}>{c.name}</strong>
                  <code style={code}>{c.hex}</code>
                  {c.description && <p style={small}>{c.description}</p>}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {model.typography.length > 0 && (
        <section style={section}>
          <h2 style={h2}>Typography</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {model.typography.map((t) => (
              <article key={t.role + (t.size ?? "")} style={typeCard}>
                <div style={typeMeta}>
                  <strong style={strong}>{t.role}</strong>
                  <span style={small}>
                    {t.fontFamily && `${t.fontFamily}`}
                    {t.size && ` · ${t.size}`}
                    {t.weight && ` · ${t.weight}`}
                  </span>
                </div>
                {t.sampleText && (
                  <p
                    style={{
                      ...typeSample,
                      fontFamily: t.fontFamily ? `"${t.fontFamily}", system-ui` : undefined,
                      fontWeight: mapWeight(t.weight),
                      fontSize: parsePx(t.size) ?? 15,
                    }}
                  >
                    {t.sampleText}
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {model.spacing && model.spacing.steps.length > 0 && (
        <section style={section}>
          <h2 style={h2}>Spacing</h2>
          {model.spacing.base && (
            <p style={mutedSmall}>Base: {model.spacing.base}</p>
          )}
          <div style={spacingRow}>
            {model.spacing.steps.map((s) => (
              <span key={s} style={spacingChip}>
                {s}
              </span>
            ))}
          </div>
        </section>
      )}

      {model.components.length > 0 && (
        <section style={section}>
          <h2 style={h2}>Components</h2>
          {model.components.map((c) => (
            <article key={c.name} style={componentCard}>
              <h3 style={h3}>{c.name}</h3>
              <pre style={pre}>{c.bodyMarkdown}</pre>
            </article>
          ))}
        </section>
      )}

      {model.dosDonts &&
        (model.dosDonts.dos.length > 0 || model.dosDonts.donts.length > 0) && (
          <section style={section}>
            <h2 style={h2}>Do&apos;s &amp; Don&apos;ts</h2>
            <div style={ddGrid}>
              <div>
                <h4 style={{ ...h4, color: shell.ok }}>Do</h4>
                <ul style={ddList}>
                  {model.dosDonts.dos.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 style={{ ...h4, color: shell.danger }}>Don&apos;t</h4>
                <ul style={ddList}>
                  {model.dosDonts.donts.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        )}
    </div>
  );
}

function parsePx(size?: string): number | undefined {
  if (!size) return undefined;
  const m = size.match(/(\d+)/);
  return m ? Number(m[1]) : undefined;
}

function mapWeight(w?: string): number | undefined {
  if (!w) return undefined;
  const lower = w.toLowerCase();
  if (lower.includes("bold")) return 700;
  if (lower.includes("medium")) return 500;
  if (lower.includes("regular") || lower.includes("normal")) return 400;
  return undefined;
}

/** Relative luminance 0–1 for #RRGGBB */
function parseLuminance(hex: string): number {
  const h = hex.replace("#", "");
  if (h.length !== 6) return 0.5;
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const previewRoot: CSSProperties = {
  background: shell.panel,
  color: shell.text,
  minHeight: "100%",
  padding: "20px 24px 48px",
  fontFamily: 'system-ui, "Segoe UI", sans-serif',
};

const header: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 24,
  paddingBottom: 12,
  borderBottom: `1px solid ${shell.border}`,
};

const badge: CSSProperties = {
  fontSize: 12,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: shell.accent,
  fontWeight: 600,
};

const score: CSSProperties = {
  fontSize: 12,
  color: shell.muted,
};

const section: CSSProperties = {
  marginBottom: 28,
};

const h2: CSSProperties = {
  fontSize: 18,
  margin: "0 0 14px",
  fontWeight: 600,
};

const h3: CSSProperties = {
  fontSize: 15,
  margin: "0 0 8px",
};

const h4: CSSProperties = {
  fontSize: 13,
  margin: "0 0 8px",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
};

const colorGrid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
  gap: 12,
};

const colorCard: CSSProperties = {
  border: `1px solid ${shell.border}`,
  borderRadius: 10,
  overflow: "hidden",
  background: shell.bg,
};

const swatch: CSSProperties = {
  height: 72,
  width: "100%",
};

const colorMeta: CSSProperties = {
  padding: "10px 12px 12px",
};

const strong: CSSProperties = {
  display: "block",
  marginBottom: 4,
};

const code: CSSProperties = {
  fontSize: 12,
  color: shell.muted,
  background: shell.panel,
};

const small: CSSProperties = {
  fontSize: 12,
  color: shell.muted,
  margin: "6px 0 0",
  lineHeight: 1.45,
};

const mutedSmall: CSSProperties = {
  ...small,
  marginBottom: 10,
};

const typeCard: CSSProperties = {
  border: `1px solid ${shell.border}`,
  borderRadius: 10,
  padding: "12px 14px",
  background: shell.bg,
};

const typeMeta: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  marginBottom: 8,
};

const typeSample: CSSProperties = {
  margin: 0,
  lineHeight: 1.5,
  color: shell.text,
};

const spacingRow: CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
};

const spacingChip: CSSProperties = {
  fontSize: 12,
  padding: "6px 10px",
  borderRadius: 999,
  border: `1px solid ${shell.border}`,
  background: shell.bg,
};

const componentCard: CSSProperties = {
  marginBottom: 14,
  border: `1px solid ${shell.border}`,
  borderRadius: 10,
  padding: "12px 14px",
  background: shell.bg,
};

const pre: CSSProperties = {
  margin: 0,
  whiteSpace: "pre-wrap",
  fontSize: 13,
  color: shell.muted,
  lineHeight: 1.45,
};

const ddGrid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 16,
};

const ddList: CSSProperties = {
  margin: 0,
  paddingLeft: 18,
  color: shell.muted,
  fontSize: 13,
  lineHeight: 1.5,
};

const emptyWrap: CSSProperties = {
  ...previewRoot,
  display: "flex",
  flexDirection: "column",
  gap: 12,
};

const title: CSSProperties = {
  margin: 0,
  fontSize: 18,
  fontWeight: 600,
};

const muted: CSSProperties = {
  margin: 0,
  color: shell.muted,
  fontSize: 14,
  lineHeight: 1.5,
};

const reasonList: CSSProperties = {
  margin: "8px 0 0",
  paddingLeft: 20,
  color: shell.muted,
  fontSize: 13,
  lineHeight: 1.5,
};
