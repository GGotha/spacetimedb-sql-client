import { formatRow, formatWhere } from "@/application/format-row";
import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";
import type { ISqlGateway } from "@/domain/query/sql-gateway";
import type { TTableSchema } from "@/domain/schema/database-schema";
import type { TSqlLiteral } from "@/libs/utils/sql-builder";
import { buildUpdate } from "@/libs/utils/sql-builder";

export function updateRow(
  sqlGateway: ISqlGateway,
  connection: TConnection,
  table: TTableSchema,
  changed: Record<string, TSqlLiteral>,
  originalRow: Record<string, TSqlLiteral>,
): Promise<TQueryResult[]> {
  const sql = buildUpdate(table.name, formatRow(table, changed), formatWhere(table, originalRow));
  return sqlGateway.execute(connection, sql);
}
