import type { PublicBlock } from "../../api/types";
import { BlockRenderer } from "./BlockRenderer";

interface Props { block: PublicBlock; allBlocks: PublicBlock[]; }

export function ColumnBlock({ block, allBlocks }: Props) {
  const gap = (block.config.gap as string) ?? "3";
  const stackOnMobile = (block.config.stack_on_mobile as boolean) ?? true;
  return (
    <div className={`cms-column-block cms-column-block--gap-${gap}${stackOnMobile ? " cms-column-block--stack-mobile" : ""}`}>
      {block.columns.slice().sort((a, b) => a.order - b.order).map((col) => {
        const nested = allBlocks.filter((b) => b.parent_column === col.id).sort((a, b) => a.span_order - b.span_order);
        return (
          <div key={col.id} className={`cms-column ${col.css_class || ""}`}
            style={{
              flex: `0 0 calc(${(col.width / 12) * 100}% - var(--cms-col-gap, 1.25rem) * ${1 - col.width / 12})`,
              maxWidth: `calc(${(col.width / 12) * 100}% - var(--cms-col-gap, 1.25rem) * ${1 - col.width / 12})`,
              alignItems: col.horizontal_align === "center" ? "center" : col.horizontal_align === "end" ? "flex-end" : "flex-start",
              justifyContent: col.vertical_align === "center" ? "center" : col.vertical_align === "end" ? "flex-end" : col.vertical_align === "stretch" ? "stretch" : "flex-start",
              backgroundColor: col.background_color || undefined,
              padding: col.padding ? `calc(var(--cms-spacing) * ${col.padding})` : undefined,
            }}>
            {nested.length === 0 ? null : nested.map((nb) => <BlockRenderer key={nb.id} block={nb} allBlocks={allBlocks} />)}
          </div>
        );
      })}
    </div>
  );
}
