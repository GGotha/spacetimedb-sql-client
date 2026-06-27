import { expect, test } from "bun:test";
import { callReducer, coerceReducerArg } from "@/application/call-reducer.use-case";
import type { TConnection } from "@/domain/connection/connection";
import type { IReducerGateway } from "@/domain/reducer/reducer-gateway";
import type { TReducerSchema } from "@/domain/schema/database-schema";

test("coerceReducerArg converts a bigint primitive string to BigInt", () => {
  expect(coerceReducerArg("123", { kind: "primitive", name: "U64" }, [])).toBe(123n);
});

test("coerceReducerArg converts a Bool primitive string to true", () => {
  expect(coerceReducerArg("true", { kind: "primitive", name: "Bool" }, [])).toBe(true);
});

test("coerceReducerArg keeps a String primitive as a string", () => {
  expect(coerceReducerArg("x", { kind: "primitive", name: "String" }, [])).toBe("x");
});

test("callReducer coerces each raw arg and calls the gateway", async () => {
  const recorded: { reducer: string; args: unknown[] }[] = [];
  const reducerGateway: IReducerGateway = {
    call(_connection, reducer, args) {
      recorded.push({ reducer, args });
      return Promise.resolve();
    },
  };
  const connection: TConnection = {
    id: "1",
    name: "local",
    host: "http://localhost:3000",
    database: "db",
    token: null,
  };
  const reducer: TReducerSchema = {
    name: "give_coins",
    params: [
      { name: "amount", type: { kind: "primitive", name: "U64" } },
      { name: "note", type: { kind: "primitive", name: "String" } },
    ],
    isLifecycle: false,
  };

  await callReducer(reducerGateway, connection, reducer, ["7", "hi"], []);

  expect(recorded).toEqual([{ reducer: "give_coins", args: [7n, "hi"] }]);
});
