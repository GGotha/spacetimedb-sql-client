import { useQuery } from "@tanstack/react-query";
import { loadSchema } from "@/application/load-schema.use-case";
import type { TConnection } from "@/domain/connection/connection";
import { container } from "@/presentation/container";

export function useSchema(connection: TConnection) {
  return useQuery({
    queryKey: ["schema", connection.id, connection.host, connection.database],
    queryFn: () => loadSchema(container.schemaGateway, connection),
  });
}
