import { act, renderHook } from '@testing-library/react';
import { useReducedMotion } from './useReducedMotion';

function mockMatchMedia(matches: boolean) {
  let listener: (() => void) | undefined;
  const mq = {
    matches,
    addEventListener: (_: string, l: () => void) => (listener = l),
    removeEventListener: () => (listener = undefined),
  };
  window.matchMedia = (() => mq) as unknown as typeof window.matchMedia;
  return {
    set(v: boolean) {
      mq.matches = v;
      listener?.();
    },
  };
}

describe('useReducedMotion', () => {
  it('is false when matchMedia is unavailable', () => {
    // @ts-expect-error jsdom has no matchMedia
    delete window.matchMedia;
    expect(renderHook(() => useReducedMotion()).result.current).toBe(false);
  });

  it('reads and follows the media query', () => {
    const mm = mockMatchMedia(true);
    const { result } = renderHook(() => useReducedMotion());
    expect(result.current).toBe(true);
    act(() => mm.set(false));
    expect(result.current).toBe(false);
  });
});
