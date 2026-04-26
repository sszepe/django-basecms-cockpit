import type { CmsBlock } from "../../api/client";

export interface LayoutRow { id: string; position: number; blocks: CmsBlock[]; }
export type NestedBlocksByColumn = Record<number, CmsBlock[]>;
export interface ReorderPayloadItem {
  id: number; position: number; span_order: number; span: number; parent_column: number | null;
}
