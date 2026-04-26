import { useState } from "react";
import { useBlockTypesQuery, useBlocksQuery, useCreateBlockMutation, usePatchBlockMutation, usePageQuery, usePatchPageMutation, usePublishPageMutation } from "../hooks/useCmsQueries";
import { ErrorBox } from "../components/layout/ErrorBox";
import { BlockGridEditor } from "../components/cms/BlockGridEditor";
import { HtmlBlockEditor } from "../components/cms/HtmlBlockEditor";
import { MediaPicker } from "../components/cms/MediaPicker";
import { AttachmentList } from "../components/cms/AttachmentList";
import { ColumnLayoutEditor } from "../components/cms/ColumnLayoutEditor";
import { PageVersionsPanel } from "../components/cms/PageVersionsPanel";
import { cmsApi } from "../api/client";
import { PagePreview } from "../components/cms/PagePreview";
import type { CmsBlock, CmsPage } from "../api/client";

const MEDIA_BLOCK_TYPES = ["asset", "media_embed", "pdf_viewer", "image_viewer"];

function PageSettingsForm({ page, onSave, saving }: {
  page: Partial<CmsPage>; onSave: (payload: Partial<CmsPage>) => Promise<void>; saving: boolean;
}) {
  const [draft, setDraft] = useState<Partial<CmsPage>>(page);
  const patch = <K extends keyof CmsPage>(k: K, v: CmsPage[K]) => setDraft((d) => ({ ...d, [k]: v }));
  return (
    <section className="panel">
      <div className="panel-header"><h3>Page settings</h3></div>
      <div className="grid-2">
        <label>Title<input value={draft.title ?? ""} onChange={(e) => patch("title", e.target.value)} /></label>
        <label>Slug<input value={draft.slug ?? ""} onChange={(e) => patch("slug", e.target.value)} /></label>
        <label>Language
          <select value={draft.language ?? "en"} onChange={(e) => patch("language", e.target.value)}>
            <option value="en">English</option><option value="de">German</option>
          </select>
        </label>
        <label>Layout
          <select value={draft.layout ?? "vertical"} onChange={(e) => patch("layout", e.target.value as "grid" | "vertical")}>
            <option value="vertical">Vertical</option><option value="grid">Grid</option>
          </select>
        </label>
        <label>Columns
          <input type="number" min={1} max={12} value={draft.columns ?? 1}
            onChange={(e) => patch("columns", Number(e.target.value))} />
        </label>
        <div className="checkbox-group">
          <label className="checkbox-row">
            <input type="checkbox" checked={draft.show_title ?? true} onChange={(e) => patch("show_title", e.target.checked)} />
            Show title
          </label>
          <label className="checkbox-row">
            <input type="checkbox" checked={draft.is_public ?? true} onChange={(e) => patch("is_public", e.target.checked)} />
            Public
          </label>
        </div>
      </div>
      <div className="panel-footer">
        <button className="primary-button" onClick={() => onSave(draft)} disabled={saving}>
          {saving ? "Saving…" : "Save page"}
        </button>
      </div>
    </section>
  );
}

function BlockInspector({ block, pageId, onRefresh }: { block: CmsBlock; pageId: number; onRefresh: () => void; }) {
  const name = block.block_type_detail.name;
  return (
    <>
      <section className="panel">
        <div className="panel-header"><h3>Block inspector</h3></div>
        <div className="muted">{block.block_type_detail.label} · row {block.position}</div>
      </section>
      {name === "html" && <HtmlBlockEditor block={block} onSaved={onRefresh} />}
      {MEDIA_BLOCK_TYPES.includes(name) && (
        <>
          <MediaPicker block={block} pageId={pageId} onChanged={onRefresh} />
          <AttachmentList attachments={block.attachments} pageId={pageId} onChanged={onRefresh} />
        </>
      )}
      {name === "column" && <ColumnLayoutEditor block={block} pageId={pageId} onChanged={onRefresh} />}
      {name !== "html" && !MEDIA_BLOCK_TYPES.includes(name) && name !== "column" && (
        <RawContentEditor block={block} pageId={pageId} onChanged={onRefresh} />
      )}
    </>
  );
}

function RawContentEditor({ block, pageId, onChanged }: { block: CmsBlock; pageId: number; onChanged: () => void; }) {
  const { mutateAsync: patchBlock } = usePatchBlockMutation(pageId);
  const [value, setValue] = useState(block.content ?? "");
  async function handleBlur() { await patchBlock({ id: block.id, body: { content: value } }); onChanged(); }
  return (
    <section className="panel">
      <div className="panel-header"><h3>Raw content</h3></div>
      <textarea className="code-editor" rows={10} value={value}
        onChange={(e) => setValue(e.target.value)} onBlur={handleBlur} />
    </section>
  );
}

