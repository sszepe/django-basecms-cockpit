import { useDeleteAttachmentMutation } from "../../hooks/useCmsQueries";
import type { CmsAttachment } from "../../api/client";

interface Props { attachments: CmsAttachment[]; pageId: number; onChanged: () => void; }

export function AttachmentList({ attachments, pageId, onChanged }: Props) {
  const deleteMutation = useDeleteAttachmentMutation(pageId);
  async function remove(id: number) { await deleteMutation.mutateAsync(id); onChanged(); }
  return (
    <section className="panel">
      <div className="panel-header"><h3>Attachments</h3></div>
      {attachments.length === 0 ? (
        <div className="muted">No attachments yet.</div>
      ) : (
        <div className="asset-list">
          {attachments.map((a) => (
            <div className="asset-row" key={a.id}>
              <div>
                <strong>{a.media_asset_detail?.title ?? a.external_url ?? "Embed attachment"}</strong>
                <div className="muted">{a.caption ?? a.media_asset_detail?.kind ?? ""}</div>
              </div>
              <button onClick={() => remove(a.id)} disabled={deleteMutation.isPending}>Remove</button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
