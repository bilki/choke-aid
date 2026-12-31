import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { resetVoicePlayer } from '../../audio/voice';
import { COUNT_INTERVAL_MS, SETUP_HOLD_MS } from './pacing';
import App from '../../App';
import { STORAGE_KEY } from '../../storage/persist';
import type { StoreData } from '../../storage/schema';
import type { Country } from '../../domain/countries';

const now = new Date();
const profile = (id: string, name: string, yearsAgo: number) => ({
  id,
  name,
  birthYear: now.getFullYear() - yearsAgo,
  birthMonth: 1,
  createdAt: '2024-01-01T00:00:00.000Z',
});

function seed(country: Country, profiles: StoreData['profiles'] = []) {
  const data: StoreData = {
    version: 1,
    country,
    profiles,
    lastUsedProfileId: profiles.length
      ? profiles[profiles.length - 1].id
      : null,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

/** Opens the protocol start screen. */
async function openStart() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('link', { name: /Protocol|Protocolo/ }));
  return user;
}

/** Opens the protocol and taps the primary (last used) start button. */
async function openProtocol() {
  const user = await openStart();
  await user.click(
    screen.getAllByRole('button', { name: /^(Start|Empezar):/ })[0],
  );
  return user;
}

describe('start screen', () => {
  beforeEach(() => localStorage.clear());

  it.each([
    ['US', '911'],
    ['UK', '999'],
    ['ES', '112'],
  ] as const)('shows %s emergency number with a tel: link', async (c, n) => {
    seed(c);
    await openStart();
    const link = screen.getByRole('link', { name: new RegExp(n) });
    expect(link).toHaveAttribute('href', `tel:${n}`);
  });

  it('with no profile offers the three age groups and the phone question with Yes preselected', async () => {
    seed('US');
    const user = await openStart();
    expect(
      screen.getByText('Can you call emergency services from this phone?'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'No' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getAllByRole('button', { name: /^Start:/ })).toHaveLength(3);
    expect(
      screen.queryByText(/coughing hard or crying/),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Baby/ }));
    expect(screen.getByText(/coughing hard or crying/)).toBeInTheDocument();
  });

  it('one tap on the primary button starts with the last used profile and can call', async () => {
    seed('US', [profile('a', 'Mia', 0), profile('b', 'Leo', 4)]);
    const user = await openStart();
    const starts = screen.getAllByRole('button', { name: /^Start:/ });
    expect(starts[0]).toHaveTextContent('Start: Leo, Child (1 to 7)');
    await user.click(starts[0]);
    expect(screen.getByText(/Can the child cough/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
  });

  it('another profile starts its own group and becomes the last used', async () => {
    seed('US', [profile('a', 'Mia', 0), profile('b', 'Leo', 4)]);
    const user = await openStart();
    await user.click(
      screen.getByRole('button', { name: 'Start: Mia, Baby (under 1)' }),
    );
    expect(screen.getByText(/coughing hard or crying/)).toBeInTheDocument();
    expect(
      JSON.parse(localStorage.getItem(STORAGE_KEY)!).lastUsedProfileId,
    ).toBe('a');
  });

  it('an age group button starts that group directly', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openStart();
    await user.click(
      screen.getByRole('button', { name: 'Start: Child (1 to 7)' }),
    );
    expect(screen.getByText(/Can the child cough/)).toBeInTheDocument();
  });

  it('unlocks audio synchronously inside the Start click', () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const plays: string[] = [];
    vi.stubGlobal(
      'Audio',
      class {
        src = '';
        addEventListener() {}
        pause() {}
        play() {
          // The start screen is still mounted only while the click handler
          // runs. An unlock moved into an effect runs after the run rendered.
          plays.push(
            `${document.querySelector('.player') ? 'after' : 'during'}:${this.src.slice(0, 20)}`,
          );
          return Promise.resolve();
        }
      },
    );
    try {
      render(<App />);
      fireEvent.click(screen.getByRole('link', { name: /Protocol/ }));
      expect(plays).toEqual([]);
      fireEvent.click(screen.getAllByRole('button', { name: /^Start:/ })[0]);
      expect(plays[0]).toMatch(/^during:data:audio\/wav/);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('moves focus to the first step text after Start', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openStart();
    await user.click(screen.getAllByRole('button', { name: /^Start:/ })[0]);
    expect(document.activeElement).toBe(
      screen.getByText(/coughing hard or crying/),
    );
  });

  it('the phone answer changes the flow and is not stored', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openStart();
    await user.click(screen.getByRole('button', { name: 'No' }));
    expect(screen.getByRole('button', { name: 'No' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await user.click(screen.getAllByRole('button', { name: /^Start:/ })[0]);
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(
      screen.getByText(/Shout for help and send someone to call 911/),
    ).toBeInTheDocument();
    expect(localStorage.getItem(STORAGE_KEY)).not.toMatch(/canCall|phone/i);
    // Start over returns to the start screen with Yes preselected again.
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    await user.click(screen.getByRole('button', { name: 'Yes, start over' }));
    expect(screen.getByRole('button', { name: 'Yes' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});

describe('protocol mode', () => {
  beforeEach(() => localStorage.clear());

  it('shows no profile, title, switcher, voice or review controls on a step', async () => {
    seed('US', [profile('a', 'Mia', 0), profile('b', 'Leo', 4)]);
    await openProtocol();
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/Showing|Mia|Leo/);
    expect(text).not.toMatch(/PENDING|not a substitute|substitute/i);
    expect(document.querySelector('h2')).toBeNull();
    expect(
      screen.queryByRole('button', {
        name: /Repeat|Play voice|Pause|Resume|Mute ticks|^Start$/,
      }),
    ).not.toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /911/ })).toBeInTheDocument();
    // The one voice control is the floating mute toggle.
    expect(screen.getAllByRole('button', { name: 'Mute voice' })).toHaveLength(
      1,
    );
    // The app title stays in the DOM, visually hidden.
    expect(screen.getByRole('heading', { level: 1 })).toHaveClass('sr-only');
  });

  it('walks the graph with back and start over, keeps the emergency bar', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    expect(
      screen.queryByRole('button', { name: 'Back' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Lay the baby face down/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Not responding/ }));
    expect(screen.getByText(/Lay the baby on the back/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /911/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText(/Lay the baby face down/)).toBeInTheDocument();
    // Start over is deliberate: a second tap confirms, Cancel keeps the step.
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText(/Lay the baby face down/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText(/Lay the baby face down/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    await user.click(screen.getByRole('button', { name: 'Yes, start over' }));
    expect(screen.getByText('Who needs help?')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /911/ })).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/not a substitute/i);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes the restart confirmation when the step changes, even back onto the same step', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    const callText = screen.getByRole('heading', { level: 3 }).textContent;
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText('Yes, start over')).toBeInTheDocument();
    // Back, then Next: the same step again, with a new history.
    // The step is a loop, so Back asks first.
    await user.click(screen.getByRole('button', { name: 'Back' }));
    await user.click(screen.getByRole('button', { name: 'Leave' }));
    expect(screen.queryByText('Yes, start over')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { level: 3 }).textContent).not.toBe(
      callText,
    );
    expect(screen.queryByText('Yes, start over')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Start over' }),
    ).toBeInTheDocument();
  });

  it('reaches the recovered end with the medical check advice', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^Yes, strong/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(
      screen.getByRole('button', { name: /^No, breathing normally/ }),
    );
    expect(screen.getByText(/checked by a doctor/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Next' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText('Who needs help?')).toBeInTheDocument();
  });

  it('shows the UK flow with 999 and two thumbs for a baby, with no taps in the loop', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      seed('UK', [profile('a', 'Mia', 0)]);
      const user = await openProtocol();
      await user.click(screen.getByRole('button', { name: /^No, silent/ }));
      expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: 'Next' }));
      // Setup, then the counted back blows, then the chest thrusts setup.
      await runFor(SETUP_HOLD_MS + 100);
      expect(screen.getByText(/up to 5 firm blows/)).toBeInTheDocument();
      await runFor(COUNT_INTERVAL_MS * 6 + 100);
      await runFor(SETUP_HOLD_MS + 600);
      expect(screen.getByText(/two thumbs/)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /999/ })).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows the Spanish flow with 112 and two thumbs for a baby', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    onTestFinished(() => {
      vi.useRealTimers();
    });
    seed('ES', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    expect(screen.getByText(/¿El bebé tose con fuerza/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^No, sin llanto/ }));
    expect(screen.getByText(/Llama al 112/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await runFor(SETUP_HOLD_MS + 100);
    expect(screen.getByText(/hasta 5 golpes secos/)).toBeInTheDocument();
    await runFor(COUNT_INTERVAL_MS * 6 + 100);
    await runFor(SETUP_HOLD_MS + 600);
    expect(screen.getByText(/los dos pulgares/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /112/ })).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/PENDIENTE DE REVISIÓN/i);
  });
});

