import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

const updateSW = vi.fn(() => Promise.resolve());
let opts: { onNeedRefresh?: () => void } = {};
vi.mock('virtual:pwa-register', () => ({
  registerSW: vi.fn((o: typeof opts) => {
    opts = o;
    return updateSW;
  }),
}));

import { registerSW } from 'virtual:pwa-register';
import App from '../App';
import { STORAGE_KEY } from '../storage/persist';
import { resetUpdateStateForTests, startUpdateCheck } from './updates';

function seed() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      country: 'US',
      profiles: [],
      lastUsedProfileId: null,
    }),
  );
}

describe('update flow', () => {
  beforeEach(() => {
    resetUpdateStateForTests();
    updateSW.mockClear();
    vi.mocked(registerSW).mockClear();
    seed();
  });

  it('registers once and sets no timers', () => {
    const si = vi.spyOn(window, 'setInterval');
    startUpdateCheck();
    startUpdateCheck();
    expect(registerSW).toHaveBeenCalledTimes(1);
    expect(si).not.toHaveBeenCalled();
    si.mockRestore();
  });

  it('shows no toast until onNeedRefresh and does not update by itself', () => {
    startUpdateCheck();
    render(<App />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    act(() => opts.onNeedRefresh!());
    expect(screen.getByRole('status')).toHaveTextContent(/new version/i);
    expect(updateSW).not.toHaveBeenCalled();
  });

  it('calls updateServiceWorker(true) only after tapping Update', async () => {
    startUpdateCheck();
    render(<App />);
    act(() => opts.onNeedRefresh!());
    await userEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(updateSW).toHaveBeenCalledExactlyOnceWith(true);
  });

  it('dismiss hides the toast without updating', async () => {
    startUpdateCheck();
    render(<App />);
    act(() => opts.onNeedRefresh!());
    await userEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(updateSW).not.toHaveBeenCalled();
  });

  it('hides the toast when a protocol button is pressed, and keeps it out of the protocol area', async () => {
    startUpdateCheck();
    render(<App />);
    await userEvent.click(screen.getByRole('link', { name: /Protocol/ }));
    act(() => opts.onNeedRefresh!());
    const toast = screen.getByRole('status');
    expect(toast.closest('.protocol')).toBeNull();
    expect(toast.closest('.emergency-bar')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: /Baby/ }));
    expect(screen.queryByText(/new version/i)).not.toBeInTheDocument();
    expect(updateSW).not.toHaveBeenCalled();
  });
});
