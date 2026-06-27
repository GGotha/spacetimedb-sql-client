import { create } from "zustand";
import { persist } from "zustand/middleware";

export type TSavedQuery = {
  id: string;
  name: string;
  sql: string;
};

type TQueriesState = {
  queries: TSavedQuery[];
  add: (query: TSavedQuery) => void;
  remove: (id: string) => void;
};

export const useQueriesStore = create<TQueriesState>()(
  persist(
    (set) => ({
      queries: [],
      add: (query) => set((state) => ({ queries: [...state.queries, query] })),
      remove: (id) =>
        set((state) => ({ queries: state.queries.filter((query) => query.id !== id) })),
    }),
    { name: "spacetime-sql-client.queries" },
  ),
);
