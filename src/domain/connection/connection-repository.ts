import type { TConnection } from "@/domain/connection/connection";

export interface IConnectionRepository {
  list(): TConnection[];
  save(connection: TConnection): void;
  remove(id: string): void;
}
