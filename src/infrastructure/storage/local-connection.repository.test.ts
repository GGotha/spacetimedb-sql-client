import { expect, test } from "bun:test";
import type { TConnection } from "@/domain/connection/connection";
import { LocalConnectionRepository } from "@/infrastructure/storage/local-connection.repository";

class FakeStorage implements Storage {
  private readonly map = new Map<string, string>();

  get length(): number {
    return this.map.size;
  }

  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }

  removeItem(key: string): void {
    this.map.delete(key);
  }

  clear(): void {
    this.map.clear();
  }

  key(index: number): string | null {
    return [...this.map.keys()][index] ?? null;
  }
}

function makeConnection(overrides: Partial<TConnection> = {}): TConnection {
  return {
    id: "connection-1",
    name: "Local",
    host: "http://localhost:3000",
    database: "quickstart",
    token: null,
    ...overrides,
  };
}

test("list returns an empty array when storage is empty", () => {
  const repository = new LocalConnectionRepository(new FakeStorage());
  expect(repository.list()).toEqual([]);
});

test("save then list returns the saved connection", () => {
  const repository = new LocalConnectionRepository(new FakeStorage());
  const connection = makeConnection();
  repository.save(connection);
  expect(repository.list()).toEqual([connection]);
});

test("save with the same id updates the existing connection", () => {
  const repository = new LocalConnectionRepository(new FakeStorage());
  repository.save(makeConnection());
  repository.save(makeConnection({ name: "Updated", token: "jwt" }));
  const connections = repository.list();
  expect(connections).toHaveLength(1);
  expect(connections[0]).toEqual(makeConnection({ name: "Updated", token: "jwt" }));
});

test("save with a new id appends the connection", () => {
  const repository = new LocalConnectionRepository(new FakeStorage());
  repository.save(makeConnection());
  repository.save(makeConnection({ id: "connection-2", name: "Second" }));
  expect(repository.list().map((item) => item.id)).toEqual(["connection-1", "connection-2"]);
});

test("remove deletes the connection by id", () => {
  const repository = new LocalConnectionRepository(new FakeStorage());
  repository.save(makeConnection());
  repository.save(makeConnection({ id: "connection-2", name: "Second" }));
  repository.remove("connection-1");
  expect(repository.list().map((item) => item.id)).toEqual(["connection-2"]);
});

test("list returns an empty array when stored value is invalid json", () => {
  const storage = new FakeStorage();
  storage.setItem("spacetime-sql-client.connections", "not-json");
  const repository = new LocalConnectionRepository(storage);
  expect(repository.list()).toEqual([]);
});
