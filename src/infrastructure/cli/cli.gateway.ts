import type { ICliGateway, TAutoDetectResult, TCliEvent } from "@/domain/cli/cli-gateway";

const EVENT_SEPARATOR = "\n\n";
const DATA_PREFIX = "data:";

type TFetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export class HttpCliGateway implements ICliGateway {
  constructor(private readonly fetchFn: TFetch = (input, init) => fetch(input, init)) {}

  async run(command: string, args: string[], onEvent: (event: TCliEvent) => void): Promise<void> {
    const response = await this.fetchFn(this.buildRunUrl(command, args));
    const reader = response.body?.getReader();
    if (!reader) return;
    const decoder = new TextDecoder();
    let buffer = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) return;
      buffer += decoder.decode(value, { stream: true });
      const blocks = buffer.split(EVENT_SEPARATOR);
      buffer = blocks.pop() ?? "";
      const events = blocks
        .map((block) => this.toEvent(block))
        .filter((event): event is TCliEvent => event !== null);
      events.forEach(onEvent);
      if (events.some((event) => event.type === "exit" || event.type === "error")) return;
    }
  }

  async autoDetect(): Promise<TAutoDetectResult> {
    const response = await this.fetchFn("/cli/auto-detect");
    return (await response.json()) as TAutoDetectResult;
  }

  private buildRunUrl(command: string, args: string[]): string {
    return `/cli/run?command=${encodeURIComponent(command)}&args=${encodeURIComponent(JSON.stringify(args))}`;
  }

  private toEvent(block: string): TCliEvent | null {
    const json = block
      .split("\n")
      .filter((line) => line.startsWith(DATA_PREFIX))
      .map((line) => line.slice(DATA_PREFIX.length).trim())
      .join("");
    if (!json) return null;
    return JSON.parse(json) as TCliEvent;
  }
}
