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
import cfg from '../../vite.config.ts?raw';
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

  it('never mounts the toast on the protocol screen, and a protocol button press dismisses it', async () => {
    startUpdateCheck();
    render(<App />);
    await userEvent.click(screen.getByRole('link', { name: /Protocol/ }));
    act(() => opts.onNeedRefresh!());
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Baby/ }));
    expect(
      screen.queryByRole('link', { name: 'Home' }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/new version/i)).not.toBeInTheDocument();
    expect(updateSW).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }));
    await userEvent.click(screen.getByRole('link', { name: 'Home' }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('keeps registerType prompt in the PWA config', () => {
    expect(cfg).toMatch(/registerType:\s*'prompt'/);
    expect(cfg).not.toMatch(/autoUpdate/);
  });
});
