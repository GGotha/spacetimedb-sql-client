import { expect, test } from "bun:test";
import { buildCliInvocation } from "@/application/run-cli-command.use-case";
import type { TCliCommandSpec } from "@/domain/cli/cli-command-spec";

test("buildCliInvocation builds a sql invocation with positionals and autoYes", () => {
  const spec: TCliCommandSpec = {
    id: "sql",
    name: "sql",
    group: "Data",
    summary: "",
    autoYes: true,
    args: [
      { name: "database", kind: "positional", required: true, label: "db" },
      { name: "query", kind: "positional", required: true, label: "q" },
      { name: "server", flag: "-s", kind: "value", label: "s" },
      { name: "anonymous", flag: "--anonymous", kind: "flag", label: "a" },
    ],
  };

  expect(buildCliInvocation(spec, { database: "db", query: "SELECT 1" })).toEqual({
    command: "sql",
    args: ["db", "SELECT 1", "--yes"],
  });
});

test("buildCliInvocation honors a flag defaultValue of true", () => {
  const spec: TCliCommandSpec = {
    id: "describe",
    name: "describe",
    group: "Database",
    summary: "",
    autoYes: true,
    args: [
      { name: "database", kind: "positional", required: true, label: "db" },
      { name: "json", flag: "--json", kind: "flag", defaultValue: "true", label: "json" },
    ],
  };

  expect(buildCliInvocation(spec, { database: "db" })).toEqual({
    command: "describe",
    args: ["db", "--json", "--yes"],
  });
});

test("buildCliInvocation emits the subcommand token", () => {
  const spec: TCliCommandSpec = {
    id: "server-list",
    name: "server",
    subcommand: "list",
    group: "Server",
    summary: "",
    args: [],
  };

  expect(buildCliInvocation(spec, {})).toEqual({ command: "server", args: ["list"] });
});