/**
 * Lets the fake clock run in small steps, each flushed by React, because a
 * timer planned by a render only exists after that render.
 */
async function runFor(ms: number) {
  for (let t = 0; t < ms; t += 250) {
    await act(() => vi.advanceTimersByTimeAsync(250));
  }
}

/** A profile that is exactly `months` old this month. */
const profileMonths = (id: string, name: string, months: number) => {
  const idx = now.getFullYear() * 12 + now.getMonth() - months;
  return {
    id,
    name,
    birthYear: Math.floor(idx / 12),
    birthMonth: (idx % 12) + 1,
    createdAt: '2024-01-01T00:00:00.000Z',
  };
};

describe('child or adult question on the older flows', () => {
  beforeEach(() => localStorage.clear());

  const CASES = [
    {
      country: 'UK' as const,
      call: /^No, silent/,
      limp: /^Not responding/,
      which: null,
      next: 'Next',
      back: 'Back',
      question: /child or teenager, not yet an adult/,
      breaths: /Tilt the head back and lift the chin/,
      cpr: /Push 30 times/,
    },
    {
      country: 'ES' as const,
      call: /^No, sin voz/,
      limp: /^No responde/,
      which: /^No, compresiones abdominales/,
      next: 'Siguiente',
      back: 'Atrás',
      question: /un niño o un adolescente, todavía no un adulto/,
      breaths: /Inclina la cabeza hacia atrás y levanta la barbilla/,
      cpr: /Haz 30 compresiones/,
    },
  ];

  async function toUnconscious(
    user: ReturnType<typeof userEvent.setup>,
    c: (typeof CASES)[number],
  ) {
    await user.click(screen.getByRole('button', { name: c.call }));
    await user.click(screen.getByRole('button', { name: c.next })); // call
    if (c.which) {
      await user.click(screen.getByRole('button', { name: c.which }));
    }
    await user.click(screen.getByRole('button', { name: c.limp }));
    await user.click(screen.getByRole('button', { name: c.next })); // lay
    await user.click(screen.getByRole('button', { name: c.next })); // AED
    await user.click(screen.getByRole('button', { name: c.next })); // look
  }

  it.each(CASES)(
    '$country: a stored profile at 215 months skips the question and gives 5 breaths',
    async (c) => {
      seed(c.country, [profileMonths('a', 'Teen', 215)]);
      const user = await openProtocol();
      await toUnconscious(user, c);
      expect(screen.queryByText(c.question)).not.toBeInTheDocument();
      expect(screen.getByText(c.breaths)).toBeInTheDocument();
    },
  );

  it.each(CASES)(
    '$country: a stored profile at 216 months skips the question and starts compressions',
    async (c) => {
      seed(c.country, [profileMonths('a', 'Adult', 216)]);
      const user = await openProtocol();
      await toUnconscious(user, c);
      expect(screen.queryByText(c.question)).not.toBeInTheDocument();
      expect(screen.getByText(c.cpr)).toBeInTheDocument();
      // Back goes to the previous visible step, not to the skipped question.
      await user.click(screen.getByRole('button', { name: c.back }));
      expect(screen.queryByText(c.question)).not.toBeInTheDocument();
    },
  );

  it.each(CASES)(
    '$country: the anonymous age group button still asks',
    async (c) => {
      seed(c.country);
      const user = await openStart();
      await user.click(
        screen.getByRole('button', {
          name: /^(Start|Empezar): (Older|Niño mayor)/,
        }),
      );
      await toUnconscious(user, c);
      expect(screen.getByText(c.question)).toBeInTheDocument();
    },
  );

  it.each(CASES)(
    '$country: choosing the older group over a profile asks the question',
    async (c) => {
      seed(c.country, [profileMonths('a', 'Teen', 215)]);
      const user = await openStart();
      await user.click(
        screen.getByRole('button', {
          name: /^(Start|Empezar): (Older|Niño mayor)/,
        }),
      );
      await toUnconscious(user, c);
      expect(screen.getByText(c.question)).toBeInTheDocument();
    },
  );

  it('US older flow has no such question', async () => {
    seed('US', [profileMonths('a', 'Teen', 215)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(document.body).not.toHaveTextContent(/not yet an adult/);
  });
});

describe('protocol screen', () => {
  it('shows no disclaimer copy or review banner', async () => {
    seed('US');
    const user = userEvent.setup();
    sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
    render(<App />);
    await user.click(screen.getByRole('link', { name: /Protocol/ }));
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/substitute|pending/i);
  });
});

describe('guide mode', () => {
  it('shows the short not-medical-advice notice but no disclaimer section', async () => {
    seed('US');
    const user = userEvent.setup();
    sessionStorage.setItem('choke-aid:disclaimer-seen', '1');
    render(<App />);
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /Guide/ }));
    expect(await screen.findByRole('note')).toHaveTextContent(
      /pending clinician review/,
    );
    expect(screen.queryByText('Disclaimers')).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /documentation/ }),
    ).toBeInTheDocument();
  });
});

