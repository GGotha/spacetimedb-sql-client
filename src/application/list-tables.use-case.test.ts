import { expect, test } from "bun:test";
import { listReducers, listTables } from "@/application/list-tables.use-case";
import type { TDatabaseSchema } from "@/domain/schema/database-schema";

const schema: TDatabaseSchema = {
  tables: [
    { name: "player", columns: [], primaryKey: [], isPublic: true, indexes: [], rowCount: null },
    { name: "card", columns: [], primaryKey: [], isPublic: true, indexes: [], rowCount: null },
    { name: "game", columns: [], primaryKey: [], isPublic: false, indexes: [], rowCount: null },
  ],
  reducers: [
    { name: "flip_card", params: [], isLifecycle: false },
    { name: "init", params: [], isLifecycle: true },
    { name: "create_game", params: [], isLifecycle: false },
  ],
  typespace: [],
};

test("listTables returns tables sorted by name without mutating the schema", () => {
  const result = listTables(schema);
  expect(result.map((table) => table.name)).toEqual(["card", "game", "player"]);
  expect(schema.tables.map((table) => table.name)).toEqual(["player", "card", "game"]);
});

test("listReducers omits lifecycle reducers and sorts by name", () => {
  const result = listReducers(schema);
  expect(result.map((reducer) => reducer.name)).toEqual(["create_game", "flip_card"]);
});
