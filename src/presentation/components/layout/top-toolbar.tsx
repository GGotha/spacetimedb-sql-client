import { useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Code2, Database, LogOut, RefreshCw, Terminal } from "lucide-react";
import type { TConnection } from "@/domain/connection/connection";
import { ThemeToggle } from "@/presentation/components/layout/theme-toggle";
import { Button } from "@/presentation/components/ui/button";
import { Separator } from "@/presentation/components/ui/separator";
import { useConnectionStore } from "@/presentation/state/connection-store";
import { useWorkspaceStore } from "@/presentation/state/workspace-store";

export function TopToolbar({ connection }: { connection: TConnection }) {
  const queryClient = useQueryClient();
  const setActive = useConnectionStore((state) => state.setActive);
  const selection = useWorkspaceStore((state) => state.selection);
  const select = useWorkspaceStore((state) => state.select);

  return (
    <header className="flex h-11 shrink-0 items-center gap-1 border-b border-border px-2">
      <div className="flex items-center gap-1.5 px-1">
        <Database className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium">{connection.name}</span>
        <span className="font-mono text-2xs text-muted-foreground">{connection.database}</span>
        {selection.name ? (
          <>
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-mono text-xs">{selection.name}</span>
          </>
        ) : null}
      </div>
      <Separator orientation="vertical" className="mx-1 h-5" />
      <Button
        variant={selection.type === "sql" ? "secondary" : "ghost"}
        size="sm"
        className="h-7"
        onClick={() => select({ type: "sql", name: null })}
      >
        <Code2 className="h-4 w-4" /> SQL
      </Button>
      <Button
        variant={selection.type === "cli" ? "secondary" : "ghost"}
        size="sm"
        className="h-7"
        onClick={() => select({ type: "cli", name: null })}
      >
        <Terminal className="h-4 w-4" /> CLI
      </Button>
      <div className="ml-auto flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          title="Refresh"
          onClick={() => queryClient.invalidateQueries()}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
        <ThemeToggle />
        <Separator orientation="vertical" className="mx-0.5 h-5" />
        <Button variant="ghost" size="sm" className="h-7" onClick={() => setActive(null)}>
          <LogOut className="h-4 w-4" /> Disconnect
        </Button>
      </div>
    </header>
  );
}
