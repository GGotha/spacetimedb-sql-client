import { useCallback, useEffect, useRef } from "react";
import type { TConnection } from "@/domain/connection/connection";
import { container } from "@/presentation/container";
import { useConnectionStore } from "@/presentation/state/connection-store";

export function useConnections() {
  const connections = useConnectionStore((state) => state.connections);
  const activeId = useConnectionStore((state) => state.activeId);
  const setConnections = useConnectionStore((state) => state.setConnections);
  const upsert = useConnectionStore((state) => state.upsert);
  const removeFromStore = useConnectionStore((state) => state.remove);
  const setActive = useConnectionStore((state) => state.setActive);
  const loaded = useRef(false);

  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    setConnections(container.connectionRepository.list());
  }, [setConnections]);

  const save = useCallback(
    (connection: TConnection) => {
      container.connectionRepository.save(connection);
      upsert(connection);
    },
    [upsert],
  );

  const removeConnection = useCallback(
    (id: string) => {
      container.connectionRepository.remove(id);
      removeFromStore(id);
    },
    [removeFromStore],
  );

  return { connections, activeId, save, removeConnection, setActive };
}
