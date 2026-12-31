import { act, renderHook } from '@testing-library/react';
import { msUntilMidnight, useNow } from './useNow';

describe('useNow', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2025, 5, 15, 12, 0, 0));
  });
  afterEach(() => vi.useRealTimers());

  it('computes the time to the next local midnight', () => {
    expect(msUntilMidnight(new Date(2025, 5, 15, 23, 0, 0))).toBe(3600_000);
  });

  it('returns the fixed date untouched', () => {
    const fixed = new Date(2020, 0, 1);
    const { result } = renderHook(() => useNow(fixed));
    expect(result.current).toBe(fixed);
  });

  it.each([
    [
      'visibilitychange',
      () => document.dispatchEvent(new Event('visibilitychange')),
    ],
    ['focus', () => window.dispatchEvent(new Event('focus'))],
    ['pageshow', () => window.dispatchEvent(new Event('pageshow'))],
  ])('refreshes on %s', (_name, fire) => {
    const { result } = renderHook(() => useNow());
    expect(result.current.getDate()).toBe(15);
    vi.setSystemTime(new Date(2025, 5, 16, 8, 0, 0));
    expect(result.current.getDate()).toBe(15);
    act(() => fire());
    expect(result.current.getDate()).toBe(16);
  });

  it('refreshes at local midnight with no event', () => {
    vi.setSystemTime(new Date(2025, 5, 15, 23, 59, 0));
    const { result } = renderHook(() => useNow());
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(result.current.getDate()).toBe(16);
  });
});
