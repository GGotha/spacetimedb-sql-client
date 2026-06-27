import { create } from "zustand";
import type { TConnection } from "@/domain/connection/connection";

type TConnectionState = {
  connections: TConnection[];
  activeId: string | null;
  setConnections: (connections: TConnection[]) => void;
  setActive: (id: string | null) => void;
  upsert: (connection: TConnection) => void;
  remove: (id: string) => void;
};

export const useConnectionStore = create<TConnectionState>((set) => ({
  connections: [],
  activeId: null,
  setConnections: (connections) => set({ connections }),
  setActive: (activeId) => set({ activeId }),
  upsert: (connection) =>
    set((state) => ({
      connections: state.connections.some((item) => item.id === connection.id)
        ? state.connections.map((item) => (item.id === connection.id ? connection : item))
        : [...state.connections, connection],
    })),
  remove: (id) =>
    set((state) => ({
      connections: state.connections.filter((item) => item.id !== id),
      activeId: state.activeId === id ? null : state.activeId,
    })),
}));

export function useActiveConnection(): TConnection | null {
  return useConnectionStore(
    (state) => state.connections.find((item) => item.id === state.activeId) ?? null,
  );
}
