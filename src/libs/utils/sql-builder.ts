import type { TAlgebraicType } from "@/domain/schema/algebraic-type";

export type TSqlLiteral = string | number | bigint | boolean | null;

function isQuotedType(type: TAlgebraicType): boolean {
  if (type.kind === "identity") return true;
  if (type.kind === "connectionId") return true;
  return type.kind === "primitive" && type.name === "String";
}

export function formatSqlLiteral(value: TSqlLiteral, type: TAlgebraicType): string {
  if (value === null) return "NULL";
  if (typeof value === "boolean") return value ? "true" : "false";
  if (typeof value === "bigint") return value.toString();
  if (typeof value === "number") return String(value);
  if (isQuotedType(type)) return "'" + value.replace(/'/g, "''") + "'";
  return value;
}

export function buildSelect(table: string, opts?: { limit?: number; where?: string }): string {
  const where = opts?.where ? " WHERE " + opts.where : "";
  const base = "SELECT * FROM " + table + where;
  if (opts?.limit != null) return base + " LIMIT " + opts.limit;
  return base;
}

export function combineConditions(conditions: string[]): string {
  return conditions.filter((condition) => condition.length > 0).join(" AND ");
}

export function buildCount(table: string): string {
  return "SELECT COUNT(*) AS count FROM " + table;
}

export function buildInsert(table: string, values: Record<string, string>): string {
  const cols = Object.keys(values).join(", ");
  const vals = Object.values(values).join(", ");
  return "INSERT INTO " + table + " (" + cols + ") VALUES (" + vals + ")";
}

function toAssignments(record: Record<string, string>): string[] {
  return Object.entries(record).map(([key, value]) => key + " = " + value);
}

export function buildUpdate(
  table: string,
  set: Record<string, string>,
  where: Record<string, string>,
): string {
  if (Object.keys(where).length === 0) throw new Error("NO_PRIMARY_KEY");
  const setClause = toAssignments(set).join(", ");
  const whereClause = toAssignments(where).join(" AND ");
  return "UPDATE " + table + " SET " + setClause + " WHERE " + whereClause;
}

export function buildDelete(table: string, where: Record<string, string>): string {
  if (Object.keys(where).length === 0) throw new Error("NO_PRIMARY_KEY");
  const whereClause = toAssignments(where).join(" AND ");
  return "DELETE FROM " + table + " WHERE " + whereClause;
}
