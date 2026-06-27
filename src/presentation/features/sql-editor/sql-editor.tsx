import { sql } from "@codemirror/lang-sql";
import { Prec } from "@codemirror/state";
import { keymap } from "@codemirror/view";
import CodeMirror from "@uiw/react-codemirror";
import { Loader2, Play, Save } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { TConnection } from "@/domain/connection/connection";
import type { TDatabaseSchema } from "@/domain/schema/database-schema";
import { Button } from "@/presentation/components/ui/button";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/presentation/components/ui/resizable";
import { ScrollArea } from "@/presentation/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { ResultView } from "@/presentation/features/sql-editor/result-view";
import { useSqlRunner } from "@/presentation/features/sql-editor/use-sql-runner";
import { useQueriesStore } from "@/presentation/state/queries-store";
import { useTheme } from "@/presentation/theme/theme-provider";

function firstLine(text: string): string {
  const line = text
    .split("\n")
    .map((value) => value.trim())
    .find((value) => value.length > 0);
  return line ?? "Untitled query";
}

function initialDocument(schema: TDatabaseSchema | null): string {
  const table = schema?.tables[0];
  return table ? `SELECT * FROM ${table.name} LIMIT 50` : "SELECT * FROM table LIMIT 50";
}

export function SqlEditor({
  connection,
  schema,
}: {
  connection: TConnection;
  schema: TDatabaseSchema | null;
}) {
  const { theme } = useTheme();
  const [value, setValue] = useState(() => initialDocument(schema));
  const { results, error, isRunning, run } = useSqlRunner(connection);
  const queries = useQueriesStore((state) => state.queries);
  const addQuery = useQueriesStore((state) => state.add);

  const valueRef = useRef(value);
  valueRef.current = value;
  const runRef = useRef(run);
  runRef.current = run;

  const completionSchema = useMemo(() => {
    if (!schema) return {};
    return schema.tables.reduce<Record<string, string[]>>((accumulator, table) => {
      accumulator[table.name] = table.columns.map((column) => column.name);
      return accumulator;
    }, {});
  }, [schema]);

  const extensions = useMemo(
    () => [
      sql({ schema: completionSchema, upperCaseKeywords: true }),
      Prec.highest(
        keymap.of([
          {
            key: "Mod-Enter",
            preventDefault: true,
            run: () => {
              void runRef.current(valueRef.current);
              return true;
            },
          },
        ]),
      ),
    ],
    [completionSchema],
  );

  function save() {
    const trimmed = value.trim();
    if (trimmed.length === 0) return;
    addQuery({ id: crypto.randomUUID(), name: firstLine(trimmed), sql: trimmed });
    toast.success("Query saved");
  }

  function load(id: string) {
    const found = queries.find((query) => query.id === id);
    if (!found) return;
    setValue(found.sql);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-2">
        <Button
          size="sm"
          className="h-7 gap-1.5 px-2.5"
          onClick={() => run(value)}
          disabled={isRunning}
        >
          {isRunning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5" />
          )}
          Run
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="h-7 gap-1.5 px-2.5"
          onClick={save}
          disabled={value.trim().length === 0}
        >
          <Save className="h-3.5 w-3.5" />
          Save
        </Button>
        <Select value="" onValueChange={load}>
          <SelectTrigger className="h-7 w-[180px] text-xs">
            <SelectValue placeholder="Saved queries" />
          </SelectTrigger>
          <SelectContent>
            {queries.length === 0 ? (
              <div className="px-2 py-1.5 text-2xs text-muted-foreground">No saved queries</div>
            ) : (
              queries.map((query) => (
                <SelectItem key={query.id} value={query.id} className="font-mono text-xs">
                  {query.name}
                </SelectItem>
              ))
            )}
          </SelectContent>
        </Select>
        <div className="ml-auto flex items-center gap-3 pr-1 font-mono text-2xs text-muted-foreground">
          <span>{connection.database}</span>
          <span>⌘↵ to run</span>
        </div>
      </div>

      <ResizablePanelGroup direction="vertical" className="min-h-0 flex-1">
        <ResizablePanel defaultSize={40} minSize={20}>
          <CodeMirror
            value={value}
            onChange={setValue}
            extensions={extensions}
            theme={theme === "dark" ? "dark" : "light"}
            height="100%"
            className="h-full overflow-hidden text-xs"
            basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }}
          />
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={60} minSize={20}>
          <ScrollArea className="h-full">
            {error ? (
              <div className="m-2 whitespace-pre-wrap rounded border border-destructive/40 bg-destructive/10 p-3 font-mono text-xs text-destructive">
                {error}
              </div>
            ) : results && results.length > 0 ? (
              results.map((result, index) => <ResultView key={index} result={result} />)
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center text-xs text-muted-foreground">
                Run a query to see results.
              </div>
            )}
          </ScrollArea>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
