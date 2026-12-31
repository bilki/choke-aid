import { act, render } from '@testing-library/react';
import { useState } from 'react';
import { useLoopClock } from './useLoopClock';

function Probe({
  delayMs,
  onFire,
  active = true,
}: {
  delayMs: number;
  onFire: (at: number) => void;
  active?: boolean;
}) {
  const [n, setN] = useState(0);
  useLoopClock({
    active,
    delayMs,
    runKey: n,
    anchorKey: 'a',
    onFire: () => {
      onFire(Date.now());
      setN((x) => x + 1);
    },
  });
  return <span>{n}</span>;
}

function setVisibility(state: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  });
  document.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  setVisibility('visible');
});

describe('useLoopClock', () => {
  it('fires on a fixed grid, one period apart, from the first plan', async () => {
    const fired: number[] = [];
    const start = Date.now();
    render(<Probe delayMs={500} onFire={(t) => fired.push(t - start)} />);
    // Uneven steps and renders in between must not move the grid.
    for (const step of [530, 470, 500, 501, 499, 500]) {
      await act(() => vi.advanceTimersByTimeAsync(step));
    }
    expect(fired).toEqual([500, 1000, 1500, 2000, 2500, 3000]);
  });

  it('does not replay firings missed while the page was frozen', async () => {
    const fired: number[] = [];
    render(<Probe delayMs={500} onFire={(t) => fired.push(t)} />);
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(fired).toHaveLength(1);
    // A freeze of 10 s: one firing when it wakes up, not twenty.
    vi.setSystemTime(Date.now() + 10000);
    await act(() => vi.advanceTimersByTimeAsync(500));
    expect(fired.length).toBeLessThanOrEqual(3);
  });

  it('schedules nothing while the page is hidden and starts again when visible', async () => {
    const onFire = vi.fn();
    render(<Probe delayMs={500} onFire={onFire} />);
    act(() => setVisibility('hidden'));
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(onFire).not.toHaveBeenCalled();
    act(() => setVisibility('visible'));
    await act(() => vi.advanceTimersByTimeAsync(499));
    expect(onFire).not.toHaveBeenCalled();
    await act(() => vi.advanceTimersByTimeAsync(2));
    expect(onFire).toHaveBeenCalledTimes(1);
  });

  it('does not fire while inactive', async () => {
    const onFire = vi.fn();
    render(<Probe delayMs={500} onFire={onFire} active={false} />);
    await act(() => vi.advanceTimersByTimeAsync(5000));
    expect(onFire).not.toHaveBeenCalled();
  });
});
