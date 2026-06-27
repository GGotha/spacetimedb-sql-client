import type { TConnection } from "@/domain/connection/connection";

type TFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class SpacetimeHttpClient {
  constructor(private readonly fetchFn: TFetch = (input, init) => fetch(input, init)) {}

  private headers(connection: TConnection, extra?: Record<string, string>): Record<string, string> {
    const auth: Record<string, string> = connection.token
      ? { Authorization: `Bearer ${connection.token}` }
      : {};
    return { ...auth, ...extra };
  }

  private url(connection: TConnection, path: string): string {
    const host = connection.host.replace(/\/+$/, "");
    return `${host}/v1/database/${encodeURIComponent(connection.database)}${path}`;
  }

  async getText(connection: TConnection, path: string): Promise<string> {
    const response = await this.fetchFn(this.url(connection, path), {
      headers: this.headers(connection),
    });
    const text = await response.text();
    if (!response.ok) throw new Error(text || `Request failed with status ${response.status}`);
    return text;
  }

  async postText(
    connection: TConnection,
    path: string,
    body: string,
    contentType: string,
  ): Promise<string> {
    const response = await this.fetchFn(this.url(connection, path), {
      method: "POST",
      headers: this.headers(connection, { "Content-Type": contentType }),
      body,
    });
    const text = await response.text();
    if (!response.ok) throw new Error(text || `Request failed with status ${response.status}`);
    return text;
  }
}
