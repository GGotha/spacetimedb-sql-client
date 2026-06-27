import type { TAlgebraicType } from "@/domain/schema/algebraic-type";

export type TColumnSchema = {
  name: string;
  type: TAlgebraicType;
  isPrimaryKey: boolean;
};

export type TTableSchema = {
  name: string;
  columns: TColumnSchema[];
  primaryKey: string[];
  isPublic: boolean;
  indexes: string[][];
  rowCount: number | null;
};

export type TReducerParam = {
  name: string;
  type: TAlgebraicType;
};

export type TReducerSchema = {
  name: string;
  params: TReducerParam[];
  isLifecycle: boolean;
};

export type TDatabaseSchema = {
  tables: TTableSchema[];
  reducers: TReducerSchema[];
  typespace: TAlgebraicType[];
};

export type TDatabaseInfo = {
  identity: string;
  owner: string;
  hostType: string;
};
