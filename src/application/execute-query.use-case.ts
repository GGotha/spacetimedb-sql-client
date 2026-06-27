import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";
import type { ISqlGateway } from "@/domain/query/sql-gateway";

export function executeQuery(
  sqlGateway: ISqlGateway,
  connection: TConnection,
  sql: string,
): Promise<TQueryResult[]> {
  return sqlGateway.execute(connection, sql);
}
