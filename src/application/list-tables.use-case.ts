import type {
  TDatabaseSchema,
  TReducerSchema,
  TTableSchema,
} from "@/domain/schema/database-schema";

export function listTables(schema: TDatabaseSchema): TTableSchema[] {
  return [...schema.tables].sort((left, right) => left.name.localeCompare(right.name));
}

export function listReducers(schema: TDatabaseSchema): TReducerSchema[] {
  return schema.reducers
    .filter((reducer) => !reducer.isLifecycle)
    .sort((left, right) => left.name.localeCompare(right.name));
}
