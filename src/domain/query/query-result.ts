import type { TAlgebraicType } from "@/domain/schema/algebraic-type";

export type TQueryColumn = {
  name: string;
  type: TAlgebraicType;
};

export type TQueryStats = {
  inserted: number;
  updated: number;
  deleted: number;
};

export type TQueryResult = {
  columns: TQueryColumn[];
  rows: unknown[][];
  stats: TQueryStats;
  durationMicros: bigint;
};
