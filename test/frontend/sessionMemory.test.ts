import { describe, expect, it } from "vitest";
import { remembered, sessionStore } from "../../src/frontend/sessionMemory";

function store() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

describe("what a panel remembers for the next panel Jira mounts", () => {
  it("hands an answer in progress to the next panel", () => {
    const shared = store();
    remembered<{ kind: string; reason: string }>(shared, "answer:PLAT-1:c1#1").set({ kind: "change", reason: "Cutting offline mode" });

    expect(remembered(shared, "answer:PLAT-1:c1#1").get()).toEqual({ kind: "change", reason: "Cutting offline mode" });
  });

  it("forgets once cleared", () => {
    const shared = store();
    const memory = remembered<string>(shared, "reviewing:PLAT-1");
    memory.set("c1#1");
    memory.clear();

    expect(remembered(shared, "reviewing:PLAT-1").get()).toBeUndefined();
  });

  it("knows nothing it was not told", () => {
    expect(remembered(store(), "reviewing:PLAT-1").get()).toBeUndefined();
  });

  it("ignores what it cannot read", () => {
    const shared = store();
    shared.setItem("reviewing:PLAT-1", "{not json");
    const refusing = { ...store(), getItem: () => { throw new Error("denied"); }, setItem: () => { throw new Error("denied"); } };
    remembered<string>(refusing, "reviewing:PLAT-1").set("c1#1");

    expect(remembered(shared, "reviewing:PLAT-1").get()).toBeUndefined();
    expect(remembered(refusing, "reviewing:PLAT-1").get()).toBeUndefined();
  });

  it("is kept in memory where the page has no session storage", () => {
    remembered<string>(sessionStore(), "reviewing:PLAT-9").set("c2#1");

    expect(remembered(sessionStore(), "reviewing:PLAT-9").get()).toBe("c2#1");
  });
});
