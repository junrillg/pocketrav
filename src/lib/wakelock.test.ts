import { afterEach, describe, expect, it, vi } from 'vitest';
import { keepAwake } from './wakelock';

afterEach(() => vi.unstubAllGlobals());

function stubDocument() {
  const listeners = new Set<() => void>();
  const doc = {
    visibilityState: 'visible',
    addEventListener: (_: string, fn: () => void) => listeners.add(fn),
    removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
  };
  vi.stubGlobal('document', doc);
  return { doc, listeners };
}

describe('keepAwake', () => {
  it('is a safe no-op when wakeLock is unsupported', async () => {
    vi.stubGlobal('navigator', {});
    const release = await keepAwake();
    expect(() => { release(); release(); }).not.toThrow();
  });

  it('swallows a rejected request', async () => {
    stubDocument();
    vi.stubGlobal('navigator', { wakeLock: { request: vi.fn().mockRejectedValue(new Error('not visible')) } });
    const release = await keepAwake();
    expect(() => release()).not.toThrow();
  });

  it('requests once and release frees the sentinel once, even if called twice', async () => {
    stubDocument();
    const sentinel = { release: vi.fn().mockResolvedValue(undefined) };
    const request = vi.fn().mockResolvedValue(sentinel);
    vi.stubGlobal('navigator', { wakeLock: { request } });
    const release = await keepAwake();
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith('screen');
    release();
    release();
    expect(sentinel.release).toHaveBeenCalledTimes(1);
  });

  it('re-requests when the page becomes visible again, and stops after release', async () => {
    const { listeners } = stubDocument();
    const sentinel = { release: vi.fn().mockResolvedValue(undefined) };
    const request = vi.fn().mockResolvedValue(sentinel);
    vi.stubGlobal('navigator', { wakeLock: { request } });
    const release = await keepAwake();
    listeners.forEach((fn) => fn());
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(2);
    release();
    expect(listeners.size).toBe(0);
  });
});
