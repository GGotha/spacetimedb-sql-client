import type { TConnection } from "@/domain/connection/connection";
import type { IReducerGateway } from "@/domain/reducer/reducer-gateway";
import type { SpacetimeHttpClient } from "@/infrastructure/spacetime/http-client";
import { stringifyLossless } from "@/libs/utils/lossless-json";

export class HttpReducerGateway implements IReducerGateway {
  constructor(private readonly client: SpacetimeHttpClient) {}

  async call(connection: TConnection, reducer: string, args: unknown[]): Promise<void> {
    await this.client.postText(
      connection,
      `/call/${encodeURIComponent(reducer)}`,
      stringifyLossless(args),
      "application/json",
    );
  }
}
