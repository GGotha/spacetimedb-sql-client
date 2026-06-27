import type { TConnection } from "@/domain/connection/connection";

export interface IReducerGateway {
  call(connection: TConnection, reducer: string, args: unknown[]): Promise<void>;
}
