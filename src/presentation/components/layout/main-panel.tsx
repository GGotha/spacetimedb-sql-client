import { Database } from "lucide-react";
import type { TConnection } from "@/domain/connection/connection";
import { CommandCenter } from "@/presentation/features/cli/command-center";
import { ReducerPanel } from "@/presentation/features/reducers/reducer-panel";
import { useSchema } from "@/presentation/features/schema/use-schema";
import { SqlEditor } from "@/presentation/features/sql-editor/sql-editor";
import { DataPanel } from "@/presentation/features/table-data/data-panel";
import { useWorkspaceStore } from "@/presentation/state/workspace-store";

export function MainPanel({ connection }: { connection: TConnection }) {
  const selection = useWorkspaceStore((state) => state.selection);
  const { data: schema } = useSchema(connection);

  if (selection.type === "sql")
    return <SqlEditor connection={connection} schema={schema ?? null} />;
  if (selection.type === "cli") return <CommandCenter connection={connection} />;

  if (selection.type === "reducer" && selection.name) {
    const reducer = schema?.reducers.find((item) => item.name === selection.name) ?? null;
    return (
      <ReducerPanel connection={connection} reducer={reducer} typespace={schema?.typespace ?? []} />
    );
  }

  if (selection.type === "table" && selection.name) {
    const table = schema?.tables.find((item) => item.name === selection.name) ?? null;
    return (
      <DataPanel
        connection={connection}
        tableName={selection.name}
        table={table}
        typespace={schema?.typespace ?? []}
      />
    );
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
      <Database className="h-8 w-8 opacity-30" />
      <p className="text-sm">Select a table or reducer, or open the SQL editor.</p>
    </div>
  );
}
