import { useState } from "react";
import { useAddAttachmentMutation, useCreateMediaAssetMutation, useMediaAssetsQuery } from "../../hooks/useCmsQueries";
import type { CmsBlock } from "../../api/client";

type Tab = "library" | "upload" | "url" | "embed";
interface Props { block: CmsBlock; pageId: number; onChanged: () => void; }

export function MediaPicker({ block, pageId, onChanged }: Props) {
  const [tab, setTab] = useState<Tab>("library");
  const [query, setQuery] = useState("");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadKind, setUploadKind] = useState("image");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [externalUrl, setExternalUrl] = useState("");
  const [embedCode, setEmbedCode] = useState("");

  const { data: assets = [] } = useMediaAssetsQuery(query || undefined);
  const addAttachment = useAddAttachmentMutation(pageId);
  const createAsset = useCreateMediaAssetMutation();
  const busy = addAttachment.isPending || createAsset.isPending;

  async function attachAsset(assetId: number) {
    await addAttachment.mutateAsync({ blockId: block.id, body: { media_asset: assetId, display_order: block.attachments.length } });
    onChanged();
  }
  async function upload() {
    if (!uploadFile) return;
    const fd = new FormData();
    fd.set("title", uploadTitle || uploadFile.name); fd.set("kind", uploadKind); fd.set("file", uploadFile);
    const asset = await createAsset.mutateAsync(fd);
    await addAttachment.mutateAsync({ blockId: block.id, body: { media_asset: asset.id, display_order: block.attachments.length } });
    setUploadFile(null); setUploadTitle(""); onChanged();
  }
  async function attachUrl() {
    if (!externalUrl.trim()) return;
    await addAttachment.mutateAsync({ blockId: block.id, body: { external_url: externalUrl.trim(), display_order: block.attachments.length } });
    setExternalUrl(""); onChanged();
  }
  async function attachEmbed() {
    if (!embedCode.trim()) return;
    await addAttachment.mutateAsync({ blockId: block.id, body: { embed_code: embedCode.trim(), display_order: block.attachments.length } });
    setEmbedCode(""); onChanged();
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h3>Media</h3>
        <div className="tabs">
          {(["library", "upload", "url", "embed"] as Tab[]).map((t) => (
            <button key={t} type="button" className={tab === t ? "active" : ""} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
      </div>
      {tab === "library" && (
        <>
          <input placeholder="Search library…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="asset-list">
            {assets.map((asset) => (
              <div className="asset-row" key={asset.id}>
                <div>
                  <strong>{asset.title}</strong>
                  <div className="muted">{asset.kind}{asset.mime_type ? ` · ${asset.mime_type}` : ""}</div>
                </div>
                <button onClick={() => attachAsset(asset.id)} disabled={busy}>Attach</button>
              </div>
            ))}
          </div>
        </>
      )}
      {tab === "upload" && (
        <div className="stack">
          <input placeholder="Title" value={uploadTitle} onChange={(e) => setUploadTitle(e.target.value)} />
          <select value={uploadKind} onChange={(e) => setUploadKind(e.target.value)}>
            <option value="image">Image</option><option value="video">Video</option>
            <option value="audio">Audio</option><option value="document">Document</option>
          </select>
          <input type="file" onChange={(e) => setUploadFile(e.target.files?.[0] ?? null)} />
          <button className="primary-button" onClick={upload} disabled={!uploadFile || busy}>Upload and attach</button>
        </div>
      )}
      {tab === "url" && (
        <div className="stack">
          <input placeholder="https://example.com/media.jpg" value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)} type="url" />
          <button className="primary-button" onClick={attachUrl} disabled={busy || !externalUrl.trim()}>Attach URL</button>
        </div>
      )}
      {tab === "embed" && (
        <div className="stack">
          <textarea rows={6} placeholder="<iframe …></iframe>" value={embedCode}
            onChange={(e) => setEmbedCode(e.target.value)} />
          <button className="primary-button" onClick={attachEmbed} disabled={busy || !embedCode.trim()}>Attach embed code</button>
        </div>
      )}
    </section>
  );
}
