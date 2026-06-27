import { Loader2, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import type { TConnection } from "@/domain/connection/connection";
import type { TAlgebraicType } from "@/domain/schema/algebraic-type";
import type { TReducerSchema } from "@/domain/schema/database-schema";
import { cn } from "@/libs/utils/cn";
import { TypeBadge } from "@/presentation/components/data/type-badge";
import { Button } from "@/presentation/components/ui/button";
import { Label } from "@/presentation/components/ui/label";
import { ScrollArea } from "@/presentation/components/ui/scroll-area";
import { ArgInput } from "@/presentation/features/reducers/arg-input";
import {
  type TReducerCallResult,
  useReducerCall,
} from "@/presentation/features/reducers/use-reducer-call";

type TValues = Record<string, string | boolean>;

export function ReducerPanel(props: {
  connection: TConnection;
  reducer: TReducerSchema | null;
  typespace: TAlgebraicType[];
}) {
  const { connection, reducer, typespace } = props;
  const [values, setValues] = useState<TValues>({});
  const [result, setResult] = useState<TReducerCallResult | null>(null);
  const { call, isCalling } = useReducerCall(connection, typespace);

  useEffect(() => {
    setValues({});
    setResult(null);
  }, [reducer?.name]);

  if (!reducer) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
        Select a reducer to call.
      </div>
    );
  }

  const setValue = (name: string, value: string | boolean) =>
    setValues((previous) => ({ ...previous, [name]: value }));

  const run = async () => {
    const rawArgs = reducer.params.map((param) => values[param.name] ?? "");
    setResult(await call(reducer, rawArgs));
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border px-2">
        <span className="font-mono text-xs font-medium">{reducer.name}</span>
        <span className="font-mono text-2xs text-muted-foreground">
          {reducer.params.length} {reducer.params.length === 1 ? "arg" : "args"}
        </span>
        <Button size="sm" className="ml-auto h-7" onClick={run} disabled={isCalling}>
          {isCalling ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
          Call
        </Button>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-4 p-4">
          {reducer.params.map((param) => (
            <div key={param.name} className="grid gap-1.5">
              <div className="flex items-center gap-2">
                <Label className="font-mono text-xs">{param.name}</Label>
                <TypeBadge type={param.type} />
              </div>
              <ArgInput
                param={param}
                value={values[param.name] ?? ""}
                onChange={(value) => setValue(param.name, value)}
                typespace={typespace}
              />
            </div>
          ))}

          {reducer.params.length === 0 ? (
            <div className="text-xs text-muted-foreground">No arguments. Just call it.</div>
          ) : null}

          {result ? (
            <div
              className={cn(
                "rounded border px-3 py-2 font-mono text-xs",
                result.ok
                  ? "border-border bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                  : "border-destructive/40 bg-destructive/10 text-destructive",
              )}
            >
              {result.ok ? `${reducer.name} called successfully.` : result.error}
            </div>
          ) : null}
        </div>
      </ScrollArea>
    </div>
  );
}
