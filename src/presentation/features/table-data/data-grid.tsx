import { Trash2 } from "lucide-react";
import { useState } from "react";
import type { TQueryColumn } from "@/domain/query/query-result";
import { resolveType, type TAlgebraicType } from "@/domain/schema/algebraic-type";
import { cn } from "@/libs/utils/cn";
import { DecodedCell } from "@/presentation/components/data/decoded-cell";
import { TypeBadge } from "@/presentation/components/data/type-badge";
import { EditCell } from "@/presentation/features/table-data/edit-cell";

export function DataGrid({
  columns,
  rows,
  typespace,
  primaryKey,
  editable,
  onEditCell,
  onDeleteRow,
}: {
  columns: TQueryColumn[];
  rows: unknown[][];
  typespace: TAlgebraicType[];
  primaryKey?: string[];
  editable?: boolean;
  onEditCell?: (rowIndex: number, columnName: string, newValue: string) => void;
  onDeleteRow?: (rowIndex: number) => void;
}) {
  const [editing, setEditing] = useState<{ row: number; column: number } | null>(null);

  return (
    <div className="h-full overflow-auto">
      <table className="border-collapse text-xs">
        <thead className="sticky top-0 z-10">
          <tr>
            <th className="sticky left-0 z-20 w-12 border-b border-r border-border bg-secondary px-2 py-1.5 text-right font-normal text-muted-foreground">
              #
            </th>
            {columns.map((column) => (
              <th
                key={column.name}
                className="whitespace-nowrap border-b border-r border-border bg-secondary px-2.5 py-1.5 text-left font-medium"
              >
                <div className="flex items-center gap-1.5">
                  <span>{column.name}</span>
                  {primaryKey?.includes(column.name) ? (
                    <span className="font-mono text-2xs font-bold text-primary">PK</span>
                  ) : null}
                  <TypeBadge type={column.type} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="group hover:bg-accent/40">
              <td className="sticky left-0 z-10 w-12 border-b border-r border-border bg-background px-2 py-1 text-right font-mono text-2xs text-muted-foreground/60 group-hover:bg-accent/40 relative">
                {editable && onDeleteRow ? (
                  <>
                    <span className="group-hover:invisible">{rowIndex + 1}</span>
                    <button
                      type="button"
                      title="Delete row"
                      onClick={() => onDeleteRow(rowIndex)}
                      className="absolute inset-0 hidden items-center justify-center text-destructive hover:text-destructive group-hover:flex"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                ) : (
                  rowIndex + 1
                )}
              </td>
              {row.map((value, columnIndex) => {
                const column = columns[columnIndex];
                const canEdit =
                  Boolean(editable) && resolveType(column.type, typespace).kind === "primitive";
                const isEditing = editing?.row === rowIndex && editing?.column === columnIndex;
                return (
                  <td
                    key={columnIndex}
                    onDoubleClick={
                      canEdit ? () => setEditing({ row: rowIndex, column: columnIndex }) : undefined
                    }
                    className={cn(
                      "max-w-[28rem] truncate border-b border-r border-border px-2.5 py-1 align-top",
                      canEdit && !isEditing ? "cursor-text" : null,
                    )}
                  >
                    {isEditing ? (
                      <EditCell
                        value={value}
                        onCommit={(newValue) => {
                          setEditing(null);
                          onEditCell?.(rowIndex, column.name, newValue);
                        }}
                        onCancel={() => setEditing(null)}
                      />
                    ) : (
                      <DecodedCell raw={value} type={column.type} typespace={typespace} />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? (
        <div className="p-8 text-center text-xs text-muted-foreground">No rows.</div>
      ) : null}
    </div>
  );
}
