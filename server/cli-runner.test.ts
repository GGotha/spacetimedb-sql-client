import { expect, test } from "bun:test";
import { runSpacetime } from "./cli-runner";

test("runSpacetime throws on commands outside the allow list", () => {
  expect(() => runSpacetime("rm", ["-rf"])).toThrow("UNKNOWN_COMMAND");
});
