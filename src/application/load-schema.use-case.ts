import type { TConnection } from "@/domain/connection/connection";
import type { TDatabaseSchema } from "@/domain/schema/database-schema";
import type { ISchemaGateway } from "@/domain/schema/schema-gateway";

export function loadSchema(
  schemaGateway: ISchemaGateway,
  connection: TConnection,
): Promise<TDatabaseSchema> {
  return schemaGateway.load(connection);
}
