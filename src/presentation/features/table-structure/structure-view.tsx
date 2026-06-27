import { KeyRound } from "lucide-react";
import type { TTableSchema } from "@/domain/schema/database-schema";
import { TypeBadge } from "@/presentation/components/data/type-badge";
import { ScrollArea } from "@/presentation/components/ui/scroll-area";

export function StructureView({
  table,
  rowCount,
}: {
  table: TTableSchema | null;
  rowCount: number | null;
}) {
  if (!table)
    return <div className="p-6 text-xs text-muted-foreground">No structure available.</div>;

  return (
    <ScrollArea className="h-full">
      <div className="p-4">
        <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-muted-foreground">
          <span>
            Access:{" "}
            <span className={table.isPublic ? "text-emerald-600" : "text-amber-600"}>
              {table.isPublic ? "public" : "private"}
            </span>
          </span>
          <span>Columns: {table.columns.length}</span>
          <span>Primary key: {table.primaryKey.length ? table.primaryKey.join(", ") : "none"}</span>
          {rowCount != null ? <span>Rows: {rowCount}</span> : null}
        </div>

        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="py-1.5 pr-4 font-medium">Column</th>
              <th className="py-1.5 pr-4 font-medium">Type</th>
              <th className="py-1.5 font-medium">Key</th>
            </tr>
          </thead>
          <tbody>
            {table.columns.map((column) => (
              <tr key={column.name} className="border-b border-border/60">
                <td className="py-1.5 pr-4 font-mono">{column.name}</td>
                <td className="py-1.5 pr-4">
                  <TypeBadge type={column.type} />
                </td>
                <td className="py-1.5">
                  {column.isPrimaryKey ? (
                    <span className="inline-flex items-center gap-1 text-primary">
                      <KeyRound className="h-3 w-3" /> PK
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ScrollArea>
  );
}
