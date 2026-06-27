import type { TConnection } from "@/domain/connection/connection";
import type { IConnectionRepository } from "@/domain/connection/connection-repository";

const STORAGE_KEY = "spacetime-sql-client.connections";

export class LocalConnectionRepository implements IConnectionRepository {
  constructor(private readonly storage: Storage = localStorage) {}

  list(): TConnection[] {
    const raw = this.storage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch {
      return [];
    }
  }

  save(connection: TConnection): void {
    const connections = this.list();
    const exists = connections.some((item) => item.id === connection.id);
    const next = exists
      ? connections.map((item) => (item.id === connection.id ? connection : item))
      : [...connections, connection];
    this.write(next);
  }

  remove(id: string): void {
    const next = this.list().filter((item) => item.id !== id);
    this.write(next);
  }

  private write(connections: TConnection[]): void {
    this.storage.setItem(STORAGE_KEY, JSON.stringify(connections));
  }
}
