import { HttpCliGateway } from "@/infrastructure/cli/cli.gateway";
import { SpacetimeHttpClient } from "@/infrastructure/spacetime/http-client";
import { HttpReducerGateway } from "@/infrastructure/spacetime/http-reducer.gateway";
import { HttpSchemaGateway } from "@/infrastructure/spacetime/http-schema.gateway";
import { HttpSqlGateway } from "@/infrastructure/spacetime/http-sql.gateway";
import { LocalConnectionRepository } from "@/infrastructure/storage/local-connection.repository";

const httpClient = new SpacetimeHttpClient();

export const container = {
  schemaGateway: new HttpSchemaGateway(httpClient),
  sqlGateway: new HttpSqlGateway(httpClient),
  reducerGateway: new HttpReducerGateway(httpClient),
  cliGateway: new HttpCliGateway(),
  connectionRepository: new LocalConnectionRepository(),
};
