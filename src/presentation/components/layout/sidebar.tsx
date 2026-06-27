import { Loader2, Lock, Search, Table2, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { listReducers, listTables } from "@/application/list-tables.use-case";
import type { TConnection } from "@/domain/connection/connection";
import type { TDatabaseSchema } from "@/domain/schema/database-schema";
import { cn } from "@/libs/utils/cn";
import { Input } from "@/presentation/components/ui/input";
import { ScrollArea } from "@/presentation/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/presentation/components/ui/tabs";
import { useSchema } from "@/presentation/features/schema/use-schema";
import { useHistoryStore } from "@/presentation/state/history-store";
import { useWorkspaceStore } from "@/presentation/state/workspace-store";

export function Sidebar({ connection }: { connection: TConnection }) {
  const sidebarTab = useWorkspaceStore((state) => state.sidebarTab);
  const setSidebarTab = useWorkspaceStore((state) => state.setSidebarTab);

  return (
    <div className="flex h-full flex-col">
      <Tabs
        value={sidebarTab}
        onValueChange={(value) => setSidebarTab(value as never)}
        className="flex h-full flex-col"
      >
        <TabsList className="m-2 grid grid-cols-3">
          <TabsTrigger value="items" className="text-xs">
            Items
          </TabsTrigger>
          <TabsTrigger value="queries" className="text-xs">
            Queries
          </TabsTrigger>
          <TabsTrigger value="history" className="text-xs">
            History
          </TabsTrigger>
        </TabsList>
        <TabsContent value="items" className="mt-0 flex-1 overflow-hidden">
          <ItemsPanel connection={connection} />
        </TabsContent>
        <TabsContent value="queries" className="mt-0 flex-1 overflow-hidden">
          <EmptyHint text="Saved queries appear here. Save one from the SQL editor." />
        </TabsContent>
        <TabsContent value="history" className="mt-0 flex-1 overflow-hidden">
          <HistoryPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ItemsPanel({ connection }: { connection: TConnection }) {
  const { data: schema, isLoading, error } = useSchema(connection);
  const [search, setSearch] = useState("");

  if (isLoading) return <CenterLoader />;
  if (error) return <EmptyHint text={(error as Error).message} />;
  if (!schema) return null;

  return <ItemsList schema={schema} search={search} setSearch={setSearch} />;
}

function ItemsList({
  schema,
  search,
  setSearch,
}: {
  schema: TDatabaseSchema;
  search: string;
  setSearch: (value: string) => void;
}) {
  const selection = useWorkspaceStore((state) => state.selection);
  const select = useWorkspaceStore((state) => state.select);

  const query = search.trim().toLowerCase();
  const tables = useMemo(
    () => listTables(schema).filter((table) => table.name.toLowerCase().includes(query)),
    [schema, query],
  );
  const reducers = useMemo(
    () => listReducers(schema).filter((reducer) => reducer.name.toLowerCase().includes(query)),
    [schema, query],
  );

  return (
    <div className="flex h-full flex-col">
      <div className="relative px-2">
        <Search className="absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search items"
          className="h-7 pl-7 text-xs"
        />
      </div>
      <ScrollArea className="mt-2 flex-1">
        <div className="px-2 pb-4">
          <SectionLabel>Tables · {tables.length}</SectionLabel>
          {tables.map((table) => (
            <Row
              key={table.name}
              active={selection.type === "table" && selection.name === table.name}
              onClick={() => select({ type: "table", name: table.name })}
            >
              <Table2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{table.name}</span>
              {!table.isPublic ? (
                <Lock className="ml-auto h-3 w-3 shrink-0 text-muted-foreground/60" />
              ) : null}
            </Row>
          ))}

          <SectionLabel className="mt-3">Reducers · {reducers.length}</SectionLabel>
          {reducers.map((reducer) => (
            <Row
              key={reducer.name}
              active={selection.type === "reducer" && selection.name === reducer.name}
              onClick={() => select({ type: "reducer", name: reducer.name })}
            >
              <Zap className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="truncate">{reducer.name}</span>
            </Row>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}

function HistoryPanel() {
  const entries = useHistoryStore((state) => state.entries);
  if (entries.length === 0)
    return <EmptyHint text="Executed SQL, reducer calls, and CLI runs appear here." />;
  return (
    <ScrollArea className="h-full">
      <div className="px-2 py-1">
        {entries.map((entry) => (
          <div key={entry.id} className="border-b border-border/60 py-1.5">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  entry.ok ? "bg-emerald-500" : "bg-destructive",
                )}
              />
              <span className="text-2xs uppercase tracking-wide text-muted-foreground">
                {entry.kind}
              </span>
              <span className="truncate text-xs">{entry.label}</span>
            </div>
            <p className="truncate pl-3 font-mono text-2xs text-muted-foreground">{entry.detail}</p>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

function Row({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-xs transition-colors",
        active ? "bg-primary/10 text-primary" : "hover:bg-sidebar-accent",
      )}
    >
      {children}
    </button>
  );
}

function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "px-2 py-1 text-2xs font-semibold uppercase tracking-wider text-muted-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}

function CenterLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
    </div>
  );
}

function EmptyHint({ text }: { text: string }) {
  return <div className="p-4 text-xs text-muted-foreground">{text}</div>;
}
