import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import { Ticker } from '../../audio/ticker';
import { getVoicePlayer, resetVoicePlayer } from '../../audio/voice';
import { STORAGE_KEY } from '../../storage/persist';
import type { StoreData } from '../../storage/schema';
import { COUNT_INTERVAL_MS, CPR_START_MAX_MS, SETUP_HOLD_MS } from './pacing';

const now = new Date();

function seedInfant(country: 'US' | 'UK' = 'US') {
  const data: StoreData = {
    version: 1,
    country,
    profiles: [
      {
        id: 'a',
        name: 'Mia',
        birthYear: now.getFullYear(),
        birthMonth: now.getMonth() + 1,
        createdAt: '2024-01-01T00:00:00.000Z',
      },
    ],
    lastUsedProfileId: 'a',
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Lets the fake clock run in small steps, each flushed by React. */
async function runFor(ms: number) {
  for (let t = 0; t < ms; t += 250) {
    await act(() => vi.advanceTimersByTimeAsync(250));
  }
}

const tick = vi.spyOn(Ticker.prototype, 'tick');
let play: ReturnType<typeof vi.spyOn>;

/** The cycle line of the loop. */
const meta = () => document.querySelector('.loop-meta')?.textContent ?? '';

/** Starts a US infant run and reaches the choking loop. */
async function openLoop() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('link', { name: /Protocol/ }));
  await user.click(screen.getAllByRole('button', { name: /^Start:/ })[0]);
  await user.click(screen.getByRole('button', { name: /^No, silent/ }));
  await user.click(screen.getByRole('button', { name: 'Next' }));
  expect(screen.getByText(/Lay the baby face down/)).toBeInTheDocument();
  return user;
}

/** From the loop to the first CPR screen. */
async function openCpr() {
  const user = await openLoop();
  await user.click(screen.getByRole('button', { name: /Not responding/ }));
  for (let i = 0; i < 12 && !document.querySelector('.loop-meta'); i++) {
    await user.click(screen.getByRole('button', { name: 'Next' }));
  }
  return user;
}

beforeEach(() => {
  localStorage.clear();
  resetVoicePlayer();
  seedInfant();
  vi.useFakeTimers({ shouldAdvanceTime: true });
  tick.mockClear();
  play = vi.spyOn(HTMLMediaElement.prototype, 'play');
  play.mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  play.mockRestore();
  resetVoicePlayer();
});

describe('maneuver loop screen', () => {
  it('with no taps it sets up, counts, moves to the next action and wraps to cycle 2', async () => {
    await openLoop();
    expect(screen.getByText('0 of 5')).toBeInTheDocument();
    await runFor(SETUP_HOLD_MS);
    // The counted back blows: one soft tick per repetition.
    expect(screen.getByText(/5 firm blows/)).toBeInTheDocument();
    await runFor(COUNT_INTERVAL_MS * 3);
    expect(screen.getByText('3 of 5')).toBeInTheDocument();
    expect(tick).toHaveBeenCalledWith({ soft: true });
    await runFor(COUNT_INTERVAL_MS * 3);
    // Next action: its setup, then the counted chest thrusts.
    for (let i = 0; i < 40 && !screen.queryByText(/Turn the baby face up/); i++)
      await runFor(500);
    expect(screen.getByText(/Turn the baby face up/)).toBeInTheDocument();
    await runFor(SETUP_HOLD_MS * 2 + COUNT_INTERVAL_MS * 6 + 4000);
    expect(document.querySelector('.loop-meta')).toHaveTextContent(/Cycle 2,/);
    // Still in the loop, with both exits.
    expect(
      screen.getByRole('button', { name: /It came out/ }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Not responding/ }),
    ).toBeInTheDocument();
  });

  it('shows the elapsed time and announces only the action, not the count', async () => {
    await openLoop();
    await runFor(65000);
    expect(document.querySelector('.loop-meta')).toHaveTextContent(
      /Cycle \d, 1:0\d/,
    );
    const aid = document.querySelector('.loop-aid');
    expect(aid).toHaveAttribute('aria-live', 'off');
    const live = document.querySelector('[aria-live="polite"]');
    expect(live?.contains(screen.getByRole('heading', { level: 3 }))).toBe(
      true,
    );
    expect(live?.textContent).not.toMatch(/of 5/);
  });

  it('the exit buttons leave the loop', async () => {
    const user = await openLoop();
    await user.click(screen.getByRole('button', { name: /It came out/ }));
    expect(screen.getByText(/checked by a doctor/)).toBeInTheDocument();
  });

  it('shows the caution once, on the first action, not on later actions or cycles', async () => {
    await openLoop();
    expect(screen.queryByText(/Never sweep blindly/)).not.toBeInTheDocument();
    await runFor(SETUP_HOLD_MS);
    expect(screen.getByText(/Never sweep blindly/)).toBeInTheDocument();
    await expectCautionOnce();
  });

  it('shows the caution once per loop in the UK, beside the note of the action', async () => {
    localStorage.clear();
    seedInfant('UK');
    await openLoop();
    expect(screen.queryByText(/Never sweep blindly/)).not.toBeInTheDocument();
    await runFor(SETUP_HOLD_MS);
    expect(screen.getByText(/Never sweep blindly/)).toBeInTheDocument();
    expect(
      screen.getByText(/Check the mouth after each blow/),
    ).toBeInTheDocument();
    await expectCautionOnce();
  });

  it('every maneuver caution can show in all nine protocols (first action, not setup)', () => {
    const files = import.meta.glob('../../data/protocols/*/*.json', {
      eager: true,
    }) as Record<
      string,
      { default: { graph: { nodes: Array<Record<string, unknown>> } } }
    >;
    expect(Object.keys(files)).toHaveLength(9);
    for (const [path, mod] of Object.entries(files)) {
      const withCaution = mod.default.graph.nodes.filter(
        (n) => n.kind === 'maneuver' && n.caution,
      );
      expect(withCaution.length, path).toBeGreaterThan(0);
      for (const n of withCaution)
        expect((n.actions as unknown[]).length, path).toBeGreaterThan(0);
    }
  });
});

