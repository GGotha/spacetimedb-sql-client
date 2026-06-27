import { TOP_LEVEL_COMMANDS } from "@/domain/cli/cli-commands";
import type { TCliServer } from "@/domain/cli/cli-gateway";
import { runSpacetime } from "./cli-runner";

type TServerRow = { server: TCliServer; isDefault: boolean };

type TColumnBounds = { default: number; hostname: number; protocol: number; nickname: number };

const cors: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "*",
  "Access-Control-Allow-Headers": "*",
};

function parseArgs(raw: string | null): string[] | null {
  try {
    const parsed = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return null;
    return parsed.every((item) => typeof item === "string") ? (parsed as string[]) : null;
  } catch {
    return null;
  }
}

function columnBounds(header: string): TColumnBounds {
  return {
    default: header.indexOf("DEFAULT"),
    hostname: header.indexOf("HOSTNAME"),
    protocol: header.indexOf("PROTOCOL"),
    nickname: header.indexOf("NICKNAME"),
  };
}

function toServerRow(line: string, bounds: TColumnBounds): TServerRow | null {
  const host = line.slice(bounds.hostname, bounds.protocol).trim();
  const protocol = line.slice(bounds.protocol, bounds.nickname).trim();
  const nickname = line.slice(bounds.nickname).trim();
  if (!host && !nickname) return null;
  const isDefault = line.slice(bounds.default, bounds.hostname).trim().length > 0;
  return { server: { nickname, host, protocol }, isDefault };
}

function parseServerList(text: string): { servers: TCliServer[]; defaultServer: string | null } {
  const lines = text.split("\n");
  const headerIndex = lines.findIndex(
    (line) => line.includes("HOSTNAME") && line.includes("PROTOCOL") && line.includes("NICKNAME"),
  );
  if (headerIndex === -1) return { servers: [], defaultServer: null };
  const bounds = columnBounds(lines[headerIndex]);
  const rows = lines
    .slice(headerIndex + 1)
    .filter((line) => line.trim().length > 0 && !line.includes("---"))
    .map((line) => toServerRow(line, bounds))
    .filter((row): row is TServerRow => row !== null);
  const defaultRow = rows.find((row) => row.isDefault);
  return {
    servers: rows.map((row) => row.server),
    defaultServer: defaultRow?.server.nickname ?? null,
  };
}

function parseToken(text: string): string | null {
  const match = text.match(/eyJ[A-Za-z0-9_.-]+/);
  return match ? match[0] : null;
}

function parseDatabaseIdentities(text: string): string[] {
  const lines = text.split("\n");
  const headerIndex = lines.findIndex((line) => line.includes("db_identity"));
  if (headerIndex === -1) return [];
  return lines
    .slice(headerIndex + 1)
    .map((line) => line.trim())
    .filter((line) => /^[0-9a-f]{64}$/.test(line));
}

function serverBaseUrl(servers: TCliServer[], defaultServer: string | null): string | null {
  const chosen =
    servers.find((server) => server.nickname === defaultServer) ??
    servers.find((server) => server.protocol === "http") ??
    servers[0];
  if (!chosen?.host) return null;
  return `${chosen.protocol || "http"}://${chosen.host}`;
}

async function resolveDatabaseName(baseUrl: string, identity: string): Promise<string> {
  try {
    const response = await fetch(`${baseUrl}/v1/database/${identity}/names`);
    const body = (await response.json()) as { names?: string[] };
    return body.names?.[0] ?? identity;
  } catch {
    return identity;
  }
}

async function discoverDatabases(
  baseUrl: string | null,
): Promise<{ name: string; identity: string }[]> {
  if (!baseUrl) return [];
  const listOutput = Bun.spawnSync(["spacetime", "list"]).stdout.toString();
  const identities = parseDatabaseIdentities(listOutput);
  const databases = await Promise.all(
    identities.map(async (identity) => ({
      identity,
      name: await resolveDatabaseName(baseUrl, identity),
    })),
  );
  return databases.sort((a, b) => a.name.localeCompare(b.name));
}

function handleRun(request: Request, url: URL): Response {
  const command = url.searchParams.get("command") ?? "";
  if (!TOP_LEVEL_COMMANDS.includes(command))
    return new Response("UNKNOWN_COMMAND", { status: 400, headers: cors });
  const args = parseArgs(url.searchParams.get("args"));
  if (!args) return new Response("INVALID_ARGS", { status: 400, headers: cors });
  return new Response(runSpacetime(command, args, request.signal), {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      ...cors,
    },
  });
}

async function handleAutoDetect(): Promise<Response> {
  const serverList = Bun.spawnSync(["spacetime", "server", "list"]).stdout.toString();
  const loginShow = Bun.spawnSync(["spacetime", "login", "show", "--token"]).stdout.toString();
  const { servers, defaultServer } = parseServerList(serverList);
  const databases = await discoverDatabases(serverBaseUrl(servers, defaultServer));
  return Response.json(
    { servers, token: parseToken(loginShow), defaultServer, databases },
    { headers: cors },
  );
}

async function handleStatic(request: Request, url: URL): Promise<Response> {
  if (request.method !== "GET") return new Response("Not Found", { status: 404, headers: cors });
  const indexFile = Bun.file("dist/index.html");
  if (!(await indexFile.exists())) return new Response("Not Found", { status: 404, headers: cors });
  const assetPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const asset = Bun.file(`dist${assetPath}`);
  if (await asset.exists()) return new Response(asset, { headers: cors });
  return new Response(indexFile, { headers: { "Content-Type": "text/html", ...cors } });
}

function handler(request: Request): Response | Promise<Response> {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  const url = new URL(request.url);
  if (url.pathname === "/cli/run") return handleRun(request, url);
  if (url.pathname === "/cli/auto-detect") return handleAutoDetect();
  return handleStatic(request, url);
}

Bun.serve({ port: 4000, idleTimeout: 0, fetch: handler });
