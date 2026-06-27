import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteRow } from "@/application/delete-row.use-case";
import { insertRow } from "@/application/insert-row.use-case";
import { updateRow } from "@/application/update-row.use-case";
import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult, TQueryStats } from "@/domain/query/query-result";
import type { TTableSchema } from "@/domain/schema/database-schema";
import type { TSqlLiteral } from "@/libs/utils/sql-builder";
import { container } from "@/presentation/container";
import { useHistoryStore } from "@/presentation/state/history-store";

function pluralizeRows(count: number): string {
  return count === 1 ? "1 row" : `${count} rows`;
}

export function useTableMutations(connection: TConnection, table: TTableSchema) {
  const queryClient = useQueryClient();
  const addHistory = useHistoryStore((state) => state.add);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["rows", connection.id] });
    queryClient.invalidateQueries({ queryKey: ["count", connection.id] });
  };

  const run = async ({
    action,
    past,
    field,
    execute,
  }: {
    action: string;
    past: string;
    field: keyof TQueryStats;
    execute: () => Promise<TQueryResult[]>;
  }) => {
    const label = `${action} ${table.name}`;
    try {
      const results = await execute();
      const affected = results.reduce((total, result) => total + result.stats[field], 0);
      const message = `${pluralizeRows(affected)} ${past}`;
      invalidate();
      toast.success(message);
      addHistory({
        id: crypto.randomUUID(),
        kind: "sql",
        label,
        detail: message,
        at: Date.now(),
        ok: true,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Mutation failed";
      toast.error(message);
      addHistory({
        id: crypto.randomUUID(),
        kind: "sql",
        label,
        detail: message,
        at: Date.now(),
        ok: false,
      });
    }
  };

  return {
    update: (changed: Record<string, TSqlLiteral>, originalRow: Record<string, TSqlLiteral>) =>
      run({
        action: "UPDATE",
        past: "updated",
        field: "updated",
        execute: () => updateRow(container.sqlGateway, connection, table, changed, originalRow),
      }),
    insert: (values: Record<string, TSqlLiteral>) =>
      run({
        action: "INSERT INTO",
        past: "inserted",
        field: "inserted",
        execute: () => insertRow(container.sqlGateway, connection, table, values),
      }),
    remove: (originalRow: Record<string, TSqlLiteral>) =>
      run({
        action: "DELETE FROM",
        past: "deleted",
        field: "deleted",
        execute: () => deleteRow(container.sqlGateway, connection, table, originalRow),
      }),
  };
}
