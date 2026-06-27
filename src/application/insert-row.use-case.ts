import { formatRow } from "@/application/format-row";
import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";
import type { ISqlGateway } from "@/domain/query/sql-gateway";
import type { TTableSchema } from "@/domain/schema/database-schema";
import type { TSqlLiteral } from "@/libs/utils/sql-builder";
import { buildInsert } from "@/libs/utils/sql-builder";

export function insertRow(
  sqlGateway: ISqlGateway,
  connection: TConnection,
  table: TTableSchema,
  values: Record<string, TSqlLiteral>,
): Promise<TQueryResult[]> {
  const sql = buildInsert(table.name, formatRow(table, values));
  return sqlGateway.execute(connection, sql);
}
