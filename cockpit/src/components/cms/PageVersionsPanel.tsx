import { useState } from "react";
import { useCreatePageVersionMutation, usePageVersionsQuery, useRestorePageVersionMutation } from "../../hooks/usePageVersionQueries";
import { ErrorBox } from "../layout/ErrorBox";

interface Props { pageId: number; }

export function PageVersionsPanel({ pageId }: Props) {
  const [changeSummary, setChangeSummary] = useState("");
  const { data: versions = [], isLoading, error } = usePageVersionsQuery(pageId);
  const createMutation = useCreatePageVersionMutation(pageId);
  const restoreMutation = useRestorePageVersionMutation(pageId);

  async function createSnapshot(e: React.FormEvent) {
    e.preventDefault();
    await createMutation.mutateAsync({ change_summary: changeSummary });
    setChangeSummary("");
  }
  async function restore(versionId: number, versionNumber: number) {
    const ok = window.confirm(`Restore page to version ${versionNumber}? This replaces the current page content.`);
    if (!ok) return;
    await restoreMutation.mutateAsync(versionId);
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h3>Versions</h3>
        <span className="muted">Create snapshots and restore previous states.</span>
      </div>
      <form className="stack" onSubmit={createSnapshot}>
        <textarea rows={3} placeholder="Optional change summary…" value={changeSummary}
          onChange={(e) => setChangeSummary(e.target.value)} />
        <button className="primary-button" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creating…" : "Create snapshot"}
        </button>
      </form>
      <ErrorBox message={error ? String(error) : ""} />
      {isLoading ? <div className="loading-text">Loading versions…</div>
        : versions.length === 0 ? <div className="muted" style={{ marginTop: "1rem" }}>No versions yet.</div>
        : (
          <div className="asset-list" style={{ marginTop: "1rem" }}>
            {versions.map((v) => (
              <div className="asset-row" key={v.id}>
                <div>
                  <strong>Version {v.version_number} — {v.title}</strong>
                  <div className="muted">
                    {new Date(v.created_at).toLocaleString()}
                    {v.created_by_username ? ` · ${v.created_by_username}` : ""}
                  </div>
                  {v.change_summary && <div className="version-summary">{v.change_summary}</div>}
                </div>
                <button onClick={() => restore(v.id, v.version_number)} disabled={restoreMutation.isPending}>Restore</button>
              </div>
            ))}
          </div>
        )}
    </section>
  );
}
