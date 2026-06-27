import type { TConnection } from "@/domain/connection/connection";
import type { TDatabaseInfo, TDatabaseSchema } from "@/domain/schema/database-schema";
import type { ISchemaGateway } from "@/domain/schema/schema-gateway";
import type { SpacetimeHttpClient } from "@/infrastructure/spacetime/http-client";
import { mapRawModuleDef } from "@/infrastructure/spacetime/schema-mapper";
import { parseLossless } from "@/libs/utils/lossless-json";

type TRawDatabaseInfo = {
  database_identity: { __identity__: string };
  owner_identity: { __identity__: string };
  host_type: Record<string, unknown>;
};

export class HttpSchemaGateway implements ISchemaGateway {
  constructor(private readonly client: SpacetimeHttpClient) {}

  async load(connection: TConnection): Promise<TDatabaseSchema> {
    const text = await this.client.getText(connection, "/schema?version=9");
    return mapRawModuleDef(parseLossless(text));
  }

  async databaseInfo(connection: TConnection): Promise<TDatabaseInfo> {
    const text = await this.client.getText(connection, "");
    const raw = parseLossless(text) as TRawDatabaseInfo;
    return {
      identity: raw.database_identity.__identity__,
      owner: raw.owner_identity.__identity__,
      hostType: Object.keys(raw.host_type)[0],
    };
  }
}
