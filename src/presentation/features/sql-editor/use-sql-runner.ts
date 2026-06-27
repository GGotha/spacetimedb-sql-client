import { useState } from "react";
import { executeQuery } from "@/application/execute-query.use-case";
import type { TConnection } from "@/domain/connection/connection";
import type { TQueryResult } from "@/domain/query/query-result";
import { container } from "@/presentation/container";
import { useHistoryStore } from "@/presentation/state/history-store";

function firstNonEmptyLine(sql: string): string {
  const line = sql
    .split("\n")
    .map((value) => value.trim())
    .find((value) => value.length > 0);
  return line ?? sql.trim();
}

export function useSqlRunner(connection: TConnection) {
  const [results, setResults] = useState<TQueryResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const addHistory = useHistoryStore((state) => state.add);

  async function run(sql: string) {
    const trimmed = sql.trim();
    if (trimmed.length === 0) return;
    if (isRunning) return;

    setIsRunning(true);
    setError(null);
    const label = firstNonEmptyLine(trimmed);

    try {
      const next = await executeQuery(container.sqlGateway, connection, trimmed);
      setResults(next);
      addHistory({
        id: crypto.randomUUID(),
        kind: "sql",
        label,
        detail: trimmed,
        at: Date.now(),
        ok: true,
      });
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : String(caught);
      setResults(null);
      setError(message);
      addHistory({
        id: crypto.randomUUID(),
        kind: "sql",
        label,
        detail: trimmed,
        at: Date.now(),
        ok: false,
      });
    } finally {
      setIsRunning(false);
    }
  }

  return { results, error, isRunning, run };
}
