import type { CmsBlock } from "../../api/client";
import type { LayoutRow, NestedBlocksByColumn, ReorderPayloadItem } from "./layoutTypes";

export function groupTopLevelRows(blocks: CmsBlock[]): LayoutRow[] {
  const rows = new Map<number, CmsBlock[]>();
  for (const block of blocks) {
    if (block.parent_column) continue;
    const list = rows.get(block.position) ?? [];
    list.push(block);
    rows.set(block.position, list);
  }
  return [...rows.entries()]
    .sort(([a], [b]) => a - b)
    .map(([position, bs]) => ({
      id: `row-${position}`, position,
      blocks: [...bs].sort((a, b) => a.span_order - b.span_order),
    }));
}

export function groupNestedBlocksByColumn(blocks: CmsBlock[]): NestedBlocksByColumn {
  const out: NestedBlocksByColumn = {};
  for (const block of blocks) {
    if (!block.parent_column) continue;
    (out[block.parent_column] ??= []).push(block);
  }
  for (const key of Object.keys(out)) {
    out[Number(key)] = out[Number(key)].sort((a, b) => a.span_order - b.span_order);
  }
  return out;
}

export function buildReorderPayload(rows: LayoutRow[], nestedBlocksByColumn: NestedBlocksByColumn): ReorderPayloadItem[] {
  const payload: ReorderPayloadItem[] = [];
  rows.forEach((row, rowIndex) => {
    row.blocks.forEach((block, blockIndex) => {
      payload.push({ id: block.id, position: rowIndex, span_order: blockIndex, span: block.span, parent_column: null });
    });
  });
  Object.entries(nestedBlocksByColumn).forEach(([columnId, bs]) => {
    bs.forEach((block, blockIndex) => {
      payload.push({ id: block.id, position: block.position, span_order: blockIndex, span: block.span, parent_column: Number(columnId) });
    });
  });
  return payload;
}

export function clampSpan(span: number): number { return Math.max(1, Math.min(12, span)); }
