/**
 * What a panel hands to the next one. Opening or closing the Rovo chat changes the page's width, and
 * Jira then mounts the panel again, empty; whatever the Owner was doing must survive that.
 */
export type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const memory = new Map<string, string>();
const memoryStore: Store = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => void memory.set(key, value),
  removeItem: (key) => void memory.delete(key),
};

/** The tab's session storage where the page allows it, else memory that lasts as long as this frame. */
export function sessionStore(): Store {
  try {
    return (globalThis as { sessionStorage?: Store }).sessionStorage ?? memoryStore;
  } catch {
    return memoryStore;
  }
}

/** One remembered value. Storage that refuses is treated as empty: the panel then forgets, as it did before. */
export function remembered<T>(store: Store, key: string) {
  return {
    get(): T | undefined {
      try {
        const text = store.getItem(key);
        return text === null ? undefined : (JSON.parse(text) as T);
      } catch {
        return undefined;
      }
    },
    set(value: T) {
      try {
        store.setItem(key, JSON.stringify(value));
      } catch {
        // Unsaved, the value lasts only as long as this panel.
      }
    },
    clear() {
      try {
        store.removeItem(key);
      } catch {
        // Nothing was saved to remove.
      }
    },
  };
}
