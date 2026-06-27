import { isInteger, isSafeNumber, parse, stringify } from "lossless-json";

function parseNumber(value: string): number | bigint {
  if (isInteger(value) && !isSafeNumber(value)) return BigInt(value);
  return Number(value);
}

export function parseLossless(text: string): unknown {
  return parse(text, undefined, parseNumber);
}

export function stringifyLossless(value: unknown): string {
  return stringify(value) ?? "";
}
