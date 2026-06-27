import { expect, test } from "bun:test";
import { testConnection } from "@/application/test-connection.use-case";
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

class FakeSchemaGateway implements ISchemaGateway {
  load(): Promise<TDatabaseSchema> {
    return Promise.resolve({ tables: [], reducers: [], typespace: [] });
  }

  databaseInfo(): Promise<TDatabaseInfo> {
    return Promise.resolve({ identity: "0xabc", owner: "0xdef", hostType: "wasm" });
  }
}

class FailingSchemaGateway implements ISchemaGateway {
  load(): Promise<TDatabaseSchema> {
    return Promise.reject(new Error("load not available"));
  }

  databaseInfo(): Promise<TDatabaseInfo> {
    return Promise.reject(new Error("unreachable host"));
  }
}

class StringThrowingSchemaGateway implements ISchemaGateway {
  load(): Promise<TDatabaseSchema> {
    return Promise.reject("plain failure");
  }

  databaseInfo(): Promise<TDatabaseInfo> {
    return Promise.reject("plain failure");
  }
}

test("testConnection returns the identity when the gateway succeeds", async () => {
  const result = await testConnection(new FakeSchemaGateway(), connection);
  expect(result).toEqual({ ok: true, identity: "0xabc" });
});

test("testConnection returns the error message when the gateway throws an Error", async () => {
  const result = await testConnection(new FailingSchemaGateway(), connection);
  expect(result).toEqual({ ok: false, error: "unreachable host" });
});

test("testConnection stringifies non-Error rejections", async () => {
  const result = await testConnection(new StringThrowingSchemaGateway(), connection);
  expect(result).toEqual({ ok: false, error: "plain failure" });
});
