import { remembered, type Store } from "./sessionMemory";

/** How long the panel watches for a draft Rovo saves, after opening the chat. */
export const ROVO_WATCH_MS = 5 * 60_000;

/**
 * When the panel opened the Rovo chat for an epic. The panel Jira mounts once the chat is open reads
 * this to keep watching for the draft the agent saves.
 */
export function rovoWatch(store: Store, epicKey: string) {
  const opened = remembered<number>(store, `exit-clause:rovo-watch:${epicKey}`);
  return {
    start: (now: number) => opened.set(now),
    stop: () => opened.clear(),
    /** When the chat opened, while the watch still runs. */
    since(now: number): number | undefined {
      const from = opened.get();
      return typeof from === "number" && now - from <= ROVO_WATCH_MS ? from : undefined;
    },
  };
}
