import type { CmsBlock, CmsPage } from "../../api/client";
import type { PublicBlock, PublicBlockType, PublicColumn, PublicAttachment } from "../../public/api/types";
import { BlockRenderer } from "../../public/components/blocks/BlockRenderer";

function adaptBlock(b: CmsBlock): PublicBlock {
  return {
    id: b.id, position: b.position, span: b.span, span_order: b.span_order,
    parent_column: b.parent_column ?? null,
    block_type: { id: b.block_type_detail.id, name: b.block_type_detail.name, label: b.block_type_detail.label } satisfies PublicBlockType,
    config: b.config ?? {}, content: b.content ?? "",
    attachments: b.attachments.map((a): PublicAttachment => ({
      id: a.id, display_order: a.display_order, caption: a.caption ?? "",
      embed_code: a.embed_code ?? "", external_url: a.external_url ?? "",
      attachment_config: a.attachment_config ?? {},
      media_asset: a.media_asset_detail ? {
        id: a.media_asset_detail.id, title: a.media_asset_detail.title,
        kind: a.media_asset_detail.kind, mime_type: a.media_asset_detail.mime_type ?? "",
        source_url: a.media_asset_detail.source_url ?? "",
        external_url: a.media_asset_detail.external_url ?? "",
        file_url: a.media_asset_detail.file ?? "",
      } : null,
    })),
    columns: b.columns.map((c): PublicColumn => ({
      id: c.id, order: c.order, width: c.width,
      horizontal_align: c.horizontal_align, vertical_align: c.vertical_align,
      css_class: c.css_class, background_color: c.background_color, padding: c.padding,
    })),
  };
}

function groupRows(blocks: PublicBlock[]): PublicBlock[][] {
  const topLevel = blocks.filter((b) => b.parent_column === null);
  const map = new Map<number, PublicBlock[]>();
  for (const b of topLevel) {
    const row = map.get(b.position) ?? []; row.push(b); map.set(b.position, row);
  }
  return [...map.entries()].sort(([a], [b]) => a - b).map(([, bs]) => bs.sort((a, b) => a.span_order - b.span_order));
}

interface Props { page: Partial<CmsPage>; blocks: CmsBlock[]; }

export function PagePreview({ page, blocks }: Props) {
  const adapted = blocks.map(adaptBlock);
  const rows = groupRows(adapted);
  const layout = page.layout ?? "vertical";

  if (blocks.length === 0) {
    return <div className="preview-empty">No blocks yet. Add a block above to see a preview here.</div>;
  }

  return (
    <div className={`preview-content site-page site-page--${layout}`}>
      {page.show_title && page.title && <h1 className="site-page-title">{page.title}</h1>}
      {layout === "grid" ? (
        <div className="site-page-grid">
          {rows.map((row, i) => (
            <div key={i} className="site-row">
              {row.map((block) => (
                <div key={block.id} className="site-block-cell"
                  style={{ gridColumn: `span ${Math.min(12, Math.max(1, block.span))}` }}>
                  <BlockRenderer block={block} allBlocks={adapted} />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="site-page-vertical">
          {rows.flat().map((block) => (
            <div key={block.id} className="site-block-wrap">
              <BlockRenderer block={block} allBlocks={adapted} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
