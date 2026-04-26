import { useState } from "react";
import { useNavbarItemsQuery, usePagesQuery, useCreateNavbarItemMutation, useDeleteNavbarItemMutation } from "../hooks/useCmsQueries";
import { ErrorBox } from "../components/layout/ErrorBox";

export function CmsNavbarPage() {
  const [language, setLanguage] = useState("en");
  const [title, setTitle] = useState("");
  const [cmsPage, setCmsPage] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const { data: items = [], isLoading, error } = useNavbarItemsQuery(language);
  const { data: pages = [] } = usePagesQuery();
  const createMutation = useCreateNavbarItemMutation(language);
  const deleteMutation = useDeleteNavbarItemMutation(language);
  const languagePages = pages.filter((p) => p.language === language);

  async function createItem(e: React.FormEvent) {
    e.preventDefault();
    await createMutation.mutateAsync({
      title, language, cms_page: cmsPage ? Number(cmsPage) : null,
      external_url: externalUrl || null, is_public: isPublic, sort_order: items.length, parent: null,
    });
    setTitle(""); setCmsPage(""); setExternalUrl(""); setIsPublic(true);
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div><h1>Navigation</h1><p>Manage navbar items per language.</p></div>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}>
          <option value="en">English</option><option value="de">German</option>
        </select>
      </div>
      <ErrorBox message={error ? String(error) : ""} />
      <div className="two-column">
        <form className="panel stack" onSubmit={createItem}>
          <div className="panel-header"><h3>Add item</h3></div>
          <label>Title<input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. About" required /></label>
          <label>CMS page
            <select value={cmsPage} onChange={(e) => setCmsPage(e.target.value)}>
              <option value="">— none —</option>
              {languagePages.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </label>
          <label>External URL<input value={externalUrl} onChange={(e) => setExternalUrl(e.target.value)} placeholder="https://example.com" type="url" /></label>
          <label className="checkbox-row">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} />
            Public
          </label>
          <button className="primary-button" disabled={createMutation.isPending}>
            {createMutation.isPending ? "Creating…" : "Create item"}
          </button>
        </form>
        <section className="panel">
          <div className="panel-header"><h3>Current items</h3></div>
          {isLoading ? <div className="loading-text">Loading…</div>
            : items.length === 0 ? <div className="empty-state muted">No items yet.</div>
            : (
              <div className="asset-list">
                {items.map((item) => (
                  <div className="asset-row" key={item.id}>
                    <div>
                      <strong>{"  ".repeat(item.level)}{item.title}</strong>
                      <div className="muted">
                        {item.cms_page_title ?? item.external_url ?? "no target"}
                        {" · "}level {item.level}{" · "}{item.is_public ? "public" : "restricted"}
                      </div>
                    </div>
                    <button onClick={() => deleteMutation.mutate(item.id)} disabled={deleteMutation.isPending}>Delete</button>
                  </div>
                ))}
              </div>
            )}
        </section>
      </div>
    </section>
  );
}
