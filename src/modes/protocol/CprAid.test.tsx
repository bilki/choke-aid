import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useReducer } from 'react';
import type { CprNode } from '../../data/schema';
import { StoreProvider } from '../../storage/store';
import CprAid from './CprAid';
import { INITIAL_CPR, cprBeat, cprBreathsDone } from './player';

const node = (over: Partial<CprNode> = {}): CprNode => ({
  id: 'c',
  kind: 'cpr',
  text: 't',
  spoken: 's',
  animation: 'none',
  sourceRefs: [0],
  next: 'n',
  compressions: 5,
  breaths: 2,
  rateMin: 100,
  rateMax: 120,
  depth: 'deep',
  ...over,
});

function Harness({ n }: { n: CprNode }) {
  const [c, dispatch] = useReducer(
    (s: typeof INITIAL_CPR, a: 'beat' | 'done') =>
      a === 'beat' ? cprBeat(s, n) : cprBreathsDone(s),
    INITIAL_CPR,
  );
  return (
    <CprAid
      node={n}
      counter={c}
      onBeat={() => dispatch('beat')}
      onBreathsDone={() => dispatch('done')}
    />
  );
}

describe('CprAid', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: false }));
  afterEach(() => vi.useRealTimers());

  it('counts at the midpoint rate, prompts for breaths and starts the next cycle', () => {
    render(
      <StoreProvider>
        <Harness n={node()} />
      </StoreProvider>,
    );
    expect(
      screen.getByText('Beat about 110 per minute (range 100 to 120). Cycle 1'),
    ).toBeInTheDocument();
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    act(() => screen.getByRole('button', { name: 'Start' }).click());
    // No compression is counted at the moment of the tap.
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(60000 / 110 + 1);
    });
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(60000 / 110);
    });
    expect(screen.getByText('2 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime((60000 / 110) * 3 + 5);
    });
    expect(screen.getByText('Give 2 breaths')).toBeInTheDocument();
    // No further counting while waiting for breaths.
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText('Give 2 breaths')).toBeInTheDocument();
    act(() =>
      screen.getByRole('button', { name: 'Breaths given, continue' }).click(),
    );
    expect(screen.getByText(/Cycle 2/)).toBeInTheDocument();
    // Breaths done does not count a compression at once either.
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(60000 / 110 - 5);
    });
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
  });

  it('pauses and resumes', () => {
    render(
      <StoreProvider>
        <Harness n={node()} />
      </StoreProvider>,
    );
    act(() => screen.getByRole('button', { name: 'Start' }).click());
    act(() => {
      vi.advanceTimersByTime(60000 / 110 + 1);
    });
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    act(() => screen.getByRole('button', { name: 'Pause' }).click());
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    act(() => screen.getByRole('button', { name: 'Resume' }).click());
    // Resume gives one full interval before the next count.
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(60000 / 110 - 5);
    });
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(screen.getByText('2 of 5')).toBeInTheDocument();
  });

  it('skips the breaths prompt for compression only', () => {
    render(
      <StoreProvider>
        <Harness n={node({ breaths: 0, compressions: 2 })} />
      </StoreProvider>,
    );
    act(() => screen.getByRole('button', { name: 'Start' }).click());
    act(() => {
      vi.advanceTimersByTime((60000 / 110) * 2 + 5);
    });
    expect(screen.queryByText(/Give/)).not.toBeInTheDocument();
    expect(screen.getByText(/Cycle 2/)).toBeInTheDocument();
  });

  it('keeps the tick mute separate and pressed state exposed', async () => {
    vi.useRealTimers();
    const user = userEvent.setup();
    render(
      <StoreProvider>
        <Harness n={node()} />
      </StoreProvider>,
    );
    const mute = screen.getByRole('button', { name: 'Mute ticks' });
    expect(mute).toHaveAttribute('aria-pressed', 'false');
    await user.click(mute);
    expect(mute).toHaveAttribute('aria-pressed', 'true');
  });

  it('shows the static number and no pulse with reduced motion', () => {
    vi.stubGlobal(
      'matchMedia',
      (q: string) =>
        ({
          matches: q.includes('reduce'),
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    const { container } = render(
      <StoreProvider>
        <Harness n={node()} />
      </StoreProvider>,
    );
    expect(container.querySelector('.cpr-pulse')).toBeNull();
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