describe('run snapshot', () => {
  const born = {
    id: 'a',
    name: 'Mia',
    birthYear: 2024,
    birthMonth: 8,
    createdAt: '2024-09-01T00:00:00.000Z',
  };
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    vi.setSystemTime(new Date(2025, 5, 15, 12, 0, 0)); // 10 months old
  });
  afterEach(() => vi.useRealTimers());

  const open = () => {
    seed('US', [born]);
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /Protocol/ }));
  };
  const primary = () => screen.getAllByRole('button', { name: /^Start:/ })[0];
  const later = (fire: () => void) => {
    vi.setSystemTime(new Date(2025, 8, 1, 12, 0, 0)); // 13 months old
    act(fire);
  };

  it.each([
    [
      'visibilitychange',
      () => document.dispatchEvent(new Event('visibilitychange')),
    ],
    ['focus', () => window.dispatchEvent(new Event('focus'))],
    ['pageshow', () => window.dispatchEvent(new Event('pageshow'))],
  ])('the start screen follows the date on %s', (_n, fire) => {
    open();
    expect(primary()).toHaveTextContent('Start: Mia, Baby (under 1)');
    later(fire);
    expect(primary()).toHaveTextContent('Start: Mia, Child (1 to 7)');
  });

  it('the start screen recomputes at local midnight', () => {
    vi.setSystemTime(new Date(2025, 7, 31, 23, 59, 0)); // 12 months old on 1 Sep
    seed('US', [{ ...born, birthYear: 2024, birthMonth: 9 }]);
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /Protocol/ }));
    expect(primary()).toHaveTextContent('Baby (under 1)');
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(primary()).toHaveTextContent('Child (1 to 7)');
  });

  it('keeps the group of a run through a month rollover, with no banner', () => {
    open();
    fireEvent.click(primary());
    fireEvent.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
    later(() => window.dispatchEvent(new Event('focus')));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Age group changed/ }),
    ).not.toBeInTheDocument();
    // The next run uses the new group.
    fireEvent.click(screen.getByRole('button', { name: 'Start over' }));
    fireEvent.click(screen.getByRole('button', { name: 'Yes, start over' }));
    fireEvent.click(primary());
    expect(screen.getByText(/Can the child cough/)).toBeInTheDocument();
  });
});