interface Props { cmsPageId?: number; onBack: () => void; }

export function CmsPageEditorPage({ cmsPageId, onBack }: Props) {
  const [activeBlockId, setActiveBlockId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"editor" | "versions" | "preview">("editor");

  const { data: page, isLoading: pageLoading, error: pageError, refetch: refetchPage } = usePageQuery(cmsPageId);
  const { data: blocks = [], isLoading: blocksLoading, refetch: refetchBlocks } = useBlocksQuery(cmsPageId);
  const { data: blockTypes = [] } = useBlockTypesQuery();

  const patchPageMutation = usePatchPageMutation(cmsPageId);
  const publishMutation = usePublishPageMutation();
  const createBlockMutation = useCreateBlockMutation(cmsPageId ?? 0);

  const isLoading = pageLoading || blocksLoading;
  const error = pageError ? String(pageError) : "";
  const defaultPage: Partial<CmsPage> = { title: "", slug: "", language: "en", layout: "vertical", columns: 1, show_title: true, is_public: true, is_published: false };
  const activeBlock = blocks.find((b) => b.id === activeBlockId) ?? null;

  async function savePage(payload: Partial<CmsPage>) {
    if (cmsPageId) { await patchPageMutation.mutateAsync(payload); await refetchPage(); }
    else { const created = await cmsApi.createPage(payload); window.location.pathname = `/cockpit/cms-pages/${created.id}`; }
  }

  async function addBlock(blockTypeId: number) {
    if (!cmsPageId) return;
    await createBlockMutation.mutateAsync({ block_type: blockTypeId, position: blocks.length, span: 12, span_order: 0, config: {}, content: "" });
  }

  function handleRefresh() { void Promise.all([refetchBlocks(), refetchPage()]); }

  if (isLoading) return <div className="loading-screen">Loading…</div>;

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <h1>{cmsPageId ? (page?.title || "Edit page") : "New page"}</h1>
          <p>Manage content, blocks, and visibility settings.</p>
        </div>
        <div className="header-button-row">
          <button onClick={onBack}>← Back</button>
          {cmsPageId && page && (
            <button className={page.is_published ? "btn-warning" : "btn-success"}
              onClick={() => publishMutation.mutate({ id: cmsPageId, isPublished: page.is_published })}
              disabled={publishMutation.isPending}>
              {page.is_published ? "Unpublish" : "Publish"}
            </button>
          )}
          {page?.preview_url && (
            <a href={page.preview_url} target="_blank" rel="noreferrer" className="primary-button">Preview ↗</a>
          )}
        </div>
      </div>
      <ErrorBox message={error} />
      {cmsPageId && (
        <div className="tab-strip">
          {(["editor", "versions", "preview"] as const).map((tab) => (
            <button key={tab} className={"tab-btn" + (activeTab === tab ? " tab-btn--active" : "")} onClick={() => setActiveTab(tab)}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      )}
      {activeTab === "versions" && cmsPageId ? <PageVersionsPanel pageId={cmsPageId} />
        : activeTab === "preview" && cmsPageId ? (
          <div className="preview-panel">
            <div className="preview-panel-bar">
              <span>Live preview — reflects last saved state</span>
              {page?.preview_url && <a href={page.preview_url} target="_blank" rel="noreferrer">Open public page ↗</a>}
            </div>
            <PagePreview page={page ?? {}} blocks={blocks} />
          </div>
        ) : (
          <>
            <PageSettingsForm page={page ?? defaultPage} onSave={savePage} saving={patchPageMutation.isPending} />
            {cmsPageId && (
              <>
                <section className="panel">
                  <div className="panel-header"><h3>Add block</h3></div>
                  <div className="button-wrap">
                    {blockTypes.map((bt) => (
                      <button key={bt.id} onClick={() => addBlock(bt.id)} disabled={createBlockMutation.isPending}>{bt.label}</button>
                    ))}
                  </div>
                </section>
                <BlockGridEditor pageId={cmsPageId} blocks={blocks} onChanged={handleRefresh}
                  onEditBlock={(b: CmsBlock) => setActiveBlockId(b.id)} />
                {activeBlock && <BlockInspector block={activeBlock} pageId={cmsPageId} onRefresh={handleRefresh} />}
              </>
            )}
          </>
        )}
    </section>
  );
}
