import type { TAlgebraicType } from "@/domain/schema/algebraic-type";
import type { TColumnSchema, TTableSchema } from "@/domain/schema/database-schema";
import type { TSqlLiteral } from "@/libs/utils/sql-builder";
import { formatSqlLiteral } from "@/libs/utils/sql-builder";

const STRING_TYPE: TAlgebraicType = { kind: "primitive", name: "String" };

function columnType(columns: TColumnSchema[], name: string): TAlgebraicType {
  const column = columns.find((candidate) => candidate.name === name);
  if (!column) return STRING_TYPE;
  return column.type;
}

export function formatRow(
  table: TTableSchema,
  record: Record<string, TSqlLiteral>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(record).map(([name, value]) => [
      name,
      formatSqlLiteral(value, columnType(table.columns, name)),
    ]),
  );
}

export function formatWhere(
  table: TTableSchema,
  originalRow: Record<string, TSqlLiteral>,
): Record<string, string> {
  const whereColumns =
    table.primaryKey.length > 0 ? table.primaryKey : table.columns.map((column) => column.name);
  return formatRow(
    table,
    Object.fromEntries(whereColumns.map((name) => [name, originalRow[name]])),
  );
}
