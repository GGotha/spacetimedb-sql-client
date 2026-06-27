import { formatWhere } from "@/application/format-row";
import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";
import type { ISqlGateway } from "@/domain/query/sql-gateway";
import type { TTableSchema } from "@/domain/schema/database-schema";
import type { TSqlLiteral } from "@/libs/utils/sql-builder";
import { buildDelete } from "@/libs/utils/sql-builder";

export function deleteRow(
  sqlGateway: ISqlGateway,
  connection: TConnection,
  table: TTableSchema,
  originalRow: Record<string, TSqlLiteral>,
): Promise<TQueryResult[]> {
  const sql = buildDelete(table.name, formatWhere(table, originalRow));
  return sqlGateway.execute(connection, sql);
}
