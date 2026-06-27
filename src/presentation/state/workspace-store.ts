import { create } from "zustand";

export type TSidebarTab = "items" | "queries" | "history";
export type TSelectionType = "table" | "reducer" | "sql" | "cli";
export type TTableView = "data" | "structure";

export type TSelection = {
  type: TSelectionType;
  name: string | null;
};

type TWorkspaceState = {
  sidebarTab: TSidebarTab;
  selection: TSelection;
  tableView: TTableView;
  setSidebarTab: (tab: TSidebarTab) => void;
  select: (selection: TSelection) => void;
  setTableView: (view: TTableView) => void;
};

export const useWorkspaceStore = create<TWorkspaceState>((set) => ({
  sidebarTab: "items",
  selection: { type: "sql", name: null },
  tableView: "data",
  setSidebarTab: (sidebarTab) => set({ sidebarTab }),
  select: (selection) => set({ selection }),
  setTableView: (tableView) => set({ tableView }),
}));
