import type { TCliArgSpec, TCliCommandSpec } from "@/domain/cli/cli-command-spec";
import type { ICliGateway, TCliEvent } from "@/domain/cli/cli-gateway";

type TCliValues = Record<string, string | boolean | string[]>;

function argTokens(arg: TCliArgSpec, values: TCliValues): string[] {
  if (arg.kind === "positional") {
    const value = values[arg.name];
    if (arg.repeated && Array.isArray(value)) return value.filter((item) => item !== "");
    if (typeof value === "string" && value !== "") return [value];
    return [];
  }
  if (arg.kind === "value" || arg.kind === "enum") {
    const value = (values[arg.name] as string) ?? arg.defaultValue;
    if (arg.flag && typeof value === "string" && value !== "") return [arg.flag, value];
    return [];
  }
  const on =
    values[arg.name] === true || (values[arg.name] === undefined && arg.defaultValue === "true");
  if (arg.flag && on && values[arg.name] !== false) return [arg.flag];
  return [];
}

export function buildCliInvocation(
  spec: TCliCommandSpec,
  values: TCliValues,
): { command: string; args: string[] } {
  const subcommand = spec.subcommand ? [spec.subcommand] : [];
  const optionTokens = spec.args.flatMap((arg) => argTokens(arg, values));
  const autoYes = spec.autoYes ? ["--yes"] : [];
  return { command: spec.name, args: [...subcommand, ...optionTokens, ...autoYes] };
}

export function runCliCommand(
  cliGateway: ICliGateway,
  spec: TCliCommandSpec,
  values: TCliValues,
  onEvent: (event: TCliEvent) => void,
): Promise<void> {
  const { command, args } = buildCliInvocation(spec, values);
  return cliGateway.run(command, args, onEvent);
}
