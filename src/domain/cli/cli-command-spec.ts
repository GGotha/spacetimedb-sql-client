export type TCliArgKind = "positional" | "flag" | "value" | "enum";

export type TCliCommandGroup = "Data" | "Database" | "Module" | "Auth" | "Server" | "Version";

export type TCliArgSpec = {
  name: string;
  label: string;
  flag?: string;
  kind: TCliArgKind;
  required?: boolean;
  choices?: string[];
  placeholder?: string;
  repeated?: boolean;
  defaultValue?: string;
};

export type TCliCommandSpec = {
  id: string;
  name: string;
  subcommand?: string;
  group: TCliCommandGroup;
  summary: string;
  destructive?: boolean;
  longRunning?: boolean;
  autoYes?: boolean;
  args: TCliArgSpec[];
};
