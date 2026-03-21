// Minimal chrome.storage.local mock
const store = {};

export function resetStore() {
  for (const k of Object.keys(store)) delete store[k];
}

export function seedStore(data) {
  Object.assign(store, data);
}

globalThis.chrome = {
  storage: {
    local: {
      get: vi.fn((keys) => {
        if (keys === null) return Promise.resolve({ ...store });
        if (typeof keys === 'string') return Promise.resolve({ [keys]: store[keys] });
        const result = {};
        for (const k of Array.isArray(keys) ? keys : Object.keys(keys)) {
          result[k] = store[k];
        }
        return Promise.resolve(result);
      }),
      set: vi.fn((items) => {
        Object.assign(store, items);
        return Promise.resolve();
      }),
      clear: vi.fn(() => {
        for (const k of Object.keys(store)) delete store[k];
        return Promise.resolve();
      }),
    },
  },
  runtime: {
    sendMessage: vi.fn(() => Promise.resolve({})),
    onMessage: { addListener: vi.fn() },
  },
  alarms: {
    create: vi.fn(),
    clear: vi.fn(() => Promise.resolve()),
    onAlarm: { addListener: vi.fn() },
  },
  action: {
    setBadgeText: vi.fn(() => Promise.resolve()),
    setBadgeBackgroundColor: vi.fn(() => Promise.resolve()),
  },
  notifications: {
    create: vi.fn(),
  },
  tabs: {
    create: vi.fn(),
  },
};
