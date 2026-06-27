import type { TQueryResult } from "@/domain/query/query-result";
import { DataGrid } from "@/presentation/features/table-data/data-grid";

function dmlParts(result: TQueryResult): string[] {
  const { inserted, updated, deleted } = result.stats;
  return [
    inserted > 0 ? `${inserted} inserted` : null,
    updated > 0 ? `${updated} updated` : null,
    deleted > 0 ? `${deleted} deleted` : null,
  ].filter((value): value is string => value !== null);
}

export function ResultView({ result }: { result: TQueryResult }) {
  const dml = dmlParts(result);

  return (
    <div className="flex flex-col border-b border-border">
      <div className="flex h-7 shrink-0 items-center gap-3 border-b border-border bg-secondary/40 px-2.5 font-mono text-2xs text-muted-foreground">
        <span>{result.rows.length} rows</span>
        <span>{Number(result.durationMicros)} µs</span>
        {dml.map((part) => (
          <span key={part} className="text-primary">
            {part}
          </span>
        ))}
      </div>
      {result.columns.length > 0 ? (
        <div className="max-h-[28rem] overflow-auto">
          <DataGrid columns={result.columns} rows={result.rows} typespace={[]} />
        </div>
      ) : null}
    </div>
  );
}