describe('voice', () => {
  beforeEach(() => {
    localStorage.clear();
    resetVoicePlayer();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    resetVoicePlayer();
  });

  function mockAudio() {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        blob: () => Promise.resolve(new Blob(['x'])),
      } as Response),
    );
    vi.stubGlobal('fetch', fetchMock);
    URL.createObjectURL = vi.fn(() => 'blob:clip');
    URL.revokeObjectURL = vi.fn();
    const play = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockResolvedValue(undefined);
    const pause = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});
    return { fetchMock, play, pause };
  }

  it('plays the first step right after the Start tap and each later step on its own', async () => {
    const { fetchMock, play, pause } = mockAudio();
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openStart();
    expect(play).not.toHaveBeenCalled();
    await user.click(screen.getAllByRole('button', { name: /^Start:/ })[0]);
    // The unlock clip plus the first step clip, with no other tap.
    await vi.waitFor(() => expect(play).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[0][0]).toMatch(/audio\/[0-9a-f]{16}\.mp3$/);
    const firstSrc = fetchMock.mock.calls[0][0];
    const before = pause.mock.calls.length;
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    // The previous clip is stopped and the next one plays.
    await vi.waitFor(() => expect(play).toHaveBeenCalledTimes(3));
    expect(pause.mock.calls.length).toBeGreaterThan(before);
    expect(fetchMock.mock.calls.some(([u]) => u !== firstSrc)).toBe(true);
  });

  it('has no repeat or play controls, only the floating mute toggle', async () => {
    mockAudio();
    seed('US', [profile('a', 'Mia', 0)]);
    await openProtocol();
    expect(
      screen.queryByRole('button', { name: /Repeat|Play voice/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mute voice' }),
    ).toBeInTheDocument();
    expect(localStorage.getItem('choke-aid:v1:audio-muted')).toBeNull();
  });

  it('stays fully usable and silent when the clip cannot be loaded', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(screen.queryByText(/not available/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/Lay the baby face down/)).toBeInTheDocument();
  });
});

describe('cpr step and keyboard', () => {
  beforeEach(() => localStorage.clear());

  it('shows the counter and the cycle on the compressions step, with exit buttons only', async () => {
    seed('UK', [profileMonths('a', 'Adult', 300)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: /^Not responding/ }));
    for (let i = 0; i < 3; i++) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }
    expect(screen.getByText('0 of 30')).toBeInTheDocument();
    expect(document.querySelector('.loop-meta')).toHaveTextContent(
      'Cycle 1, 0:00',
    );
    expect(
      screen.queryByRole('button', { name: /^(Start|Pause|Resume)$/ }),
    ).not.toBeInTheDocument();
    // The automatic CPR has exit buttons only, no Next.
    expect(
      screen.queryByRole('button', { name: 'Next' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Breathing or moving' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Help is here' }),
    ).toBeInTheDocument();
  });

  it('moves focus to the step text on a step change and completes by keyboard', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    const first = screen.getByRole('button', { name: /^No, silent/ });
    first.focus();
    await user.keyboard('{Enter}');
    const heading = screen.getByRole('heading', { name: /Call 911/ });
    expect(heading).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
  });
});
