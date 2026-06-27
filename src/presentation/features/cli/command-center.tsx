import { Eraser, Search, Terminal } from "lucide-react";
import { useMemo, useState } from "react";
import type { TCliCommandGroup, TCliCommandSpec } from "@/domain/cli/cli-command-spec";
import { CLI_COMMANDS, getCommandById } from "@/domain/cli/cli-commands";
import type { TConnection } from "@/domain/connection/connection";
import { cn } from "@/libs/utils/cn";
import { Badge } from "@/presentation/components/ui/badge";
import { Button } from "@/presentation/components/ui/button";
import { Input } from "@/presentation/components/ui/input";
import { ScrollArea } from "@/presentation/components/ui/scroll-area";
import { CommandForm } from "@/presentation/features/cli/command-form";
import { CommandOutput } from "@/presentation/features/cli/command-output";
import { commandDisplayName, useCliRunner } from "@/presentation/features/cli/use-cli-runner";

const GROUP_ORDER: TCliCommandGroup[] = ["Data", "Database", "Module", "Auth", "Server", "Version"];

export function CommandCenter(props: { connection: TConnection }) {
  const [activeId, setActiveId] = useState("sql");
  const [search, setSearch] = useState("");
  const runner = useCliRunner();

  const activeSpec = useMemo(() => getCommandById(activeId) ?? CLI_COMMANDS[0], [activeId]);

  const query = search.trim().toLowerCase();
  const matches = (spec: TCliCommandSpec) =>
    !query ||
    commandDisplayName(spec).toLowerCase().includes(query) ||
    spec.summary.toLowerCase().includes(query);

  const groups = GROUP_ORDER.map((group) => ({
    group,
    specs: CLI_COMMANDS.filter((spec) => spec.group === group && matches(spec)),
  })).filter((entry) => entry.specs.length > 0);

  const select = (spec: TCliCommandSpec) => {
    setActiveId(spec.id);
    runner.clear();
  };

  return (
    <div className="flex h-full">
      <div className="flex w-72 shrink-0 flex-col border-r border-border">
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search commands…"
            className="h-7 border-0 bg-transparent px-0 text-xs shadow-none focus-visible:ring-0"
          />
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-3 p-2">
            {groups.map((entry) => (
              <div key={entry.group} className="space-y-0.5">
                <div className="px-2 py-1 text-2xs font-medium uppercase tracking-wide text-muted-foreground">
                  {entry.group}
                </div>
                {entry.specs.map((spec) => (
                  <button
                    type="button"
                    key={spec.id}
                    onClick={() => select(spec)}
                    className={cn(
                      "flex w-full flex-col gap-0.5 rounded-md px-2 py-1.5 text-left transition-colors",
                      spec.id === activeSpec.id ? "bg-accent" : "hover:bg-accent/50",
                    )}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs">{commandDisplayName(spec)}</span>
                      {spec.destructive ? (
                        <Badge
                          variant="destructive"
                          className="h-4 rounded px-1 py-0 text-2xs font-medium"
                        >
                          destructive
                        </Badge>
                      ) : null}
                    </div>
                    <span className="line-clamp-1 text-2xs text-muted-foreground">
                      {spec.summary}
                    </span>
                  </button>
                ))}
              </div>
            ))}
            {groups.length === 0 ? (
              <div className="p-6 text-center text-2xs text-muted-foreground">No commands.</div>
            ) : null}
          </div>
        </ScrollArea>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-2">
          <Terminal className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="font-mono text-xs font-medium">{commandDisplayName(activeSpec)}</span>
          {activeSpec.destructive ? (
            <Badge variant="destructive" className="h-4 rounded px-1 py-0 text-2xs font-medium">
              destructive
            </Badge>
          ) : null}
          <div className="ml-auto flex items-center gap-3 font-mono text-2xs text-muted-foreground">
            <span>{runner.lines.length} lines</span>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs"
              onClick={runner.clear}
              disabled={runner.lines.length === 0}
            >
              <Eraser className="h-3.5 w-3.5" /> Clear
            </Button>
          </div>
        </div>

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="max-h-[45%] shrink-0 overflow-auto border-b border-border">
            <CommandForm
              key={activeSpec.id}
              spec={activeSpec}
              connection={props.connection}
              onRun={(values) => void runner.run(activeSpec, values)}
            />
          </div>
          <div className="min-h-0 flex-1 p-2">
            <CommandOutput lines={runner.lines} isRunning={runner.isRunning} />
          </div>
        </div>
      </div>
    </div>
  );
}
