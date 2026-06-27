export type TRawTypespace = {
  types: unknown[];
};

export type TRawTable = {
  name: string;
  product_type_ref: number;
  primary_key: number[];
  table_access: Record<string, unknown>;
  indexes: unknown[];
};

export type TRawReducer = {
  name: string;
  params: Record<string, unknown>;
  lifecycle: Record<string, unknown>;
};

export type TRawModuleDef = {
  typespace: TRawTypespace;
  tables: TRawTable[];
  reducers: TRawReducer[];
};
