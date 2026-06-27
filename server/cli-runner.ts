import { TOP_LEVEL_COMMANDS } from "@/domain/cli/cli-commands";

type TStreamEvent = { type: "stdout" | "stderr"; data: string } | { type: "exit"; code: number };

const encoder = new TextEncoder();

function formatEvent(event: TStreamEvent): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
}

async function pumpStream(
  source: ReadableStream<Uint8Array>,
  type: "stdout" | "stderr",
  controller: ReadableStreamDefaultController<Uint8Array>,
): Promise<void> {
  const reader = source.getReader();
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    controller.enqueue(formatEvent({ type, data: decoder.decode(value, { stream: true }) }));
  }
}

export function runSpacetime(
  command: string,
  args: string[],
  signal?: AbortSignal,
): ReadableStream<Uint8Array> {
  if (!TOP_LEVEL_COMMANDS.includes(command)) throw new Error("UNKNOWN_COMMAND");
  const child = Bun.spawn(["spacetime", command, ...args], { stdout: "pipe", stderr: "pipe" });
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const onAbort = () => child.kill();
      signal?.addEventListener("abort", onAbort);
      await Promise.all([
        pumpStream(child.stdout, "stdout", controller),
        pumpStream(child.stderr, "stderr", controller),
      ]);
      const code = await child.exited;
      controller.enqueue(formatEvent({ type: "exit", code }));
      controller.close();
      signal?.removeEventListener("abort", onAbort);
    },
    cancel() {
      child.kill();
    },
  });
}