/** Walks the loop into cycle 3: the caution, already shown once, never comes back. */
async function expectCautionOnce() {
  let shows = 1;
  let shown = true;
  const parts = new Set<string>();
  for (let i = 0; i < 400 && !/Cycle 3,/.test(meta()); i++) {
    await runFor(250);
    const now = !!screen.queryByText(/Never sweep blindly/);
    if (now && !shown) shows++;
    shown = now;
    parts.add(screen.getByRole('heading', { level: 3 }).textContent ?? '');
  }
  expect(meta()).toMatch(/Cycle 3,/);
  expect(parts.size).toBeGreaterThanOrEqual(3);
  expect(shown).toBe(false);
  expect(shows).toBe(1);
}

describe('automatic CPR screen', () => {
  it('counts compressions with a tick each, then the breaths, then compressions again, with no taps', async () => {
    await openCpr();
    expect(screen.getByText('0 of 30')).toBeInTheDocument();
    tick.mockClear();
    await runFor((60000 / 110) * 30 + 600);
    expect(screen.getByText('2 breaths')).toBeInTheDocument();
    expect(tick).toHaveBeenCalledTimes(30);
    expect(tick).not.toHaveBeenCalledWith({ soft: true });
    await runFor(5500);
    expect(screen.getByText(/0 of 30|1 of 30/)).toBeInTheDocument();
    expect(document.querySelector('.loop-meta')).toHaveTextContent(/Cycle 2,/);
  });

  it('has the two exit buttons only', async () => {
    const user = await openCpr();
    expect(
      screen.queryByRole('button', { name: 'Next' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Help is here/ }));
    expect(
      screen.queryByRole('button', { name: /Help is here/ }),
    ).not.toBeInTheDocument();
  });
});

describe('CPR start with a slow voice clip', () => {
  it('starts the compressions after the cap when the clip never arrives', async () => {
    // The clip request hangs: the voice stays "playing" and never ends.
    vi.stubGlobal('fetch', () => new Promise(() => {}));
    await openCpr();
    expect(getVoicePlayer().getStatus()).toBe('playing');
    expect(screen.getByText('0 of 30')).toBeInTheDocument();
    tick.mockClear();
    await runFor(CPR_START_MAX_MS - 500);
    expect(screen.getByText('0 of 30')).toBeInTheDocument();
    expect(tick).not.toHaveBeenCalled();
    await runFor(1500);
    expect(screen.queryByText('0 of 30')).not.toBeInTheDocument();
    expect(tick).toHaveBeenCalled();
    // The clip is still pending, so the ticks are soft and the voice is not cut.
    expect(tick).toHaveBeenCalledWith({ soft: true });
    expect(getVoicePlayer().getStatus()).toBe('playing');
  });

  it('starts at once when the voice is muted', async () => {
    const user = await openCpr();
    await user.click(screen.getByRole('button', { name: 'Mute voice' }));
    tick.mockClear();
    await runFor(1500);
    expect(screen.queryByText('0 of 30')).not.toBeInTheDocument();
    expect(tick).toHaveBeenCalledWith({ soft: false });
  });
});

