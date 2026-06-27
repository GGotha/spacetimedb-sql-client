import type { TConnection } from "@/domain/connection/connection";
import type { IReducerGateway } from "@/domain/reducer/reducer-gateway";
import {
  isBigIntPrimitive,
  isFloatPrimitive,
  resolveType,
  type TAlgebraicType,
} from "@/domain/schema/algebraic-type";
import type { TReducerSchema } from "@/domain/schema/database-schema";

export function coerceReducerArg(
  value: unknown,
  type: TAlgebraicType,
  typespace: TAlgebraicType[],
): unknown {
  const resolved = resolveType(type, typespace);
  if (resolved.kind === "primitive" && resolved.name === "Bool")
    return value === true || value === "true";
  if (resolved.kind === "primitive" && isBigIntPrimitive(resolved.name))
    return BigInt(value as any);
  if (resolved.kind === "primitive" && isFloatPrimitive(resolved.name)) return Number(value);
  if (resolved.kind === "primitive" && resolved.name === "String") return String(value);
  if (resolved.kind === "primitive") return Number(value);
  if (resolved.kind === "identity" || resolved.kind === "connectionId") return String(value);
  return typeof value === "string" ? JSON.parse(value) : value;
}

export function callReducer(
  reducerGateway: IReducerGateway,
  connection: TConnection,
  reducer: TReducerSchema,
  rawArgs: unknown[],
  typespace: TAlgebraicType[],
): Promise<void> {
  const coerced = rawArgs.map((value, index) =>
    coerceReducerArg(value, reducer.params[index].type, typespace),
  );
  return reducerGateway.call(connection, reducer.name, coerced);
}
