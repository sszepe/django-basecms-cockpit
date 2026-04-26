import { useEffect, useMemo, useState } from "react";
import ReactQuill from "react-quill";
import { usePatchBlockMutation } from "../../hooks/useCmsQueries";
import type { CmsBlock } from "../../api/client";

type EditorMode = "visual" | "html";
const LS_KEY = "basecms-html-editor-mode";
const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, 4, false] }],
    ["bold", "italic", "underline", "strike"],
    ["blockquote", "code-block"],
    [{ list: "ordered" }, { list: "bullet" }],
    [{ indent: "-1" }, { indent: "+1" }],
    [{ align: [] }],
    ["link", "image", "video"],
    ["clean"],
  ],
};

interface Props { block: CmsBlock; onSaved: () => void; }

export function HtmlBlockEditor({ block, onSaved }: Props) {
  const [mode, setMode] = useState<EditorMode>("visual");
  const [value, setValue] = useState(block.content ?? "");
  const [dirty, setDirty] = useState(false);
  const patchMutation = usePatchBlockMutation(block.page);

  useEffect(() => {
    const stored = window.localStorage.getItem(LS_KEY);
    const fromConfig = block.config?.editor_mode as EditorMode | undefined;
    setMode(fromConfig ?? (stored === "html" ? "html" : "visual"));
    setValue(block.content ?? "");
    setDirty(false);
  }, [block.id, block.content, block.config]);

  const charCount = useMemo(() => value.length, [value]);

  function switchMode(next: EditorMode) {
    setMode(next); window.localStorage.setItem(LS_KEY, next); setDirty(true);
  }

  async function save() {
    await patchMutation.mutateAsync({
      id: block.id, body: { content: value, config: { ...(block.config ?? {}), editor_mode: mode } },
    });
    setDirty(false); onSaved();
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h3>HTML Content</h3>
        <div className="segmented">
          <button className={mode === "visual" ? "active" : ""} onClick={() => switchMode("visual")} type="button">Visual</button>
          <button className={mode === "html" ? "active" : ""} onClick={() => switchMode("html")} type="button">HTML</button>
        </div>
      </div>
      {mode === "visual" ? (
        <ReactQuill theme="snow" value={value} modules={QUILL_MODULES}
          onChange={(next) => { setValue(next); setDirty(true); }} />
      ) : (
        <>
          <p className="help-text">Enter fragment HTML only — no html, head, or body tags.</p>
          <textarea className="code-editor" value={value} spellCheck={false}
            onChange={(e) => { setValue(e.target.value); setDirty(true); }} />
        </>
      )}
      <div className="panel-footer">
        <span className="muted">{dirty ? "Unsaved changes" : "Saved"} · {charCount} chars</span>
        <button className="primary-button" onClick={save} disabled={patchMutation.isPending}>
          {patchMutation.isPending ? "Saving…" : "Save HTML"}
        </button>
      </div>
    </section>
  );
}
