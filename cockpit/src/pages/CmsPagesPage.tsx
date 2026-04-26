import { usePagesQuery, usePublishPageMutation } from "../hooks/useCmsQueries";
import { ErrorBox } from "../components/layout/ErrorBox";
import type { CmsPage } from "../api/client";

interface Props { onCreatePage: () => void; onEditPage: (id: number) => void; }

export function CmsPagesPage({ onCreatePage, onEditPage }: Props) {
  const { data: pages = [], isLoading, error } = usePagesQuery();
  const publishMutation = usePublishPageMutation();

  async function togglePublish(page: CmsPage) {
    await publishMutation.mutateAsync({ id: page.id, isPublished: page.is_published });
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div><h1>Pages</h1><p>Manage public and restricted CMS pages.</p></div>
        <button className="primary-button" onClick={onCreatePage}>New page</button>
      </div>
      <ErrorBox message={error ? String(error) : ""} />
      {isLoading ? <div className="loading-text">Loading pages…</div>
        : pages.length === 0 ? <div className="empty-state">No pages yet. Create your first page.</div>
        : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th><th>Language</th><th>Slug</th>
                  <th>Layout</th><th>Public</th><th>Status</th><th>Preview</th><th />
                </tr>
              </thead>
              <tbody>
                {pages.map((page) => (
                  <tr key={page.id}>
                    <td>{page.title}</td>
                    <td><span className="badge">{page.language}</span></td>
                    <td><code>{page.slug}</code></td>
                    <td>{page.layout}</td>
                    <td>{page.is_public ? "Yes" : "No"}</td>
                    <td>
                      <button className={page.is_published ? "btn-warning" : "btn-success"}
                        onClick={() => togglePublish(page)} disabled={publishMutation.isPending}>
                        {page.is_published ? "Unpublish" : "Publish"}
                      </button>
                    </td>
                    <td><a href={page.preview_url} target="_blank" rel="noreferrer" className="link-btn">Open ↗</a></td>
                    <td><button onClick={() => onEditPage(page.id)}>Edit</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
