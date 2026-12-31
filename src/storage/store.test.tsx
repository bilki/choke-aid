import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { STORAGE_KEY } from './persist';
import { StoreProvider, useStore } from './store';
import SaveWarning from './SaveWarning';

function Probe() {
  const s = useStore();
  return (
    <>
      <SaveWarning />
      <button type="button" onClick={() => s.setCountry('ES')}>
        es
      </button>
      <button type="button" onClick={() => s.setCountry('US')}>
        us
      </button>
      <span data-testid="flag">{String(s.saveError)}</span>
      <span data-testid="country">{s.data.country}</span>
    </>
  );
}

function renderProbe() {
  return render(
    <StoreProvider>
      <Probe />
    </StoreProvider>,
  );
}

let failing = false;
const realSetItem = Storage.prototype.setItem;

beforeEach(() => {
  localStorage.clear();
  failing = false;
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
    this: Storage,
    k: string,
    v: string,
  ) {
    if (failing) throw new DOMException('full', 'QuotaExceededError');
    realSetItem.call(this, k, v);
  });
});
afterEach(() => vi.restoreAllMocks());

describe('store save errors', () => {
  it('saves with no warning on success', async () => {
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole('button', { name: 'us' }));
    expect(screen.getByTestId('flag')).toHaveTextContent('false');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).country).toBe('US');
  });

  it('keeps state in memory and warns when saving fails', async () => {
    failing = true;
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole('button', { name: 'us' }));
    expect(screen.getByTestId('country')).toHaveTextContent('US');
    expect(screen.getByTestId('flag')).toHaveTextContent('true');
    expect(screen.getByRole('status')).toHaveTextContent(/export a backup/i);
  });

  it('can be dismissed, and recovers on the next successful save', async () => {
    failing = true;
    const user = userEvent.setup();
    renderProbe();
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByTestId('flag')).toHaveTextContent('true');

    failing = false;
    await user.click(screen.getByRole('button', { name: 'es' }));
    expect(screen.getByTestId('flag')).toHaveTextContent('false');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).country).toBe('ES');

    // A later failure warns again after a dismissed one was cleared.
    failing = true;
    await user.click(screen.getByRole('button', { name: 'us' }));
    expect(screen.getByRole('status')).toHaveTextContent(/export a backup/i);
  });
});
