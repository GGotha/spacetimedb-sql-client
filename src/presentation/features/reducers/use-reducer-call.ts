import { useState } from "react";
import { toast } from "sonner";
import { callReducer } from "@/application/call-reducer.use-case";
import type { TConnection } from "@/domain/connection/connection";
import type { TAlgebraicType } from "@/domain/schema/algebraic-type";
import type { TReducerSchema } from "@/domain/schema/database-schema";
import { container } from "@/presentation/container";
import { useHistoryStore } from "@/presentation/state/history-store";

export type TReducerCallResult = { ok: true } | { ok: false; error: string };

export function useReducerCall(connection: TConnection, typespace: TAlgebraicType[]) {
  const [isCalling, setIsCalling] = useState(false);
  const addHistory = useHistoryStore((state) => state.add);

  const call = async (reducer: TReducerSchema, rawArgs: unknown[]): Promise<TReducerCallResult> => {
    setIsCalling(true);
    const detail = JSON.stringify(rawArgs);
    try {
      await callReducer(container.reducerGateway, connection, reducer, rawArgs, typespace);
      toast.success(`Called ${reducer.name}`, { description: detail });
      addHistory({
        id: crypto.randomUUID(),
        kind: "reducer",
        label: reducer.name,
        detail,
        at: Date.now(),
        ok: true,
      });
      return { ok: true };
    } catch (error) {
      const message = error instanceof Error ? error.message : "Reducer call failed";
      toast.error(`Failed to call ${reducer.name}`, { description: message });
      addHistory({
        id: crypto.randomUUID(),
        kind: "reducer",
        label: reducer.name,
        detail,
        at: Date.now(),
        ok: false,
      });
      return { ok: false, error: message };
    } finally {
      setIsCalling(false);
    }
  };

  return { call, isCalling };
}
