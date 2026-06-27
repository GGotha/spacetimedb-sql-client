import { expect, test } from "bun:test";
import type { TConnection } from "@/domain/connection/connection";
import { SpacetimeHttpClient } from "@/infrastructure/spacetime/http-client";
import { HttpReducerGateway } from "@/infrastructure/spacetime/http-reducer.gateway";
import { stringifyLossless } from "@/libs/utils/lossless-json";

const connection: TConnection = {
  id: "1",
  name: "local",
  host: "http://localhost:3000",
  database: "game",
  token: null,
};

test("call posts the reducer args as lossless json to the call endpoint", async () => {
  const captured: { url: string; body: string } = { url: "", body: "" };
  const fetchFn = (async (url: string, init: RequestInit) => {
    captured.url = url;
    captured.body = init.body as string;
    return new Response("", { status: 200 });
  }) as unknown as typeof fetch;
  const gateway = new HttpReducerGateway(new SpacetimeHttpClient(fetchFn));

  await gateway.call(connection, "flip_card", ["alice", 3]);

  expect(captured.body).toBe(stringifyLossless(["alice", 3]));
  expect(captured.url.endsWith("/call/flip_card")).toBe(true);
});

test("call rejects with the response text when the request fails", async () => {
  const fetchFn = (async () =>
    new Response("no such reducer", { status: 404 })) as unknown as typeof fetch;
  const gateway = new HttpReducerGateway(new SpacetimeHttpClient(fetchFn));

  expect(gateway.call(connection, "flip_card", [])).rejects.toThrow("no such reducer");
});
