import { describe, expect, it } from "vitest";
import { ROVO_WATCH_MS, rovoWatch } from "../../src/frontend/rovoWatch";
import { sessionStore } from "../../src/frontend/sessionMemory";

function store() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

const opened = 1_000_000;

describe("watching for the draft Rovo saves", () => {
  it("carries on in a panel Jira mounts again while the chat is open", () => {
    const shared = store();
    rovoWatch(shared, "PLAT-1").start(opened);

    expect(rovoWatch(shared, "PLAT-1").since(opened + 60_000)).toBe(opened);
  });

  it("ends five minutes after the chat opened", () => {
    const shared = store();
    rovoWatch(shared, "PLAT-1").start(opened);

    expect(rovoWatch(shared, "PLAT-1").since(opened + ROVO_WATCH_MS)).toBe(opened);
    expect(rovoWatch(shared, "PLAT-1").since(opened + ROVO_WATCH_MS + 1)).toBeUndefined();
  });

  it("belongs to one epic", () => {
    const shared = store();
    rovoWatch(shared, "PLAT-1").start(opened);

    expect(rovoWatch(shared, "PLAT-2").since(opened + 1)).toBeUndefined();
  });

  it("ends when the chat did not open", () => {
    const shared = store();
    const watch = rovoWatch(shared, "PLAT-1");
    watch.start(opened);
    watch.stop();

    expect(rovoWatch(shared, "PLAT-1").since(opened + 1)).toBeUndefined();
  });

  it("is kept in memory where the page has no session storage", () => {
    rovoWatch(sessionStore(), "PLAT-9").start(opened);

    expect(rovoWatch(sessionStore(), "PLAT-9").since(opened + 1)).toBe(opened);
  });

  it("is not watching when storage refuses to be read", () => {
    const refusing = { ...store(), getItem: () => { throw new Error("denied"); } };

    expect(rovoWatch(refusing, "PLAT-1").since(opened)).toBeUndefined();
  });
});
