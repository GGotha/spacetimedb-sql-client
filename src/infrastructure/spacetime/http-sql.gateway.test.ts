import { expect, test } from "bun:test";
import type { TConnection } from "@/domain/connection/connection";
import { SpacetimeHttpClient } from "@/infrastructure/spacetime/http-client";
import { HttpSqlGateway } from "@/infrastructure/spacetime/http-sql.gateway";

const connection: TConnection = {
  id: "1",
  name: "local",
  host: "http://localhost:3000",
  database: "game",
  token: null,
};

const fixtureText = await Bun.file(
  new URL("./__fixtures__/sql-result.sample.json", import.meta.url),
).text();

function fakeFetch(response: {
  ok: boolean;
  status: number;
  text: () => Promise<string>;
}): typeof fetch {
  return (() => Promise.resolve(response)) as unknown as typeof fetch;
}

test("maps a sql result into a query result", async () => {
  const fetchFn = fakeFetch({ ok: true, status: 200, text: () => Promise.resolve(fixtureText) });
  const gateway = new HttpSqlGateway(new SpacetimeHttpClient(fetchFn));

  const results = await gateway.execute(connection, "SELECT * FROM player");

  expect(results.length).toBe(1);
  expect(results[0].columns).toEqual([
    { name: "player_name", type: { kind: "primitive", name: "String" } },
    { name: "score", type: { kind: "primitive", name: "U32" } },
    { name: "is_connected", type: { kind: "primitive", name: "Bool" } },
    { name: "joined_at", type: { kind: "primitive", name: "U64" } },
  ]);
  expect(results[0].rows.length).toBe(3);
  expect(results[0].stats).toEqual({ inserted: 0, updated: 0, deleted: 0 });
  expect(typeof results[0].durationMicros).toBe("bigint");
});

test("rejects with the error body on a failed request", async () => {
  const fetchFn = fakeFetch({ ok: false, status: 400, text: () => Promise.resolve("bad query") });
  const gateway = new HttpSqlGateway(new SpacetimeHttpClient(fetchFn));

  await expect(gateway.execute(connection, "BAD SQL")).rejects.toThrow("bad query");
});
