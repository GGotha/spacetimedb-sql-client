import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";
import type { ISqlGateway } from "@/domain/query/sql-gateway";
import type { SpacetimeHttpClient } from "@/infrastructure/spacetime/http-client";
import { mapAlgebraicType } from "@/infrastructure/spacetime/schema-mapper";
import { parseLossless } from "@/libs/utils/lossless-json";

type TRawStatement = {
  schema: { elements: { name: { some: string }; algebraic_type: unknown }[] };
  rows: unknown[][];
  stats: {
    rows_inserted: number | bigint;
    rows_updated: number | bigint;
    rows_deleted: number | bigint;
  };
  total_duration_micros: number | bigint;
};

export class HttpSqlGateway implements ISqlGateway {
  constructor(private readonly client: SpacetimeHttpClient) {}

  async execute(connection: TConnection, sql: string): Promise<TQueryResult[]> {
    const text = await this.client.postText(connection, "/sql", sql, "text/plain");
    const statements = parseLossless(text) as TRawStatement[];
    return statements.map((statement) => ({
      columns: statement.schema.elements.map((element) => ({
        name: element.name.some,
        type: mapAlgebraicType(element.algebraic_type),
      })),
      rows: statement.rows,
      stats: {
        inserted: Number(statement.stats.rows_inserted),
        updated: Number(statement.stats.rows_updated),
        deleted: Number(statement.stats.rows_deleted),
      },
      durationMicros: BigInt(statement.total_duration_micros),
    }));
  }
}
