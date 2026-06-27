import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Loader2, Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import type { TConnection } from "@/domain/connection/connection";
import type { TAlgebraicType } from "@/domain/schema/algebraic-type";
import type { TTableSchema } from "@/domain/schema/database-schema";
import type { TSqlLiteral } from "@/libs/utils/sql-builder";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/presentation/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/presentation/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/presentation/components/ui/tabs";
import { AddRowDialog } from "@/presentation/features/table-data/add-row-dialog";
import { DataGrid } from "@/presentation/features/table-data/data-grid";
import { useTableCount, useTableRows } from "@/presentation/features/table-data/use-table-data";
import { useTableMutations } from "@/presentation/features/table-data/use-table-mutations";
import { StructureView } from "@/presentation/features/table-structure/structure-view";
import { useWorkspaceStore } from "@/presentation/state/workspace-store";

const LIMITS = [100, 200, 500, 1000];

function isScalar(value: unknown): value is TSqlLiteral {
  if (value === null) return true;
  const type = typeof value;
  return type === "string" || type === "number" || type === "bigint" || type === "boolean";
}

export function DataPanel({
  connection,
  tableName,
  table,
  typespace,
}: {
  connection: TConnection;
  tableName: string;
  table: TTableSchema | null;
  typespace: TAlgebraicType[];
}) {
  const view = useWorkspaceStore((state) => state.tableView);
  const setView = useWorkspaceStore((state) => state.setTableView);
  const [limit, setLimit] = useState(200);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const rowsQuery = useTableRows(connection, tableName, limit);
  const countQuery = useTableCount(connection, tableName);
  const result = rowsQuery.data?.[0];

  const editableTable: TTableSchema = table ?? {
    name: tableName,
    columns:
      result?.columns.map((column) => ({
        name: column.name,
        type: column.type,
        isPrimaryKey: false,
      })) ?? [],
    primaryKey: [],
    isPublic: true,
    indexes: [],
    rowCount: null,
  };
  const mutations = useTableMutations(connection, editableTable);
  const matchesAllColumns = !table || table.primaryKey.length === 0;

  const originalRowOf = (rowIndex: number): Record<string, TSqlLiteral> => {
    if (!result) return {};
    const row = result.rows[rowIndex];
    if (!row) return {};
    return Object.fromEntries(
      result.columns
        .map((column, index) => [column.name, row[index]] as const)
        .filter(([, value]) => isScalar(value)),
    ) as Record<string, TSqlLiteral>;
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-2">
        <Tabs value={view} onValueChange={(value) => setView(value as never)}>
          <TabsList className="h-7">
            <TabsTrigger value="data" className="h-6 text-xs">
              Data
            </TabsTrigger>
            <TabsTrigger value="structure" className="h-6 text-xs">
              Structure
            </TabsTrigger>
          </TabsList>
        </Tabs>
        {view === "data" ? (
          <>
            <Select value={String(limit)} onValueChange={(value) => setLimit(Number(value))}>
              <SelectTrigger className="h-7 w-[110px] text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LIMITS.map((value) => (
                  <SelectItem key={value} value={String(value)} className="text-xs">
                    {value} rows
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => queryClient.invalidateQueries({ queryKey: ["rows", connection.id] })}
              title="Reload"
            >
              <RefreshCw className={rowsQuery.isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"} />
            </Button>
            <Button size="sm" className="h-7 px-2 text-xs" onClick={() => setAddOpen(true)}>
              <Plus className="h-4 w-4" /> Row
            </Button>
          </>
        ) : null}
        <div className="ml-auto flex items-center gap-3 pr-1 font-mono text-2xs text-muted-foreground">
          {table && !table.isPublic ? <span className="text-amber-600">private</span> : null}
          <span>{countQuery.data != null ? `${countQuery.data} rows` : ""}</span>
          {result ? <span>{Number(result.durationMicros)} µs</span> : null}
        </div>
      </div>

      <div className="min-h-0 flex-1">
        {view === "structure" ? (
          <StructureView table={table} rowCount={countQuery.data ?? null} />
        ) : rowsQuery.isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        ) : rowsQuery.error ? (
          <div className="flex h-full items-center justify-center gap-2 px-6 text-center text-xs text-destructive">
            <AlertTriangle className="h-4 w-4" /> {(rowsQuery.error as Error).message}
          </div>
        ) : result ? (
          <div className="flex h-full flex-col">
            {matchesAllColumns ? (
              <div className="shrink-0 border-b border-border bg-amber-50 px-3 py-1 font-mono text-2xs text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                No primary key — edits and deletes match rows by all columns.
              </div>
            ) : null}
            <div className="min-h-0 flex-1">
              <DataGrid
                columns={result.columns}
                rows={result.rows}
                typespace={typespace}
                primaryKey={table?.primaryKey}
                editable
                onEditCell={(rowIndex, columnName, newValue) =>
                  mutations.update({ [columnName]: newValue }, originalRowOf(rowIndex))
                }
                onDeleteRow={(rowIndex) => setDeleteIndex(rowIndex)}
              />
            </div>
          </div>
        ) : null}
      </div>

      <AddRowDialog
        table={editableTable}
        open={addOpen}
        onOpenChange={setAddOpen}
        onInsert={(values) => mutations.insert(values)}
      />

      <AlertDialog
        open={deleteIndex !== null}
        onOpenChange={(next) => (next ? null : setDeleteIndex(null))}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete row?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently deletes the row from <span className="font-mono">{tableName}</span>.
              This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => {
                if (deleteIndex !== null) mutations.remove(originalRowOf(deleteIndex));
                setDeleteIndex(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
