import '@testing-library/jest-dom/vitest';

// jsdom 에는 ResizeObserver 가 없다.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
};
