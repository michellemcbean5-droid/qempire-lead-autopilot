// In-memory AsyncStorage mock for Vitest (aliased in vitest.config.ts).
// The real package ships ESM that Node cannot load outside React Native.
const storage = new Map<string, string>();

const AsyncStorageMock = {
  getItem: (key: string) => Promise.resolve(storage.get(key) ?? null),
  setItem: (key: string, value: string) => {
    storage.set(key, value);
    return Promise.resolve();
  },
  removeItem: (key: string) => {
    storage.delete(key);
    return Promise.resolve();
  },
  clear: () => {
    storage.clear();
    return Promise.resolve();
  },
  getAllKeys: () => Promise.resolve([...storage.keys()]),
  multiGet: (keys: string[]) => Promise.resolve(keys.map((k) => [k, storage.get(k) ?? null] as [string, string | null])),
  multiSet: (pairs: [string, string][]) => {
    pairs.forEach(([k, v]) => storage.set(k, v));
    return Promise.resolve();
  },
  multiRemove: (keys: string[]) => {
    keys.forEach((k) => storage.delete(k));
    return Promise.resolve();
  },
};

export default AsyncStorageMock;
