import { expect, test } from "bun:test";
import type { TAlgebraicType } from "@/domain/schema/algebraic-type";
import { decodeValue } from "@/libs/utils/value-decoder";

test("decodeValue keeps full digits for big integers", () => {
  const decoded = decodeValue(18446744073709551615n, { kind: "primitive", name: "U64" }, []);
  expect(decoded.kind).toBe("scalar");
  expect(decoded.display).toBe("18446744073709551615");
});

test("decodeValue formats Bool false", () => {
  const decoded = decodeValue(false, { kind: "primitive", name: "Bool" }, []);
  expect(decoded.kind).toBe("bool");
  expect(decoded.display).toBe("false");
});

test("decodeValue formats Bool true", () => {
  expect(decodeValue(true, { kind: "primitive", name: "Bool" }, []).display).toBe("true");
});

test("decodeValue returns NULL for null raw", () => {
  const decoded = decodeValue(null, { kind: "primitive", name: "String" }, []);
  expect(decoded.kind).toBe("null");
  expect(decoded.display).toBe("NULL");
});

test("decodeValue formats timestamp objects", () => {
  const decoded = decodeValue(
    { __timestamp_micros_since_unix_epoch__: 1700000000000000 },
    { kind: "timestamp" },
    [],
  );
  expect(decoded.kind).toBe("timestamp");
  expect(decoded.display.startsWith("2023-11-14")).toBe(true);
});

test("decodeValue formats raw timestamp micros", () => {
  const decoded = decodeValue(1700000000000000n, { kind: "timestamp" }, []);
  expect(decoded.display.startsWith("2023-11-14")).toBe(true);
});

test("decodeValue truncates identity objects", () => {
  const decoded = decodeValue({ __identity__: `0x${"ab".repeat(32)}` }, { kind: "identity" }, []);
  expect(decoded.kind).toBe("identity");
  expect(decoded.display).toContain("…");
});

test("decodeValue truncates identity strings", () => {
  const decoded = decodeValue(`0x${"cd".repeat(32)}`, { kind: "identity" }, []);
  expect(decoded.display).toContain("…");
});

test("decodeValue truncates connection id objects", () => {
  const decoded = decodeValue(
    { __connection_id__: `0x${"ef".repeat(16)}` },
    { kind: "connectionId" },
    [],
  );
  expect(decoded.kind).toBe("connectionId");
  expect(decoded.display).toContain("…");
});

test("decodeValue formats time duration with micro symbol", () => {
  const decoded = decodeValue({ __time_duration_micros__: 5000 }, { kind: "timeDuration" }, []);
  expect(decoded.kind).toBe("timeDuration");
  expect(decoded.display).toBe("5000 µs");
});

test("decodeValue treats option none as null", () => {
  const decoded = decodeValue(
    { none: [] },
    { kind: "option", inner: { kind: "primitive", name: "U32" } },
    [],
  );
  expect(decoded.kind).toBe("null");
});

test("decodeValue unwraps option some using the inner type", () => {
  const decoded = decodeValue(
    { some: 7 },
    { kind: "option", inner: { kind: "primitive", name: "U32" } },
    [],
  );
  expect(decoded.kind).toBe("scalar");
  expect(decoded.display).toBe("7");
});

test("decodeValue decodes a bare option value as inner", () => {
  const decoded = decodeValue(7, { kind: "option", inner: { kind: "primitive", name: "U32" } }, []);
  expect(decoded.kind).toBe("scalar");
  expect(decoded.display).toBe("7");
});

test("decodeValue shows the tag for a unit enum variant", () => {
  const decoded = decodeValue(
    { Active: [] },
    { kind: "sum", variants: [{ name: "Active", type: { kind: "product", elements: [] } }] },
    [],
  );
  expect(decoded.kind).toBe("enum");
  expect(decoded.display).toBe("Active");
});

test("decodeValue appends payload json for non-unit enum variant", () => {
  const decoded = decodeValue(
    { Score: 10 },
    { kind: "sum", variants: [{ name: "Score", type: { kind: "primitive", name: "U32" } }] },
    [],
  );
  expect(decoded.kind).toBe("enum");
  expect(decoded.display).toBe("Score(10)");
});

test("decodeValue summarizes arrays by length", () => {
  const decoded = decodeValue(
    [1, 2, 3],
    { kind: "array", element: { kind: "primitive", name: "U32" } },
    [],
  );
  expect(decoded.kind).toBe("array");
  expect(decoded.display).toBe("[3]");
});

test("decodeValue summarizes non-array array values", () => {
  const decoded = decodeValue(
    "oops",
    { kind: "array", element: { kind: "primitive", name: "U32" } },
    [],
  );
  expect(decoded.display).toBe("[]");
});

test("decodeValue stringifies products", () => {
  const decoded = decodeValue({ x: 1, y: 2 }, { kind: "product", elements: [] }, []);
  expect(decoded.kind).toBe("product");
  expect(decoded.display).toBe('{"x":1,"y":2}');
});

test("decodeValue resolves ref types via the typespace", () => {
  const typespace: TAlgebraicType[] = [{ kind: "primitive", name: "Bool" }];
  const decoded = decodeValue(true, { kind: "ref", index: 0 }, typespace);
  expect(decoded.kind).toBe("bool");
  expect(decoded.display).toBe("true");
});
