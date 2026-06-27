import type { TConnection } from "@/domain/connection/connection";
import type { TDatabaseInfo, TDatabaseSchema } from "@/domain/schema/database-schema";

export interface ISchemaGateway {
  load(connection: TConnection): Promise<TDatabaseSchema>;
  databaseInfo(connection: TConnection): Promise<TDatabaseInfo>;
}
