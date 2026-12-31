import { act, render } from '@testing-library/react';
import { useWakeLock } from './useWakeLock';

function Probe({ active }: { active: boolean }) {
  useWakeLock(active);
  return null;
}

function fakeSentinel() {
  const listeners = new Set<() => void>();
  const s = {
    released: false,
    release: vi.fn(() => {
      s.released = true;
      listeners.forEach((l) => l());
      return Promise.resolve();
    }),
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l),
    /** The browser drops the lock, for example when the page is hidden. */
    drop() {
      s.released = true;
    },
  };
  return s;
}

function setVisibility(state: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  });
  document.dispatchEvent(new Event('visibilitychange'));
}

const flush = () => act(async () => {});

afterEach(() => {
  Reflect.deleteProperty(navigator, 'wakeLock');
  setVisibility('visible');
});

describe('useWakeLock', () => {
  it('requests the screen lock while active and releases it on unmount', async () => {
    const sentinel = fakeSentinel();
    const request = vi.fn(() => Promise.resolve(sentinel));
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request },
    });
    const { unmount } = render(<Probe active />);
    await flush();
    expect(request).toHaveBeenCalledWith('screen');
    unmount();
    expect(sentinel.release).toHaveBeenCalledTimes(1);
  });

  it('asks for nothing while inactive and releases when it turns inactive', async () => {
    const sentinel = fakeSentinel();
    const request = vi.fn(() => Promise.resolve(sentinel));
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request },
    });
    const { rerender } = render(<Probe active={false} />);
    await flush();
    expect(request).not.toHaveBeenCalled();
    rerender(<Probe active />);
    await flush();
    expect(request).toHaveBeenCalledTimes(1);
    rerender(<Probe active={false} />);
    expect(sentinel.release).toHaveBeenCalledTimes(1);
  });

  it('asks again when the page is visible again and the lock was dropped', async () => {
    const first = fakeSentinel();
    const second = fakeSentinel();
    const request = vi
      .fn()
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce(second);
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request },
    });
    render(<Probe active />);
    await flush();
    // Still held: coming back does not ask again.
    act(() => setVisibility('visible'));
    await flush();
    expect(request).toHaveBeenCalledTimes(1);
    first.drop();
    act(() => setVisibility('hidden'));
    await flush();
    expect(request).toHaveBeenCalledTimes(1);
    act(() => setVisibility('visible'));
    await flush();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('does nothing and does not throw when the browser has no wake lock', async () => {
    expect('wakeLock' in navigator).toBe(false);
    const { unmount } = render(<Probe active />);
    await flush();
    unmount();
  });

  it('swallows a refused request and a failing release', async () => {
    const request = vi.fn(() => Promise.reject(new Error('NotAllowedError')));
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request },
    });
    const { unmount } = render(<Probe active />);
    await flush();
    act(() => setVisibility('visible'));
    await flush();
    expect(() => unmount()).not.toThrow();

    const sentinel = fakeSentinel();
    sentinel.release.mockImplementation(() => Promise.reject(new Error('x')));
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: () => Promise.resolve(sentinel) },
    });
    const b = render(<Probe active />);
    await flush();
    expect(() => b.unmount()).not.toThrow();
    await flush();
  });

  it('releases a lock that arrives after the screen was left', async () => {
    const sentinel = fakeSentinel();
    let resolve: (s: typeof sentinel) => void = () => {};
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: {
        request: () => new Promise<typeof sentinel>((r) => (resolve = r)),
      },
    });
    const { unmount } = render(<Probe active />);
    unmount();
    resolve(sentinel);
    await flush();
    expect(sentinel.release).toHaveBeenCalledTimes(1);
  });
});
