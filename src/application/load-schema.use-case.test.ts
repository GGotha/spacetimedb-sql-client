import { expect, test } from "bun:test";
import { loadSchema } from "@/application/load-schema.use-case";
import type { TConnection } from "@/domain/connection/connection";
import type { TDatabaseInfo, TDatabaseSchema } from "@/domain/schema/database-schema";
import type { ISchemaGateway } from "@/domain/schema/schema-gateway";

const connection: TConnection = {
  id: "connection-1",
  name: "Local",
  host: "http://localhost:3000",
  database: "demo",
  token: null,
};

const schema: TDatabaseSchema = {
  tables: [
    {
      name: "player",
      columns: [],
      primaryKey: ["id"],
      isPublic: true,
      indexes: [],
      rowCount: null,
    },
  ],
  reducers: [],
  typespace: [],
};

class FakeSchemaGateway implements ISchemaGateway {
  load(): Promise<TDatabaseSchema> {
    return Promise.resolve(schema);
  }

  databaseInfo(): Promise<TDatabaseInfo> {
    return Promise.resolve({ identity: "0xabc", owner: "0xdef", hostType: "wasm" });
  }
}

test("loadSchema returns the schema loaded by the gateway", async () => {
  const result = await loadSchema(new FakeSchemaGateway(), connection);
  expect(result).toBe(schema);
});
