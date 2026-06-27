import type { TAlgebraicType, TPrimitiveName } from "@/domain/schema/algebraic-type";
import type {
  TColumnSchema,
  TDatabaseSchema,
  TReducerParam,
  TReducerSchema,
  TTableSchema,
} from "@/domain/schema/database-schema";
import type {
  TRawModuleDef,
  TRawReducer,
  TRawTable,
} from "@/infrastructure/spacetime/raw-module-def";

type TRawName = { some?: string; none?: unknown[] };
type TRawElement = { name: TRawName; algebraic_type: unknown };
type TRawVariant = { name?: TRawName; algebraic_type: unknown };
type TRawProduct = { Product: { elements: TRawElement[] } };

const PRIMITIVE_NAMES: TPrimitiveName[] = [
  "U8",
  "U16",
  "U32",
  "U64",
  "U128",
  "U256",
  "I8",
  "I16",
  "I32",
  "I64",
  "I128",
  "I256",
  "F32",
  "F64",
  "Bool",
  "String",
];

const SPECIAL_KIND_BY_FIELD: Record<string, TAlgebraicType> = {
  __identity__: { kind: "identity" },
  __connection_id__: { kind: "connectionId" },
  __timestamp_micros_since_unix_epoch__: { kind: "timestamp" },
  __time_duration_micros__: { kind: "timeDuration" },
};

const SPECIAL_KINDS = ["identity", "connectionId", "timestamp", "timeDuration"];

const LIFECYCLE_NAMES = ["init", "identity_connected", "identity_disconnected"];

function detectSpecial(elements: TRawElement[]): TAlgebraicType | null {
  if (elements.length !== 1) return null;
  const fieldName = elements[0].name.some;
  if (!fieldName) return null;
  return SPECIAL_KIND_BY_FIELD[fieldName] ?? null;
}

function mapProduct(raw: { elements: TRawElement[] }, typespace?: unknown[]): TAlgebraicType {
  const special = detectSpecial(raw.elements);
  if (special) return special;
  return {
    kind: "product",
    elements: raw.elements.map((element) => ({
      name: element.name.some ?? null,
      type: mapAlgebraicType(element.algebraic_type, typespace),
    })),
  };
}

function mapSum(raw: { variants: TRawVariant[] }, typespace?: unknown[]): TAlgebraicType {
  const names = raw.variants.map((variant) => variant.name?.some);
  const isOption = raw.variants.length === 2 && names.includes("some") && names.includes("none");
  if (isOption) {
    const someVariant = raw.variants.find((variant) => variant.name?.some === "some");
    return { kind: "option", inner: mapAlgebraicType(someVariant?.algebraic_type, typespace) };
  }
  return {
    kind: "sum",
    variants: raw.variants.map((variant) => ({
      name: variant.name?.some ?? null,
      type: mapAlgebraicType(variant.algebraic_type, typespace),
    })),
  };
}

function mapRef(index: number, typespace?: unknown[]): TAlgebraicType {
  if (!typespace) return { kind: "ref", index };
  const resolved = mapAlgebraicType(typespace[index], typespace);
  if (SPECIAL_KINDS.includes(resolved.kind)) return resolved;
  return { kind: "ref", index };
}

export function mapAlgebraicType(raw: unknown, typespace?: unknown[]): TAlgebraicType {
  const tagged = raw as Record<string, unknown>;
  const tag = Object.keys(tagged)[0];
  const primitive = PRIMITIVE_NAMES.find((name) => name === tag);
  if (primitive) return { kind: "primitive", name: primitive };
  if (tag === "Product")
    return mapProduct(tagged.Product as { elements: TRawElement[] }, typespace);
  if (tag === "Sum") return mapSum(tagged.Sum as { variants: TRawVariant[] }, typespace);
  if (tag === "Array") return { kind: "array", element: mapAlgebraicType(tagged.Array, typespace) };
  if (tag === "Ref") return mapRef(tagged.Ref as number, typespace);
  throw new Error(`Unknown algebraic type tag: ${tag}`);
}

function mapTable(table: TRawTable, types: unknown[]): TTableSchema {
  const product = types[table.product_type_ref] as TRawProduct;
  const columns: TColumnSchema[] = product.Product.elements.map((element, index) => ({
    name: element.name.some ?? "",
    type: mapAlgebraicType(element.algebraic_type, types),
    isPrimaryKey: table.primary_key.includes(index),
  }));
  return {
    name: table.name,
    columns,
    primaryKey: table.primary_key.map((index) => columns[index].name),
    isPublic: "Public" in table.table_access,
    indexes: [],
    rowCount: null,
  };
}

function mapReducer(reducer: TRawReducer, types: unknown[]): TReducerSchema {
  const elements = (reducer.params.elements ?? []) as TRawElement[];
  const params: TReducerParam[] = elements.map((element) => ({
    name: element.name.some ?? "",
    type: mapAlgebraicType(element.algebraic_type, types),
  }));
  return {
    name: reducer.name,
    params,
    isLifecycle: "some" in reducer.lifecycle || LIFECYCLE_NAMES.includes(reducer.name),
  };
}

export function mapRawModuleDef(raw: unknown): TDatabaseSchema {
  const moduleDef = raw as TRawModuleDef;
  const types = moduleDef.typespace.types;
  return {
    tables: moduleDef.tables.map((table) => mapTable(table, types)),
    reducers: moduleDef.reducers.map((reducer) => mapReducer(reducer, types)),
    typespace: types.map((type) => mapAlgebraicType(type, types)),
  };
}
