import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";

export interface ISqlGateway {
  execute(connection: TConnection, sql: string): Promise<TQueryResult[]>;
}
