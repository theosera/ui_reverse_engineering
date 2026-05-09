import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { parseDesignMarkdown } from "design-md-core";
import { DesignPreview } from "design-md-preview";
import { SAMPLE_KIT } from "./sampleKit.js";

export function App() {
  const [markdown, setMarkdown] = useState(SAMPLE_KIT);
  const [editorOpen, setEditorOpen] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(true);

  const parsed = useMemo(() => parseDesignMarkdown(markdown), [markdown]);

  return (
    <div style={layout}>
      <header style={topBar}>
        <div style={brand}>
          <strong>design.md GUI</strong>
          <span style={hint}>左で Markdown を編集 → 右でデザイン意味のあるブロックだけプレビュー</span>
        </div>
        <div style={toolbar}>
          <button type="button" style={btn} onClick={() => setEditorOpen((v) => !v)}>
            {editorOpen ? "編集を隠す" : "編集を表示"}
          </button>
          <button type="button" style={btn} onClick={() => setPreviewOpen((v) => !v)}>
            {previewOpen ? "プレビューを隠す" : "プレビューを表示"}
          </button>
        </div>
      </header>

      <main style={main}>
        {editorOpen && (
          <section style={pane}>
            <label style={label} htmlFor="md-input">
              design.md
            </label>
            <textarea
              id="md-input"
              spellCheck={false}
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              style={textarea}
              placeholder="## Color Palette ..."
            />
          </section>
        )}

        {previewOpen && (
          <section style={{ ...pane, borderLeft: editorOpen ? "1px solid #242936" : undefined }}>
            <DesignPreview model={parsed.model} validation={parsed.validation} />
          </section>
        )}
      </main>
    </div>
  );
}

const layout: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  height: "100%",
};

const topBar: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "10px 16px",
  borderBottom: "1px solid #242936",
  background: "#12151c",
  gap: 12,
  flexWrap: "wrap",
};

const brand: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
};

const hint: CSSProperties = {
  fontSize: 12,
  color: "#9aa3b2",
};

const toolbar: CSSProperties = {
  display: "flex",
  gap: 8,
};

const btn: CSSProperties = {
  cursor: "pointer",
  borderRadius: 8,
  border: "1px solid #2f3544",
  background: "#1a1f2b",
  color: "#e8eaef",
  padding: "8px 12px",
  fontSize: 13,
};

const main: CSSProperties = {
  flex: 1,
  display: "flex",
  minHeight: 0,
};

const pane: CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  background: "#0f1218",
};

const label: CSSProperties = {
  fontSize: 11,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: "#7e8796",
  padding: "10px 14px 6px",
};

const textarea: CSSProperties = {
  flex: 1,
  width: "100%",
  resize: "none",
  border: "none",
  outline: "none",
  padding: "12px 14px 24px",
  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono"',
  fontSize: 13,
  lineHeight: 1.55,
  color: "#dce2ee",
  background: "#0b0d11",
};
