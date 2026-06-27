import { expect, test } from "bun:test";
import { parseLossless, stringifyLossless } from "@/libs/utils/lossless-json";

test("parseLossless keeps an unsafe integer as a bigint", () => {
  const result = parseLossless('{"id":18446744073709551615}') as { id: bigint };
  expect(result.id).toBe(18446744073709551615n);
});

test("parseLossless keeps a safe integer as a number", () => {
  const result = parseLossless('{"n":42}') as { n: number };
  expect(result.n).toBe(42);
  expect(typeof result.n).toBe("number");
});

test("parseLossless keeps a float as a number", () => {
  const result = parseLossless('{"f":1.5}') as { f: number };
  expect(result.f).toBe(1.5);
});

test("stringifyLossless serializes a bigint without precision loss", () => {
  expect(stringifyLossless({ id: 18446744073709551615n })).toBe('{"id":18446744073709551615}');
});
