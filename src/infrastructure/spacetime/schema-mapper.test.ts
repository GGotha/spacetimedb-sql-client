import { expect, test } from "bun:test";
import fixture from "@/infrastructure/spacetime/__fixtures__/schema-v9.sample.json";
import { mapAlgebraicType, mapRawModuleDef } from "@/infrastructure/spacetime/schema-mapper";

test("mapAlgebraicType maps a primitive tagged object", () => {
  expect(mapAlgebraicType({ U32: [] })).toEqual({ kind: "primitive", name: "U32" });
});

test("mapRawModuleDef maps game_session columns and private access", () => {
  const schema = mapRawModuleDef(fixture);
  const gameSession = schema.tables.find((table) => table.name === "game_session");
  expect(gameSession?.isPublic).toBe(false);
  expect(gameSession?.columns).toEqual([
    { name: "player_name", type: { kind: "primitive", name: "String" }, isPrimaryKey: false },
    { name: "score", type: { kind: "primitive", name: "U32" }, isPrimaryKey: false },
    { name: "is_connected", type: { kind: "primitive", name: "Bool" }, isPrimaryKey: false },
    { name: "joined_at", type: { kind: "primitive", name: "U64" }, isPrimaryKey: false },
  ]);
});

test("mapRawModuleDef maps the flip_card reducer with its params", () => {
  const schema = mapRawModuleDef(fixture);
  const flipCard = schema.reducers.find((reducer) => reducer.name === "flip_card");
  expect(flipCard?.isLifecycle).toBe(false);
  expect(flipCard?.params).toEqual([
    { name: "player_name", type: { kind: "primitive", name: "String" } },
    { name: "card_id", type: { kind: "primitive", name: "U32" } },
  ]);
});

test("mapRawModuleDef marks the init reducer as a lifecycle reducer", () => {
  const schema = mapRawModuleDef(fixture);
  const init = schema.reducers.find((reducer) => reducer.name === "init");
  expect(init?.isLifecycle).toBe(true);
});
