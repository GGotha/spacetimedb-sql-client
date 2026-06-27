export type TPrimitiveName =
  | "U8"
  | "U16"
  | "U32"
  | "U64"
  | "U128"
  | "U256"
  | "I8"
  | "I16"
  | "I32"
  | "I64"
  | "I128"
  | "I256"
  | "F32"
  | "F64"
  | "Bool"
  | "String";

export type TAlgebraicType =
  | { kind: "primitive"; name: TPrimitiveName }
  | { kind: "product"; elements: { name: string | null; type: TAlgebraicType }[] }
  | { kind: "sum"; variants: { name: string | null; type: TAlgebraicType }[] }
  | { kind: "array"; element: TAlgebraicType }
  | { kind: "option"; inner: TAlgebraicType }
  | { kind: "identity" }
  | { kind: "connectionId" }
  | { kind: "timestamp" }
  | { kind: "timeDuration" }
  | { kind: "ref"; index: number };

export function resolveType(type: TAlgebraicType, typespace: TAlgebraicType[]): TAlgebraicType {
  if (type.kind === "ref") return resolveType(typespace[type.index], typespace);
  return type;
}

const SIGNED = new Set<TPrimitiveName>(["I8", "I16", "I32", "I64", "I128", "I256"]);
const BIG = new Set<TPrimitiveName>(["U64", "U128", "U256", "I64", "I128", "I256"]);
const FLOAT = new Set<TPrimitiveName>(["F32", "F64"]);

export function isBigIntPrimitive(name: TPrimitiveName): boolean {
  return BIG.has(name);
}

export function isFloatPrimitive(name: TPrimitiveName): boolean {
  return FLOAT.has(name);
}

export function isSignedPrimitive(name: TPrimitiveName): boolean {
  return SIGNED.has(name);
}

export function describeType(type: TAlgebraicType): string {
  if (type.kind === "primitive") return type.name;
  if (type.kind === "identity") return "Identity";
  if (type.kind === "connectionId") return "ConnectionId";
  if (type.kind === "timestamp") return "Timestamp";
  if (type.kind === "timeDuration") return "TimeDuration";
  if (type.kind === "option") return `Option<${describeType(type.inner)}>`;
  if (type.kind === "array") return `Array<${describeType(type.element)}>`;
  if (type.kind === "sum") return "Enum";
  if (type.kind === "product") return "Struct";
  return `Ref(${type.index})`;
}
