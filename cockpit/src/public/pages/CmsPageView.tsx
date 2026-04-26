import { usePublicPageQuery } from "../hooks/usePublicQueries";
import { BlockRenderer } from "../components/blocks/BlockRenderer";
import { SiteLayout } from "../components/layout/SiteLayout";
import type { PublicBlock } from "../api/types";

interface Props { lang: string; slug: string; allLanguages: string[]; }

function groupRows(blocks: PublicBlock[]): PublicBlock[][] {
  const topLevel = blocks.filter((b) => b.parent_column === null);
  const map = new Map<number, PublicBlock[]>();
  for (const b of topLevel) {
    (map.get(b.position) ?? map.set(b.position, []).get(b.position)!).push(b);
  }
  return [...map.entries()].sort(([a], [b]) => a - b).map(([, bs]) => bs.sort((a, b) => a.span_order - b.span_order));
}

export function CmsPageView({ lang, slug, allLanguages }: Props) {
  const { data, isLoading, error } = usePublicPageQuery(lang, slug);

  if (isLoading) {
    return <SiteLayout currentLanguage={lang} currentSlug={slug} allLanguages={allLanguages}>
      <div className="site-loading">Loading…</div>
    </SiteLayout>;
  }
  if (error || !data) {
    return <SiteLayout currentLanguage={lang} currentSlug={slug} allLanguages={allLanguages}>
      <div className="site-error">
        <h1>Page not found</h1>
        <p>This page does not exist or is not published.</p>
        <a href={`/${lang}/index/`}>← Go home</a>
      </div>
    </SiteLayout>;
  }

  const { page, blocks } = data;
  const rows = groupRows(blocks);

  return (
    <SiteLayout currentLanguage={lang} currentSlug={slug} allLanguages={allLanguages}>
      <div className={`site-page site-page--${page.layout}`}>
        {page.show_title && <h1 className="site-page-title">{page.title}</h1>}
        {page.layout === "grid" ? (
          <div className="site-page-grid">
            {rows.map((row, rowIdx) => (
              <div key={rowIdx} className="site-row">
                {row.map((block) => (
                  <div key={block.id} className="site-block-cell"
                    style={{ gridColumn: `span ${Math.min(12, Math.max(1, block.span))}` }}>
                    <BlockRenderer block={block} allBlocks={blocks} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        ) : (
          <div className="site-page-vertical">
            {rows.map((row, _rowIdx) =>
              row.map((block) => (
                <div key={block.id} className="site-block-wrap">
                  <BlockRenderer block={block} allBlocks={blocks} />
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </SiteLayout>
  );
}
