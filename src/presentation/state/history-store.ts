import { create } from "zustand";

export type THistoryKind = "sql" | "reducer" | "cli";

export type THistoryEntry = {
  id: string;
  kind: THistoryKind;
  label: string;
  detail: string;
  at: number;
  ok: boolean;
};

type THistoryState = {
  entries: THistoryEntry[];
  add: (entry: THistoryEntry) => void;
  clear: () => void;
};

export const useHistoryStore = create<THistoryState>((set) => ({
  entries: [],
  add: (entry) => set((state) => ({ entries: [entry, ...state.entries].slice(0, 200) })),
  clear: () => set({ entries: [] }),
}));