describe('Back confirmation on the loop and CPR screens', () => {
  const back = () => screen.getByRole('button', { name: /Back/ });
  const prompt = () => screen.queryByRole('alertdialog');

  it('asks first on the choking loop, and the loop keeps running underneath', async () => {
    const user = await openLoop();
    await user.click(screen.getByRole('button', { name: 'Mute voice' }));
    await user.click(back());
    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveAccessibleName('Leave this step?');
    expect(screen.getByRole('button', { name: 'Stay' })).toHaveFocus();
    // Still on the loop, the exits and the toggle stay available.
    expect(document.querySelector('.loop-meta')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /It came out/ })).toHaveLength(
      1,
    );
    const meta = document.querySelector('.loop-meta')?.textContent;
    tick.mockClear();
    await runFor(SETUP_HOLD_MS + COUNT_INTERVAL_MS * 3);
    expect(tick).toHaveBeenCalledWith({ soft: true });
    expect(document.querySelector('.loop-meta')?.textContent).not.toBe(meta);
    expect(prompt()).toBeInTheDocument();
  });

  it('Stay and Escape close the question and give the focus back to Back', async () => {
    const user = await openLoop();
    await user.click(back());
    await user.click(screen.getByRole('button', { name: 'Stay' }));
    expect(prompt()).not.toBeInTheDocument();
    expect(back()).toHaveFocus();
    expect(document.querySelector('.loop-meta')).toBeInTheDocument();
    await user.click(back());
    expect(prompt()).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(prompt()).not.toBeInTheDocument();
    expect(back()).toHaveFocus();
  });

  it('Leave goes back, resets the loop and shows no question after', async () => {
    const user = await openLoop();
    await runFor(SETUP_HOLD_MS);
    await user.click(back());
    await user.click(screen.getByRole('button', { name: 'Leave' }));
    expect(prompt()).not.toBeInTheDocument();
    expect(document.querySelector('.loop-meta')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeInTheDocument();
  });

  it('asks on the CPR screen too, keeps counting, and Leave resets CPR', async () => {
    const user = await openCpr();
    await user.click(screen.getByRole('button', { name: 'Mute voice' }));
    await runFor(1500);
    await user.click(back());
    expect(prompt()).toBeInTheDocument();
    await runFor(3000);
    expect(screen.queryByText('0 of 30')).not.toBeInTheDocument();
    expect(prompt()).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Leave' }));
    expect(prompt()).not.toBeInTheDocument();
    expect(document.querySelector('.loop-meta')).not.toBeInTheDocument();
    // Going forward again starts CPR from zero.
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(document.querySelector('.loop-meta')).toHaveTextContent(/Cycle 1,/);
    expect(document.querySelector('.loop-meta')).toHaveTextContent(/0:0\d/);
  });

  it('keeps one tap Back on ordinary steps', async () => {
    const user = await openLoop();
    await user.click(screen.getByRole('button', { name: /Not responding/ }));
    // An ordinary step: Back leaves at once and lands on the loop.
    await user.click(back());
    expect(prompt()).not.toBeInTheDocument();
    expect(document.querySelector('.loop-meta')).toBeInTheDocument();
    await user.click(back());
    expect(prompt()).toBeInTheDocument();
  });
});

describe('voice mute', () => {
  it('the floating toggle mutes and unmutes the voice, with aria-pressed', async () => {
    const user = await openLoop();
    const toggle = screen.getByRole('button', { name: 'Mute voice' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(getVoicePlayer().isMuted()).toBe(true);
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(getVoicePlayer().isMuted()).toBe(false);
  });

  it('the call link mutes the voice in its own click handler and does not prevent the click', async () => {
    await openLoop();
    const link = screen.getByRole('link', { name: /911/ });
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    // The listener on the link runs before React's, the default action after.
    let before: boolean | null = null;
    link.addEventListener('click', () => (before = getVoicePlayer().isMuted()));
    await act(async () => {
      link.dispatchEvent(ev);
    });
    expect(before).toBe(false);
    expect(ev.defaultPrevented).toBe(false);
    expect(getVoicePlayer().isMuted()).toBe(true);
    expect(screen.getByRole('button', { name: 'Mute voice' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('ticks keep going and no clip plays while muted, and the mute lasts the run', async () => {
    const user = await openLoop();
    await user.click(screen.getByRole('button', { name: 'Mute voice' }));
    play.mockClear();
    tick.mockClear();
    await runFor(SETUP_HOLD_MS + COUNT_INTERVAL_MS * 3);
    expect(tick).toHaveBeenCalledWith({ soft: true });
    expect(play).not.toHaveBeenCalled();
    // Still muted after a step change.
    await user.click(screen.getByRole('button', { name: /It came out/ }));
    expect(screen.getByRole('button', { name: 'Mute voice' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(play).not.toHaveBeenCalled();
  });

  it('starts the next run unmuted', async () => {
    const user = await openLoop();
    await user.click(screen.getByRole('button', { name: 'Mute voice' }));
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    await user.click(screen.getByRole('button', { name: 'Yes, start over' }));
    expect(getVoicePlayer().isMuted()).toBe(false);
    await user.click(screen.getAllByRole('button', { name: /^Start:/ })[0]);
    expect(screen.getByRole('button', { name: 'Mute voice' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });
});

describe('wake lock', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'wakeLock');
  });

  it('is requested at the Start tap and released when the run ends', async () => {
    const release = vi.fn(() => Promise.resolve());
    const request = vi.fn(() =>
      Promise.resolve({
        released: false,
        release,
        addEventListener: () => {},
        removeEventListener: () => {},
      }),
    );
    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request },
    });
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: /Protocol/ }));
    expect(request).not.toHaveBeenCalled();
    await user.click(screen.getAllByRole('button', { name: /^Start:/ })[0]);
    expect(request).toHaveBeenCalledWith('screen');
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(release).toHaveBeenCalled();
  });
});
