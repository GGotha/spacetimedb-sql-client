import { expect, test } from "bun:test";
import { deleteRow } from "@/application/delete-row.use-case";
import { executeQuery } from "@/application/execute-query.use-case";
import { insertRow } from "@/application/insert-row.use-case";
import { updateRow } from "@/application/update-row.use-case";
import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";
import type { ISqlGateway } from "@/domain/query/sql-gateway";
import type { TTableSchema } from "@/domain/schema/database-schema";

function createGateway(): ISqlGateway & { sql: string | null } {
  return {
    sql: null,
    execute(_connection: TConnection, sql: string): Promise<TQueryResult[]> {
      this.sql = sql;
      return Promise.resolve([]);
    },
  };
}

const connection: TConnection = {
  id: "c1",
  name: "local",
  host: "http://localhost:3000",
  database: "db",
  token: null,
};

const table: TTableSchema = {
  name: "t",
  columns: [
    { name: "id", type: { kind: "primitive", name: "U64" }, isPrimaryKey: true },
    { name: "name", type: { kind: "primitive", name: "String" }, isPrimaryKey: false },
  ],
  primaryKey: ["id"],
  isPublic: true,
  indexes: [],
  rowCount: null,
};

test("executeQuery forwards the sql to the gateway", async () => {
  const gateway = createGateway();
  await executeQuery(gateway, connection, "SELECT * FROM t");
  expect(gateway.sql).toBe("SELECT * FROM t");
});

test("insertRow formats each value by its column type", async () => {
  const gateway = createGateway();
  await insertRow(gateway, connection, table, { id: 7n, name: "a" });
  expect(gateway.sql).toBe("INSERT INTO t (id, name) VALUES (7, 'a')");
});

test("updateRow sets changed columns and filters by primary key", async () => {
  const gateway = createGateway();
  await updateRow(gateway, connection, table, { name: "O'Brien" }, { id: 5n, name: "x" });
  expect(gateway.sql).toBe("UPDATE t SET name = 'O''Brien' WHERE id = 5");
});

test("deleteRow filters by primary key", async () => {
  const gateway = createGateway();
  await deleteRow(gateway, connection, table, { id: 5n });
  expect(gateway.sql).toBe("DELETE FROM t WHERE id = 5");
});

test("updateRow without a primary key filters across all columns", async () => {
  const gateway = createGateway();
  const noKeyTable: TTableSchema = { ...table, primaryKey: [] };
  await updateRow(gateway, connection, noKeyTable, { name: "b" }, { id: 5n, name: "x" });
  expect(gateway.sql).toBe("UPDATE t SET name = 'b' WHERE id = 5 AND name = 'x'");
});
