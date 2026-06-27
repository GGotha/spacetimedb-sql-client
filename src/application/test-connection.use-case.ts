import type { TConnection } from "@/domain/connection/connection";
import type { ISchemaGateway } from "@/domain/schema/schema-gateway";

export type TTestConnectionResult = { ok: true; identity: string } | { ok: false; error: string };

export async function testConnection(
  schemaGateway: ISchemaGateway,
  connection: TConnection,
): Promise<TTestConnectionResult> {
  try {
    const info = await schemaGateway.databaseInfo(connection);
    return { ok: true, identity: info.identity };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
