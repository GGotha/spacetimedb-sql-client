import { useQuery } from "@tanstack/react-query";
import { executeQuery } from "@/application/execute-query.use-case";
import type { TConnection } from "@/domain/connection/connection";
import { buildCount, buildSelect } from "@/libs/utils/sql-builder";
import { container } from "@/presentation/container";

export function useTableRows(connection: TConnection, table: string, limit: number) {
  return useQuery({
    queryKey: ["rows", connection.id, connection.database, table, limit],
    queryFn: () => executeQuery(container.sqlGateway, connection, buildSelect(table, { limit })),
  });
}

export function useTableCount(connection: TConnection, table: string) {
  return useQuery({
    queryKey: ["count", connection.id, connection.database, table],
    retry: false,
    queryFn: async () => {
      const result = await executeQuery(container.sqlGateway, connection, buildCount(table));
      const value = result[0]?.rows[0]?.[0];
      return typeof value === "bigint" ? Number(value) : Number(value ?? 0);
    },
  });
}
