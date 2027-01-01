import { render, screen } from '@testing-library/react';
import type { CprNode } from '../../data/schema';
import { StoreProvider } from '../../storage/store';
import CprAid from './CprAid';
import { INITIAL_CPR } from './player';

const node: CprNode = {
  id: 'c',
  kind: 'cpr',
  text: 't',
  spoken: 's',
  animation: 'none',
  sourceRefs: [0],
  compressions: 30,
  breaths: 2,
  rateMin: 100,
  rateMax: 120,
  depth: 'deep',
  breathPhase: { text: 'b', spoken: 'b', animation: 'none', sourceRefs: [0] },
  exits: {
    recovered: { label: 'r', next: 'r' },
    helpArrives: { label: 'h', next: 'h' },
  },
};

const renderAid = (counter = INITIAL_CPR, elapsedMs = 0) =>
  render(
    <StoreProvider>
      <CprAid node={node} counter={counter} elapsedMs={elapsedMs} />
    </StoreProvider>,
  );

describe('CprAid', () => {
  it('shows the compression counter, the cycle and the elapsed time', () => {
    const { container } = renderAid(
      { ...INITIAL_CPR, count: 7, cycle: 3 },
      80000,
    );
    expect(screen.getByText('7 of 30')).toBeInTheDocument();
    expect(document.querySelector('.loop-meta')).toHaveTextContent(
      'Cycle 3, 1:20',
    );
    expect(container.querySelector('.cpr-pulse')).toBeNull();
    expect(container.querySelector('[aria-live]')).toHaveAttribute(
      'aria-live',
      'off',
    );
  });

  it('shows the number of breaths in the breath phase, and no ring', () => {
    const { container } = renderAid({
      ...INITIAL_CPR,
      count: 30,
      phase: 'breaths',
    });
    expect(screen.getByText('2 breaths')).toBeInTheDocument();
    expect(container.querySelector('.cpr-pulse')).toBeNull();
  });
});
