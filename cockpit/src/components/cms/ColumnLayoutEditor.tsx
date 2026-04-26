import type { CmsBlock, CmsColumn } from "../../api/client";
import { cmsApi } from "../../api/client";

interface Props { block: CmsBlock; pageId: number; onChanged: () => void; }

export function ColumnLayoutEditor({ block, onChanged }: Props) {
  async function updateColumn(id: number, body: Partial<CmsColumn>) {
    await cmsApi.patchColumn(id, body); onChanged();
  }
  return (
    <section className="panel">
      <div className="panel-header"><h3>Column Layout</h3></div>
      <div className="stack">
        {block.columns.map((column) => (
          <div key={column.id} className="subpanel">
            <strong>Column {column.order + 1}</strong>
            <div className="grid-2">
              <label>Width (1-12)
                <input type="number" min={1} max={12} value={column.width}
                  onChange={(e) => updateColumn(column.id, { width: Number(e.target.value) })} />
              </label>
              <label>Padding
                <select value={column.padding} onChange={(e) => updateColumn(column.id, { padding: e.target.value })}>
                  {["0","1","2","3","4","5"].map((v) => <option key={v} value={v}>{v}</option>)}
                </select>
              </label>
              <label>Horizontal align
                <select value={column.horizontal_align} onChange={(e) => updateColumn(column.id, { horizontal_align: e.target.value })}>
                  <option value="start">Start</option><option value="center">Center</option><option value="end">End</option>
                </select>
              </label>
              <label>Vertical align
                <select value={column.vertical_align} onChange={(e) => updateColumn(column.id, { vertical_align: e.target.value })}>
                  <option value="start">Start</option><option value="center">Center</option>
                  <option value="end">End</option><option value="stretch">Stretch</option>
                </select>
              </label>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
