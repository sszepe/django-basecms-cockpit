import { useMemo, useState } from "react";
import {
  DndContext, DragOverlay, PointerSensor, closestCenter,
  useSensor, useSensors, useDroppable,
  type DragEndEvent, type DragOverEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, horizontalListSortingStrategy, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { CmsBlock, CmsColumn } from "../../api/client";
import { SortableBlockCard } from "./SortableBlockCard";
import { clampSpan, groupNestedBlocksByColumn, groupTopLevelRows } from "./layoutUtils";
import type { LayoutRow, NestedBlocksByColumn } from "./layoutTypes";
import { useDeleteBlockMutation, useDuplicateBlockMutation, usePatchBlockMutation, useReorderBlocksMutation } from "../../hooks/useCmsQueries";

function ColumnDropZone({ column, nestedBlocks, onEdit, onDelete, onDuplicate, onSpanChange }: {
  column: CmsColumn; nestedBlocks: CmsBlock[];
  onEdit: (b: CmsBlock) => void; onDelete: (b: CmsBlock) => void;
  onDuplicate: (b: CmsBlock) => void; onSpanChange: (b: CmsBlock, span: number) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `col-${column.id}` });
  return (
    <div className="column-drop-zone" style={{ gridColumn: `span ${column.width}` }}>
      <div className="column-drop-header">Column {column.order + 1} · {column.width}/12</div>
      <SortableContext items={nestedBlocks.map((b) => `block-${b.id}`)} strategy={verticalListSortingStrategy}>
        <div ref={setNodeRef} className={"column-drop-body" + (isOver ? " column-drop-body--over" : "")} style={{ minHeight: "3rem" }}>
          {nestedBlocks.length === 0 ? <div className="column-empty muted">Drop blocks here</div>
            : nestedBlocks.map((block) => (
              <SortableBlockCard key={block.id} block={block} onEdit={onEdit} onDelete={onDelete} onDuplicate={onDuplicate} onSpanChange={onSpanChange} />
            ))}
        </div>
      </SortableContext>
    </div>
  );
}

function RowEditor({ row, nestedBlocksByColumn, onEdit, onDelete, onDuplicate, onSpanChange }: {
  row: LayoutRow; nestedBlocksByColumn: NestedBlocksByColumn;
  onEdit: (b: CmsBlock) => void; onDelete: (b: CmsBlock) => void;
  onDuplicate: (b: CmsBlock) => void; onSpanChange: (b: CmsBlock, span: number) => void;
}) {
  return (
    <section className="row-editor">
      <div className="row-editor-header">Row {row.position + 1}</div>
      <SortableContext items={row.blocks.map((b) => `block-${b.id}`)} strategy={horizontalListSortingStrategy}>
        <div className="layout-grid">
          {row.blocks.map((block) => {
            const isColumnBlock = block.block_type_detail.name === "column" && block.columns.length > 0;
            return (
              <SortableBlockCard key={block.id} block={block} onEdit={onEdit} onDelete={onDelete} onDuplicate={onDuplicate} onSpanChange={onSpanChange}
                nestedPreview={isColumnBlock ? (
                  <div className="column-preview-grid">
                    {block.columns.map((col) => (
                      <ColumnDropZone key={col.id} column={col} nestedBlocks={nestedBlocksByColumn[col.id] ?? []}
                        onEdit={onEdit} onDelete={onDelete} onDuplicate={onDuplicate} onSpanChange={onSpanChange} />
                    ))}
                  </div>
                ) : undefined}
              />
            );
          })}
        </div>
      </SortableContext>
    </section>
  );
}

interface Props { pageId: number; blocks: CmsBlock[]; onChanged: () => void; onEditBlock: (block: CmsBlock) => void; }

