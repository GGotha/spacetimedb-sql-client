export type TCliEventType = "stdout" | "stderr" | "exit" | "error";

export type TCliEvent = {
  type: TCliEventType;
  data?: string;
  code?: number;
};

export type TCliServer = {
  nickname: string;
  host: string;
  protocol: string;
};

export type TDatabaseRef = {
  name: string;
  identity: string;
};

export type TAutoDetectResult = {
  servers: TCliServer[];
  token: string | null;
  defaultServer: string | null;
  databases: TDatabaseRef[];
};

export interface ICliGateway {
  run(command: string, args: string[], onEvent: (event: TCliEvent) => void): Promise<void>;
  autoDetect(): Promise<TAutoDetectResult>;
}
