import { expect, test } from "bun:test";
import type { TConnection } from "@/domain/connection/connection";
import { SpacetimeHttpClient } from "@/infrastructure/spacetime/http-client";
import { HttpSchemaGateway } from "@/infrastructure/spacetime/http-schema.gateway";

const FIXTURE_PATH = `${import.meta.dir}/__fixtures__/schema-v9.sample.json`;

const DB_INFO_JSON = JSON.stringify({
  database_identity: { __identity__: "0xabc" },
  owner_identity: { __identity__: "0xdef" },
  host_type: { Wasm: [] },
});

const connection: TConnection = {
  id: "test",
  name: "test",
  host: "http://localhost:3000",
  database: "game",
  token: null,
};

async function buildGateway(): Promise<HttpSchemaGateway> {
  const schemaText = await Bun.file(FIXTURE_PATH).text();
  const fakeFetch = ((input: RequestInfo | URL) => {
    const url = typeof input === "string" ? input : input.toString();
    const body = url.includes("/schema") ? schemaText : DB_INFO_JSON;
    return Promise.resolve(new Response(body, { status: 200 }));
  }) as typeof fetch;
  const client = new SpacetimeHttpClient(fakeFetch);
  return new HttpSchemaGateway(client);
}

test("load returns mapped tables including game_session", async () => {
  const gateway = await buildGateway();
  const schema = await gateway.load(connection);
  const tableNames = schema.tables.map((table) => table.name);
  expect(tableNames).toContain("game_session");
});

test("databaseInfo returns identity and host type", async () => {
  const gateway = await buildGateway();
  const info = await gateway.databaseInfo(connection);
  expect(info.identity).toBe("0xabc");
  expect(info.owner).toBe("0xdef");
  expect(info.hostType).toBe("Wasm");
});
