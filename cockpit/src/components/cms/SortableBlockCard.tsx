import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CmsBlock } from "../../api/client";

interface Props {
  block: CmsBlock; nestedPreview?: React.ReactNode;
  onEdit: (block: CmsBlock) => void; onDelete: (block: CmsBlock) => void;
  onDuplicate: (block: CmsBlock) => void; onSpanChange: (block: CmsBlock, span: number) => void;
}

export function SortableBlockCard({ block, nestedPreview, onEdit, onDelete, onDuplicate, onSpanChange }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `block-${block.id}` });
  return (
    <div ref={setNodeRef}
      className={"block-card" + (isDragging ? " dragging" : "")}
      style={{ transform: CSS.Transform.toString(transform), transition, gridColumn: `span ${Math.max(1, Math.min(12, block.span || 12))}` }}>
      <div className="block-card-header">
        <button className="drag-handle" type="button" {...attributes} {...listeners} title="Drag">⋮⋮</button>
        <strong>{block.block_type_detail.label}</strong>
        <select value={block.span} onChange={(e) => onSpanChange(block, Number(e.target.value))} title="Column span">
          {[1,2,3,4,5,6,7,8,9,10,11,12].map((n) => <option key={n} value={n}>Span {n}</option>)}
        </select>
      </div>
      <div className="muted small">
        Row {block.position} · Order {block.span_order}
        {block.parent_column ? ` · Column ${block.parent_column}` : ""}
      </div>
      {block.content && (
        <div className="block-preview" dangerouslySetInnerHTML={{ __html: block.content.slice(0, 240) }} />
      )}
      {nestedPreview}
      <div className="block-actions-inline">
        <button type="button" onClick={() => onEdit(block)}>Edit</button>
        <button type="button" onClick={() => onDuplicate(block)}>Duplicate</button>
        <button type="button" className="btn-danger-ghost" onClick={() => onDelete(block)}>Delete</button>
      </div>
    </div>
  );
}
