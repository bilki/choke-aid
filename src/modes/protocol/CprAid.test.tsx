import { act, render, screen } from '@testing-library/react';
import { useReducer } from 'react';
import type { CprNode } from '../../data/schema';
import { StoreProvider } from '../../storage/store';
import CprAid from './CprAid';
import { INITIAL_CPR, cprBeat } from './player';

const node = (over: Partial<CprNode> = {}): CprNode => ({
  id: 'c',
  kind: 'cpr',
  text: 't',
  spoken: 's',
  animation: 'none',
  sourceRefs: [0],
  compressions: 5,
  breaths: 2,
  rateMin: 100,
  rateMax: 120,
  depth: 'deep',
  breathPhase: { text: 'b', spoken: 'b', animation: 'none', sourceRefs: [0] },
  exits: {
    recovered: { label: 'r', next: 'r' },
    helpArrives: { label: 'h', next: 'h' },
  },
  ...over,
});

function Harness({ n }: { n: CprNode }) {
  const [c, dispatch] = useReducer(
    (s: typeof INITIAL_CPR) => cprBeat(s, n),
    INITIAL_CPR,
  );
  return <CprAid node={n} counter={c} onBeat={() => dispatch()} />;
}

const renderAid = (n: CprNode) =>
  render(
    <StoreProvider>
      <Harness n={n} />
    </StoreProvider>,
  );

describe('CprAid', () => {
  beforeEach(() => vi.useFakeTimers({ shouldAdvanceTime: false }));
  afterEach(() => vi.useRealTimers());

  it('starts by itself, counts at the midpoint rate and stops at the count', () => {
    renderAid(node());
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    // No compression is counted before the first full period.
    act(() => {
      vi.advanceTimersByTime(60000 / 110 - 5);
    });
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime((60000 / 110) * 10);
    });
    expect(screen.getByText('5 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(screen.getByText('5 of 5')).toBeInTheDocument();
  });

  it('renders one counter and no controls, rate line, cycle or breaths UI', () => {
    const { container } = renderAid(node());
    expect(screen.queryAllByRole('button')).toHaveLength(0);
    expect(container.querySelectorAll('.cpr-count')).toHaveLength(1);
    expect(container.querySelectorAll('.cpr-pulse')).toHaveLength(1);
    expect(container.textContent).toBe('0 of 5');
  });

  it('stops the pulse when the compressions are done', () => {
    const { container } = renderAid(node({ compressions: 1 }));
    expect(container.querySelector('.cpr-pulse-on')).not.toBeNull();
    act(() => {
      vi.advanceTimersByTime(60000 / 110 + 5);
    });
    expect(container.querySelector('.cpr-pulse-on')).toBeNull();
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
    const { container } = renderAid(node());
    expect(container.querySelector('.cpr-pulse')).toBeNull();
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(60000 / 110 + 5);
    });
    expect(screen.getByText('1 of 5')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
