import { expect, test } from "bun:test";
import { formatIdentity, formatTimestampMicros } from "@/libs/utils/value-formatter";

test("formatTimestampMicros converts micros since epoch to ISO string", () => {
  expect(formatTimestampMicros(1700000000000000n)).toBe(new Date(1700000000000).toISOString());
});

test("formatTimestampMicros result starts with the expected date", () => {
  expect(formatTimestampMicros(1700000000000000n).startsWith("2023-11-14")).toBe(true);
});

test("formatIdentity truncates long hex with an ellipsis", () => {
  const hex = `0x${"ab".repeat(32)}`;
  expect(formatIdentity(hex)).toContain("…");
  expect(formatIdentity(hex)).toBe(`${hex.slice(0, 6)}…${hex.slice(-4)}`);
});

test("formatIdentity returns short hex unchanged", () => {
  expect(formatIdentity("0xabcd")).toBe("0xabcd");
});
