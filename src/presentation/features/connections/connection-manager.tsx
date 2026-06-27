import { ArrowRight, Database, Loader2, Plus, RefreshCw, Server, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { testConnection } from "@/application/test-connection.use-case";
import type { TAutoDetectResult, TCliServer } from "@/domain/cli/cli-gateway";
import type { TConnection } from "@/domain/connection/connection";
import { cn } from "@/libs/utils/cn";
import { Logo, Wordmark } from "@/presentation/components/brand/logo";
import { ThemeToggle } from "@/presentation/components/layout/theme-toggle";
import { Button } from "@/presentation/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/presentation/components/ui/dialog";
import { Input } from "@/presentation/components/ui/input";
import { Label } from "@/presentation/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/presentation/components/ui/select";
import { container } from "@/presentation/container";
import { useConnections } from "@/presentation/features/connections/use-connections";

type TDraft = { name: string; host: string; database: string; token: string };

const EMPTY_DRAFT: TDraft = { name: "", host: "http://127.0.0.1:3000", database: "", token: "" };

function toConnection(draft: TDraft): TConnection {
  return {
    id: crypto.randomUUID(),
    name: draft.name.trim() || draft.database.trim() || "Connection",
    host: draft.host.trim(),
    database: draft.database.trim(),
    token: draft.token.trim() ? draft.token.trim() : null,
  };
}

function pickServer(detected: TAutoDetectResult): TCliServer | null {
  return (
    detected.servers.find((server) => server.nickname === detected.defaultServer) ??
    detected.servers.find((server) => server.protocol === "http") ??
    detected.servers[0] ??
    null
  );
}

function shortHash(value: string): string {
  if (value.length <= 14) return value;
  return `${value.slice(0, 6)}…${value.slice(-4)}`;
}

export function ConnectionManager() {
  const { connections, save, removeConnection, setActive } = useConnections();
  const [detected, setDetected] = useState<TAutoDetectResult | null>(null);
  const [scanning, setScanning] = useState(true);
  const [scanError, setScanError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<TDraft>(EMPTY_DRAFT);
  const [testing, setTesting] = useState(false);
  const [manualDatabase, setManualDatabase] = useState(true);
  const scanned = useRef(false);

  const set = (patch: Partial<TDraft>) => setDraft((prev) => ({ ...prev, ...patch }));

  const scan = useCallback(async () => {
    setScanning(true);
    setScanError(null);
    try {
      setDetected(await container.cliGateway.autoDetect());
    } catch (error) {
      setScanError(error instanceof Error ? error.message : "Unable to reach the CLI server");
    } finally {
      setScanning(false);
    }
  }, []);

  useEffect(() => {
    if (scanned.current) return;
    scanned.current = true;
    scan();
  }, [scan]);

  const localServer = detected ? pickServer(detected) : null;
  const localHost = localServer ? `${localServer.protocol}://${localServer.host}` : null;
  const databases = detected?.databases ?? [];
  const discovered = new Set(localHost ? databases.map((item) => item.name) : []);
  const savedConnections = connections.filter(
    (connection) => !(connection.host === localHost && discovered.has(connection.database)),
  );

  const launch = (databaseName: string) => {
    if (!localHost) return;
    const existing = connections.find(
      (connection) => connection.host === localHost && connection.database === databaseName,
    );
    const connection = existing ?? {
      id: crypto.randomUUID(),
      name: databaseName,
      host: localHost,
      database: databaseName,
      token: detected?.token ?? null,
    };
    if (!existing) save(connection);
    setActive(connection.id);
  };

  const openNew = () => {
    setDraft({
      name: "",
      host: localHost ?? "http://127.0.0.1:3000",
      database: "",
      token: detected?.token ?? "",
    });
    setManualDatabase(databases.length === 0);
    setOpen(true);
  };

  const runTest = async () => {
    setTesting(true);
    const result = await testConnection(container.schemaGateway, toConnection(draft));
    setTesting(false);
    if (result.ok) toast.success("Connection works", { description: result.identity });
    else toast.error("Connection failed", { description: result.error });
  };

  const submit = () => {
    const connection = toConnection(draft);
    save(connection);
    setOpen(false);
    setActive(connection.id);
  };

  const canSubmit = draft.host.trim().length > 0 && draft.database.trim().length > 0;

  return (
    <div className="relative min-h-full overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle,hsl(var(--border))_1px,transparent_1px)] [background-size:22px_22px] opacity-50 [mask-image:radial-gradient(ellipse_60%_55%_at_50%_0%,black,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[-180px] h-[460px] w-[860px] -translate-x-1/2 rounded-full bg-primary/15 blur-[120px]"
      />

      <div className="relative flex min-h-full flex-col">
        <header className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Logo className="h-6 w-6 text-foreground" />
            <Wordmark className="text-[15px]" />
          </div>
          <ThemeToggle />
        </header>

        <main className="flex flex-1 flex-col overflow-y-auto px-6">
          <div className="m-auto w-full max-w-xl py-12">
            <p className="font-mono text-2xs font-medium uppercase tracking-[0.2em] text-primary">
              SpacetimeDB · SQL client
            </p>
            <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.05] tracking-tight">
              Connect at the <span className="text-primary">speed of light</span>.
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              Browse tables, run SQL, call reducers, and edit rows on any SpacetimeDB database.
            </p>

            <section className="mt-9">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                  <Server className="h-3.5 w-3.5" />
                  {localHost ? (
                    <span className="font-mono">
                      Local · <span className="text-foreground">{localServer?.host}</span>
                    </span>
                  ) : (
                    <span>Local server</span>
                  )}
                  {localHost ? (
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                    </span>
                  ) : null}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-2xs"
                  onClick={scan}
                  disabled={scanning}
                >
                  <RefreshCw className={cn("h-3.5 w-3.5", scanning && "animate-spin")} /> Rescan
                </Button>
              </div>

              <div className="flex flex-col gap-1.5">
                {scanning ? (
                  <SkeletonRows />
                ) : scanError ? (
                  <Notice tone="error">
                    Couldn&apos;t reach the CLI server. Run{" "}
                    <span className="font-mono">bun dev</span> and rescan.
                  </Notice>
                ) : !localHost ? (
                  <Notice tone="muted">
                    No local server found. Start one with{" "}
                    <span className="font-mono">spacetime start</span>.
                  </Notice>
                ) : databases.length === 0 ? (
                  <Notice tone="muted">
                    No databases published yet. Add one manually or run{" "}
                    <span className="font-mono">spacetime publish</span>.
                  </Notice>
                ) : (
                  databases.map((item) => (
                    <button
                      type="button"
                      key={item.identity}
                      onClick={() => launch(item.name)}
                      className="group flex items-center gap-3 rounded-xl border border-border bg-card/70 px-4 py-3 text-left backdrop-blur-sm transition-all hover:border-primary/60 hover:bg-accent"
                    >
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Database className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-sm font-medium">
                          {item.name}
                        </span>
                        <span className="block truncate font-mono text-2xs text-muted-foreground">
                          {shortHash(item.identity)}
                        </span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:text-primary" />
                    </button>
                  ))
                )}
              </div>
            </section>

            {savedConnections.length > 0 ? (
              <section className="mt-8">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Saved connections</p>
                <div className="flex flex-col gap-1.5">
                  {savedConnections.map((connection) => (
                    <div
                      key={connection.id}
                      className="group flex items-center gap-3 rounded-xl border border-border bg-card/50 px-4 py-2.5 transition-colors hover:border-primary/50 hover:bg-accent"
                    >
                      <button
                        type="button"
                        onClick={() => setActive(connection.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <Database className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium">
                            {connection.name}
                          </span>
                          <span className="block truncate font-mono text-2xs text-muted-foreground">
                            {connection.host} · {connection.database}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeConnection(connection.id)}
                        title="Remove"
                        className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            <div className="mt-8">
              <Button variant="outline" size="sm" onClick={openNew}>
                <Plus className="h-4 w-4" /> New connection
              </Button>
            </div>
          </div>
        </main>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New connection</DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 py-2">
            <Field label="Name">
              <Input
                value={draft.name}
                onChange={(e) => set({ name: e.target.value })}
                placeholder="My database"
              />
            </Field>
            <Field label="Host">
              <Input
                value={draft.host}
                onChange={(e) => set({ host: e.target.value })}
                placeholder="http://127.0.0.1:3000"
                className="font-mono"
              />
            </Field>
            <Field label="Database">
              {databases.length > 0 && !manualDatabase ? (
                <div className="grid gap-1">
                  <Select
                    value={draft.database}
                    onValueChange={(value) => set({ database: value })}
                  >
                    <SelectTrigger className="font-mono">
                      <SelectValue placeholder="Select a database" />
                    </SelectTrigger>
                    <SelectContent>
                      {databases.map((item) => (
                        <SelectItem
                          key={item.identity}
                          value={item.name}
                          className="font-mono text-xs"
                        >
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <button
                    type="button"
                    onClick={() => setManualDatabase(true)}
                    className="justify-self-start text-2xs text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
                  >
                    Enter manually
                  </button>
                </div>
              ) : (
                <Input
                  value={draft.database}
                  onChange={(e) => set({ database: e.target.value })}
                  placeholder="name or identity"
                  className="font-mono"
                />
              )}
            </Field>
            <Field label="Token (optional)">
              <Input
                value={draft.token}
                onChange={(e) => set({ token: e.target.value })}
                placeholder="Bearer token for private tables"
                className="font-mono"
              />
            </Field>
          </div>
          <DialogFooter className="gap-2 sm:justify-between">
            <Button variant="ghost" size="sm" onClick={runTest} disabled={testing || !canSubmit}>
              {testing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Test
            </Button>
            <Button size="sm" onClick={submit} disabled={!canSubmit}>
              Connect
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function SkeletonRows() {
  return (
    <>
      {[0, 1].map((index) => (
        <div
          key={index}
          className="flex items-center gap-3 rounded-xl border border-border bg-card/40 px-4 py-3"
        >
          <span className="h-9 w-9 animate-pulse rounded-lg bg-muted" />
          <span className="flex-1 space-y-1.5">
            <span className="block h-3 w-32 animate-pulse rounded bg-muted" />
            <span className="block h-2.5 w-20 animate-pulse rounded bg-muted" />
          </span>
        </div>
      ))}
    </>
  );
}

function Notice({ tone, children }: { tone: "error" | "muted"; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-xl border border-dashed px-4 py-6 text-center text-xs",
        tone === "error"
          ? "border-destructive/40 text-destructive"
          : "border-border text-muted-foreground",
      )}
    >
      {children}
    </div>
  );
}
