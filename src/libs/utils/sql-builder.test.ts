import { expect, test } from "bun:test";

import {
  buildCount,
  buildDelete,
  buildInsert,
  buildSelect,
  buildUpdate,
  combineConditions,
  formatSqlLiteral,
} from "@/libs/utils/sql-builder";

test("formatSqlLiteral escapes single quotes for strings", () => {
  expect(formatSqlLiteral("O'Brien", { kind: "primitive", name: "String" })).toBe("'O''Brien'");
});

test("formatSqlLiteral quotes identity values", () => {
  expect(formatSqlLiteral("0xabc", { kind: "identity" })).toBe("'0xabc'");
});

test("formatSqlLiteral returns raw string for numeric types", () => {
  expect(formatSqlLiteral("42", { kind: "primitive", name: "U64" })).toBe("42");
});

test("formatSqlLiteral renders bigint without quotes", () => {
  expect(formatSqlLiteral(42n, { kind: "primitive", name: "U64" })).toBe("42");
});

test("formatSqlLiteral renders numbers", () => {
  expect(formatSqlLiteral(3.14, { kind: "primitive", name: "F64" })).toBe("3.14");
});

test("formatSqlLiteral renders booleans", () => {
  expect(formatSqlLiteral(true, { kind: "primitive", name: "Bool" })).toBe("true");
  expect(formatSqlLiteral(false, { kind: "primitive", name: "Bool" })).toBe("false");
});

test("formatSqlLiteral renders null", () => {
  expect(formatSqlLiteral(null, { kind: "primitive", name: "String" })).toBe("NULL");
});

test("buildSelect with limit only", () => {
  expect(buildSelect("t", { limit: 50 })).toBe("SELECT * FROM t LIMIT 50");
});

test("buildSelect with where and limit (keyset paging)", () => {
  expect(buildSelect("t", { where: "id > 20", limit: 10 })).toBe(
    "SELECT * FROM t WHERE id > 20 LIMIT 10",
  );
});

test("combineConditions joins non-empty conditions with AND", () => {
  expect(combineConditions(["id > 20", "", "name = 'a'"])).toBe("id > 20 AND name = 'a'");
});

test("buildSelect with where", () => {
  expect(buildSelect("t", { where: "id = 5", limit: 10 })).toBe(
    "SELECT * FROM t WHERE id = 5 LIMIT 10",
  );
});

test("buildSelect bare", () => {
  expect(buildSelect("t")).toBe("SELECT * FROM t");
});

test("buildCount", () => {
  expect(buildCount("t")).toBe("SELECT COUNT(*) AS count FROM t");
});

test("buildInsert", () => {
  expect(buildInsert("t", { id: "5", name: "'x'" })).toBe(
    "INSERT INTO t (id, name) VALUES (5, 'x')",
  );
});

test("buildUpdate throws without primary key", () => {
  expect(() => buildUpdate("t", { a: "1" }, {})).toThrow("NO_PRIMARY_KEY");
});

test("buildUpdate", () => {
  expect(buildUpdate("t", { name: "'x'" }, { id: "5" })).toBe(
    "UPDATE t SET name = 'x' WHERE id = 5",
  );
});

test("buildDelete throws without primary key", () => {
  expect(() => buildDelete("t", {})).toThrow("NO_PRIMARY_KEY");
});

test("buildDelete", () => {
  expect(buildDelete("t", { id: "5", k: "'a'" })).toBe("DELETE FROM t WHERE id = 5 AND k = 'a'");
});
