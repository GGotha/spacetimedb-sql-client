import { resolveType, type TAlgebraicType } from "@/domain/schema/algebraic-type";
import { stringifyLossless } from "@/libs/utils/lossless-json";
import { formatIdentity, formatTimestampMicros } from "@/libs/utils/value-formatter";

export type TDecodedKind =
  | "scalar"
  | "bool"
  | "identity"
  | "connectionId"
  | "timestamp"
  | "timeDuration"
  | "enum"
  | "option"
  | "array"
  | "product"
  | "null";

export type TDecodedValue = { kind: TDecodedKind; display: string; raw: unknown };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function extractHex(raw: unknown, key: string): string {
  if (typeof raw === "string") return raw;
  if (isRecord(raw) && typeof raw[key] === "string") return raw[key] as string;
  return String(raw);
}

function extractMicros(raw: unknown, key: string): unknown {
  if (isRecord(raw) && raw[key] != null) return raw[key];
  return raw;
}

function toBigInt(value: unknown): bigint {
  try {
    return BigInt(value as string | number | bigint);
  } catch {
    return 0n;
  }
}

function safeTimestamp(micros: unknown): string {
  try {
    return formatTimestampMicros(toBigInt(micros));
  } catch {
    return "Invalid Date";
  }
}

function decodeOption(
  raw: unknown,
  inner: TAlgebraicType,
  typespace: TAlgebraicType[],
): TDecodedValue {
  if (raw === null) return { kind: "null", display: "NULL", raw };
  if (isRecord(raw) && "none" in raw) return { kind: "null", display: "NULL", raw };
  if (isRecord(raw) && "some" in raw) return decodeValue(raw.some, inner, typespace);
  return decodeValue(raw, inner, typespace);
}

function decodeSum(raw: unknown): TDecodedValue {
  if (!isRecord(raw)) return { kind: "enum", display: String(raw), raw };
  const entries = Object.entries(raw);
  if (entries.length === 0) return { kind: "enum", display: "", raw };
  const [tag, payload] = entries[0];
  const hasPayload = !(Array.isArray(payload) && payload.length === 0);
  if (!hasPayload) return { kind: "enum", display: tag, raw };
  return { kind: "enum", display: `${tag}(${stringifyLossless(payload)})`, raw };
}

export function decodeValue(
  raw: unknown,
  type: TAlgebraicType,
  typespace: TAlgebraicType[],
): TDecodedValue {
  const resolved = resolveType(type, typespace);
  if (raw == null) return { kind: "null", display: "NULL", raw };
  if (resolved.kind === "primitive" && resolved.name === "Bool")
    return { kind: "bool", display: raw ? "true" : "false", raw };
  if (resolved.kind === "primitive") return { kind: "scalar", display: String(raw), raw };
  if (resolved.kind === "identity")
    return { kind: "identity", display: formatIdentity(extractHex(raw, "__identity__")), raw };
  if (resolved.kind === "connectionId")
    return {
      kind: "connectionId",
      display: formatIdentity(extractHex(raw, "__connection_id__")),
      raw,
    };
  if (resolved.kind === "timestamp")
    return {
      kind: "timestamp",
      display: safeTimestamp(extractMicros(raw, "__timestamp_micros_since_unix_epoch__")),
      raw,
    };
  if (resolved.kind === "timeDuration")
    return {
      kind: "timeDuration",
      display: `${extractMicros(raw, "__time_duration_micros__")} µs`,
      raw,
    };
  if (resolved.kind === "option") return decodeOption(raw, resolved.inner, typespace);
  if (resolved.kind === "sum") return decodeSum(raw);
  if (resolved.kind === "array")
    return { kind: "array", display: Array.isArray(raw) ? `[${raw.length}]` : "[]", raw };
  return { kind: "product", display: stringifyLossless(raw), raw };
}