export function BlockGridEditor({ pageId, blocks, onChanged, onEditBlock }: Props) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const rows = useMemo(() => groupTopLevelRows(blocks), [blocks]);
  const nestedByCol = useMemo(() => groupNestedBlocksByColumn(blocks), [blocks]);
  const topLevelBlocks = useMemo(() => rows.flatMap((r) => r.blocks), [rows]);
  const [activeBlock, setActiveBlock] = useState<CmsBlock | null>(null);
  const reorderMutation = useReorderBlocksMutation(pageId);
  const deleteMutation = useDeleteBlockMutation(pageId);
  const duplicateMutation = useDuplicateBlockMutation(pageId);
  const patchMutation = usePatchBlockMutation(pageId);

  function blockById(id: string): CmsBlock | undefined {
    return blocks.find((b) => b.id === Number(id.replace("block-", "")));
  }
  function columnIdFromDropId(id: string): number | null {
    return String(id).startsWith("col-") ? Number(String(id).replace("col-", "")) : null;
  }

  async function persist(nextTopLevel: CmsBlock[], nextNestedByCol: NestedBlocksByColumn) {
    const payload: Array<Record<string, unknown>> = [];
    nextTopLevel.forEach((b, i) => {
      payload.push({ id: b.id, position: i, span_order: 0, span: b.span, parent_column: null });
    });
    Object.entries(nextNestedByCol).forEach(([colId, bs]) => {
      bs.forEach((b, i) => {
        payload.push({ id: b.id, position: b.position, span_order: i, span: b.span, parent_column: Number(colId) });
      });
    });
    await reorderMutation.mutateAsync(payload); onChanged();
  }

  function onDragStart(event: { active: { id: string | number } }) {
    setActiveBlock(blockById(String(event.active.id)) ?? null);
  }
  function onDragOver(_event: DragOverEvent) {}

  async function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveBlock(null);
    if (!over || active.id === over.id) return;
    const activeId = String(active.id); const overId = String(over.id);
    const dragBlock = blockById(activeId); if (!dragBlock) return;
    const targetColId = columnIdFromDropId(overId);
    if (targetColId !== null) {
      const nextTopLevel = topLevelBlocks.filter((b) => b.id !== dragBlock.id);
      const nextNested: NestedBlocksByColumn = { ...nestedByCol };
      for (const key of Object.keys(nextNested)) {
        nextNested[Number(key)] = nextNested[Number(key)].filter((b) => b.id !== dragBlock.id);
      }
      nextNested[targetColId] = [...(nextNested[targetColId] ?? []), dragBlock];
      await persist(nextTopLevel, nextNested); return;
    }
    const overBlock = blockById(overId); if (!overBlock) return;
    const dragIsTop = !dragBlock.parent_column; const overIsTop = !overBlock.parent_column;
    if (dragIsTop && overIsTop) {
      const oldIdx = topLevelBlocks.findIndex((b) => b.id === dragBlock.id);
      const newIdx = topLevelBlocks.findIndex((b) => b.id === overBlock.id);
      if (oldIdx < 0 || newIdx < 0) return;
      await persist(arrayMove(topLevelBlocks, oldIdx, newIdx), nestedByCol); return;
    }
    if (!dragIsTop && !overIsTop && dragBlock.parent_column === overBlock.parent_column) {
      const colId = dragBlock.parent_column!;
      const colBlocks = nestedByCol[colId] ?? [];
      const oldIdx = colBlocks.findIndex((b) => b.id === dragBlock.id);
      const newIdx = colBlocks.findIndex((b) => b.id === overBlock.id);
      if (oldIdx < 0 || newIdx < 0) return;
      await persist(topLevelBlocks, { ...nestedByCol, [colId]: arrayMove(colBlocks, oldIdx, newIdx) }); return;
    }
    if (!dragIsTop && !overIsTop && dragBlock.parent_column !== overBlock.parent_column) {
      const srcColId = dragBlock.parent_column!; const destColId = overBlock.parent_column!;
      const destBlocks = nestedByCol[destColId] ?? [];
      const insertIdx = destBlocks.findIndex((b) => b.id === overBlock.id);
      await persist(topLevelBlocks, {
        ...nestedByCol,
        [srcColId]: (nestedByCol[srcColId] ?? []).filter((b) => b.id !== dragBlock.id),
        [destColId]: [...destBlocks.slice(0, insertIdx), dragBlock, ...destBlocks.slice(insertIdx)],
      }); return;
    }
    if (!dragIsTop && overIsTop) {
      const srcColId = dragBlock.parent_column!;
      const nextTopLevel = [...topLevelBlocks];
      const insertIdx = nextTopLevel.findIndex((b) => b.id === overBlock.id);
      nextTopLevel.splice(insertIdx, 0, { ...dragBlock, parent_column: null });
      await persist(nextTopLevel, { ...nestedByCol, [srcColId]: (nestedByCol[srcColId] ?? []).filter((b) => b.id !== dragBlock.id) }); return;
    }
    if (dragIsTop && !overIsTop) {
      const destColId = overBlock.parent_column!;
      const destBlocks = nestedByCol[destColId] ?? [];
      const insertIdx = destBlocks.findIndex((b) => b.id === overBlock.id);
      await persist(topLevelBlocks.filter((b) => b.id !== dragBlock.id), {
        ...nestedByCol,
        [destColId]: [...destBlocks.slice(0, insertIdx), { ...dragBlock, parent_column: destColId }, ...destBlocks.slice(insertIdx)],
      });
    }
  }

  async function onDelete(block: CmsBlock) { await deleteMutation.mutateAsync(block.id); onChanged(); }
  async function onDuplicate(block: CmsBlock) { await duplicateMutation.mutateAsync(block.id); onChanged(); }
  async function onSpanChange(block: CmsBlock, span: number) {
    await patchMutation.mutateAsync({ id: block.id, body: { span: clampSpan(span) } }); onChanged();
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <h3>Layout Builder</h3>
        <span className="muted">Drag to reorder rows or drop into column zones.</span>
      </div>
      <DndContext sensors={sensors} collisionDetection={closestCenter}
        onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
        <div className="row-stack">
          {rows.map((row) => (
            <RowEditor key={row.id} row={row} nestedBlocksByColumn={nestedByCol}
              onEdit={onEditBlock} onDelete={onDelete} onDuplicate={onDuplicate} onSpanChange={onSpanChange} />
          ))}
        </div>
        <DragOverlay>
          {activeBlock ? (
            <div className="block-card" style={{ opacity: 0.85, cursor: "grabbing" }}>
              <div className="block-card-header"><strong>{activeBlock.block_type_detail.label}</strong></div>
              {activeBlock.content && (
                <div className="block-preview" dangerouslySetInnerHTML={{ __html: activeBlock.content.slice(0, 120) }} />
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </section>
  );
}
