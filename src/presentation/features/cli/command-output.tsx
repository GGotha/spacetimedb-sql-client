import { useEffect, useRef } from "react";
import type { TCliEventType } from "@/domain/cli/cli-gateway";
import { cn } from "@/libs/utils/cn";
import type { TCliOutputLine } from "@/presentation/features/cli/use-cli-runner";

const STREAM_CLASS: Record<TCliEventType, string> = {
  stdout: "text-zinc-100",
  stderr: "text-red-400",
  error: "text-red-400",
  exit: "text-emerald-400",
};

export function CommandOutput({
  lines,
  isRunning,
}: {
  lines: TCliOutputLine[];
  isRunning: boolean;
}) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [lines, isRunning]);

  return (
    <div className="h-full overflow-auto rounded-md bg-zinc-950 p-3 font-mono text-xs text-zinc-100">
      {lines.length === 0 && !isRunning ? (
        <span className="text-zinc-500">Output will appear here.</span>
      ) : null}
      {lines.map((line, index) => (
        <pre
          key={index}
          className={cn(
            "whitespace-pre-wrap break-words leading-relaxed",
            STREAM_CLASS[line.stream],
          )}
        >
          {line.text}
        </pre>
      ))}
      {isRunning ? (
        <div className="flex items-center gap-1.5 pt-1 text-zinc-400">
          <span className="inline-block h-3 w-1.5 animate-pulse bg-zinc-400" />
          <span className="text-2xs">running…</span>
        </div>
      ) : null}
      <div ref={bottomRef} />
    </div>
  );
}
