import { useCallback, useState } from "react";
import { buildCliInvocation, runCliCommand } from "@/application/run-cli-command.use-case";
import type { TCliCommandSpec } from "@/domain/cli/cli-command-spec";
import type { TCliEvent, TCliEventType } from "@/domain/cli/cli-gateway";
import { container } from "@/presentation/container";
import { useHistoryStore } from "@/presentation/state/history-store";

export type TCliValues = Record<string, string | boolean>;

export type TCliOutputLine = { text: string; stream: TCliEventType };

export function commandDisplayName(spec: TCliCommandSpec): string {
  return spec.name + (spec.subcommand ? " " + spec.subcommand : "");
}

export function useCliRunner() {
  const [lines, setLines] = useState<TCliOutputLine[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const addHistory = useHistoryStore((state) => state.add);

  const clear = useCallback(() => setLines([]), []);

  const run = useCallback(
    (spec: TCliCommandSpec, values: TCliValues) => {
      setLines([]);
      setIsRunning(true);

      const append = (text: string, stream: TCliEventType) =>
        setLines((previous) => [...previous, { text, stream }]);

      const finish = (ok: boolean) => {
        setIsRunning(false);
        addHistory({
          id: crypto.randomUUID(),
          kind: "cli",
          label: commandDisplayName(spec),
          detail: JSON.stringify(buildCliInvocation(spec, values)),
          at: Date.now(),
          ok,
        });
      };

      const onEvent = (event: TCliEvent) => {
        if (event.type === "stdout" || event.type === "stderr") {
          append(event.data ?? "", event.type);
          return;
        }
        if (event.type === "exit") {
          append(`exited with code ${event.code ?? 0}`, "exit");
          finish(event.code === 0);
          return;
        }
        append(event.data ?? "", "error");
        finish(false);
      };

      return runCliCommand(container.cliGateway, spec, values, onEvent).catch((error: unknown) => {
        append(error instanceof Error ? error.message : String(error), "error");
        finish(false);
      });
    },
    [addHistory],
  );

  return { lines, isRunning, run, clear };
}
