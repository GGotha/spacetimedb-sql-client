import { expect, test } from "bun:test";
import type { TCliEvent } from "@/domain/cli/cli-gateway";
import { HttpCliGateway } from "@/infrastructure/cli/cli.gateway";

const encoder = new TextEncoder();

function streamOf(chunks: string[]): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

function fetchReturning(body: ReadableStream<Uint8Array>): typeof fetch {
  return (async () => new Response(body)) as unknown as typeof fetch;
}

test("run emits stdout then exit and resolves", async () => {
  const body = streamOf([
    'data: {"type":"stdout","data":"hello"}\n\n',
    'data: {"type":"exit","code":0}\n\n',
  ]);
  const gateway = new HttpCliGateway(fetchReturning(body));
  const events: TCliEvent[] = [];
  await gateway.run("sql", ["db", "SELECT 1"], (event) => events.push(event));
  expect(events).toEqual([
    { type: "stdout", data: "hello" },
    { type: "exit", code: 0 },
  ]);
});

test("run tolerates events split across stream reads", async () => {
  const body = streamOf([
    'data: {"type":"std',
    'out","data":"hi"}\n\ndata: {"type":"exit","code":0}\n\n',
  ]);
  const gateway = new HttpCliGateway(fetchReturning(body));
  const events: TCliEvent[] = [];
  await gateway.run("list", [], (event) => events.push(event));
  expect(events).toEqual([
    { type: "stdout", data: "hi" },
    { type: "exit", code: 0 },
  ]);
});
