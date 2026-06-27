import { resolveType, type TAlgebraicType } from "@/domain/schema/algebraic-type";
import { cn } from "@/libs/utils/cn";
import { decodeValue } from "@/libs/utils/value-decoder";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/presentation/components/ui/tooltip";

function rawHex(raw: unknown): string {
  if (typeof raw === "string") return raw;
  const value = raw as Record<string, unknown> | null;
  return String(value?.__identity__ ?? value?.__connection_id__ ?? "");
}

function rawMicros(raw: unknown): string {
  if (raw == null) return "";
  const value = raw as Record<string, unknown>;
  return String(
    value.__timestamp_micros_since_unix_epoch__ ?? value.__time_duration_micros__ ?? raw,
  );
}

export function DecodedCell({
  raw,
  type,
  typespace,
}: {
  raw: unknown;
  type: TAlgebraicType;
  typespace: TAlgebraicType[];
}) {
  const decoded = decodeValue(raw, type, typespace);
  const resolved = resolveType(type, typespace);

  if (decoded.kind === "null") return <span className="italic text-muted-foreground/50">NULL</span>;

  if (decoded.kind === "bool") {
    return (
      <span
        className={cn(
          "font-mono text-xs",
          raw ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
        )}
      >
        {decoded.display}
      </span>
    );
  }

  if (decoded.kind === "identity" || decoded.kind === "connectionId") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="rounded bg-muted px-1 font-mono text-xs text-foreground/80">
            {decoded.display}
          </span>
        </TooltipTrigger>
        <TooltipContent className="font-mono text-2xs">{rawHex(raw)}</TooltipContent>
      </Tooltip>
    );
  }

  if (decoded.kind === "timestamp" || decoded.kind === "timeDuration") {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="font-mono text-xs text-sky-700 dark:text-sky-300">
            {decoded.display}
          </span>
        </TooltipTrigger>
        <TooltipContent className="font-mono text-2xs">{rawMicros(raw)} µs</TooltipContent>
      </Tooltip>
    );
  }

  if (decoded.kind === "enum") {
    return (
      <span className="rounded bg-violet-100 px-1.5 py-px text-xs font-medium text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
        {decoded.display}
      </span>
    );
  }

  if (decoded.kind === "array" || decoded.kind === "product") {
    return <span className="font-mono text-xs text-muted-foreground">{decoded.display}</span>;
  }

  const isString = resolved.kind === "primitive" && resolved.name === "String";
  return (
    <span
      className={cn(
        isString ? "text-xs" : "font-mono text-xs tabular-nums text-teal-700 dark:text-teal-300",
      )}
    >
      {decoded.display}
    </span>
  );
}
