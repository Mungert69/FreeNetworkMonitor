import '@testing-library/jest-dom/vitest';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { cleanup } from '@testing-library/react';
import { server } from './src/test-utils/msw/server';

vi.mock('@mui/x-data-grid/esm/index.css', () => ({}), { virtual: true });

beforeAll(() => {
  server.listen({ onUnhandledRequest: 'error' });
});

afterEach(() => {
  server.resetHandlers();
  vi.clearAllMocks();
  cleanup();
});

afterAll(() => {
  server.close();
});

if (!window.serverLabel) {
  window.serverLabel = { serverLabel: 'dev' };
}

// Node 26 exposes a global localStorage placeholder that shadows jsdom's
// implementation, and jsdom may not provide storage for an opaque origin.
// Use a small in-memory implementation for both window and global access.
const createStorage = () => {
  const store = new Map();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key) {
      const value = store.get(String(key));
      return value === undefined ? null : value;
    },
    key(index) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key) {
      store.delete(String(key));
    },
    setItem(key, value) {
      store.set(String(key), String(value));
    },
  };
};

const localStorageMock = createStorage();
const sessionStorageMock = createStorage();
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  configurable: true,
});
Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
  configurable: true,
});
Object.defineProperty(globalThis, 'localStorage', {
  value: localStorageMock,
  configurable: true,
});
Object.defineProperty(globalThis, 'sessionStorage', {
  value: sessionStorageMock,
  configurable: true,
});

if (!window.matchMedia) {
  window.matchMedia = () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => {},
  });
}

if (!window.ResizeObserver) {
  window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (!window.gtag) {
  window.gtag = vi.fn();
}

// Match the shared appearance bootstrap that index.html loads before React.
await import('./public/appearance.js');
