import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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

async function openProtocol() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('link', { name: /Protocol|Protocolo/ }));
  return user;
}

describe('protocol mode', () => {
  beforeEach(() => localStorage.clear());

  it.each([
    ['US', '911'],
    ['UK', '999'],
    ['ES', '112'],
  ] as const)('shows %s emergency number with a tel: link', async (c, n) => {
    seed(c);
    await openProtocol();
    const link = screen.getByRole('link', { name: new RegExp(n) });
    expect(link).toHaveAttribute('href', `tel:${n}`);
  });

  it('with no profile asks for an age group and still shows the emergency call', async () => {
    seed('US');
    const user = await openProtocol();
    expect(screen.getByText('Choose an age group')).toBeInTheDocument();
    expect(
      screen.queryByText(/coughing hard or crying/),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Baby/ }));
    expect(screen.getByText(/coughing hard or crying/)).toBeInTheDocument();
  });

  it('starts at once for a stored infant profile with zero selection taps', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    await openProtocol();
    expect(screen.getByText(/Showing: Mia, Baby/)).toBeInTheDocument();
    expect(screen.getByText(/coughing hard or crying/)).toBeInTheDocument();
  });

  it('switches age group with one tap and shows that group flow', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^Child/ }));
    expect(screen.getByText(/Showing: Child \(1 to 7\)/)).toBeInTheDocument();
    expect(screen.getByText(/Can the child cough/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Older/ }));
    expect(screen.getByText(/Can the person cough/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /911/ })).toBeInTheDocument();
  });

  it('switches between profiles with one tap', async () => {
    seed('US', [profile('a', 'Mia', 0), profile('b', 'Leo', 4)]);
    const user = await openProtocol();
    expect(screen.getByText(/Showing: Leo, Child/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mia' }));
    expect(screen.getByText(/Showing: Mia, Baby/)).toBeInTheDocument();
  });

  it('walks the graph with back and restart, keeps the emergency bar and shows the review banner', async () => {
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    const banner = () =>
      expect(screen.getByRole('note')).toHaveTextContent(
        'CONTENT PENDING CLINICIAN REVIEW',
      );
    banner();
    expect(
      screen.queryByRole('button', { name: 'Back' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/5 firm blows/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(
      screen.getByRole('button', { name: /Limp, not responding/ }),
    );
    expect(screen.getByText(/Lay the baby on the back/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /911/ })).toBeInTheDocument();
    banner();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText(/Is the object out/)).toBeInTheDocument();
    // Restart is deliberate: a second tap confirms, Cancel keeps the step.
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    expect(screen.getByText(/Is the object out/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByText(/Is the object out/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start over' }));
    await user.click(screen.getByRole('button', { name: 'Yes, start over' }));
    expect(screen.getByText(/coughing hard or crying/)).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/not a substitute/i);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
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
    expect(
      screen.getByRole('button', { name: 'Start over' }),
    ).toBeInTheDocument();
  });

  it('shows the UK flow with 999 and two thumbs for a baby', async () => {
    seed('UK', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/up to 5 firm blows/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: /^No, still/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/two thumbs/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /999/ })).toBeInTheDocument();
  });

  it('shows the Spanish flow with 112 and two thumbs for a baby', async () => {
    seed('ES', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    expect(screen.getByText(/¿El bebé tose con fuerza/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^No, sin llanto/ }));
    expect(screen.getByText(/Llama al 112/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText(/hasta 5 golpes secos/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: /^No, sigue/ }));
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText(/los dos pulgares/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /112/ })).toBeInTheDocument();
    expect(
      screen.getByText(/CONTENIDO PENDIENTE DE REVISIÓN CLÍNICA/),
    ).toBeInTheDocument();
  });
});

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
      limp: /Limp, not responding/,
      next: 'Next',
      back: 'Back',
      question: /child or teenager, not yet an adult/,
      breaths: /Tilt the head back and lift the chin/,
      cpr: /Push 30 times/,
    },
    {
      country: 'ES' as const,
      call: /^No, sin voz/,
      limp: /Flácida, no responde/,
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
    await user.click(screen.getByRole('button', { name: c.next })); // position
    await user.click(screen.getByRole('button', { name: c.next })); // blows
    await user.click(screen.getByRole('button', { name: c.limp }));
    await user.click(screen.getByRole('button', { name: c.next })); // lay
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
      const user = await openProtocol();
      await user.click(screen.getByRole('button', { name: /(8\+)/ }));
      await toUnconscious(user, c);
      expect(screen.getByText(c.question)).toBeInTheDocument();
    },
  );

  it.each(CASES)(
    '$country: choosing the older group over a profile asks the question',
    async (c) => {
      seed(c.country, [profileMonths('a', 'Teen', 215)]);
      const user = await openProtocol();
      await user.click(screen.getByRole('button', { name: /(8\+)/ }));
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

describe('guide mode', () => {
  it('shows the pending review banner and disclaimers', async () => {
    seed('US');
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole('link', { name: /Guide/ }));
    expect(screen.getByRole('note')).toHaveTextContent(
      /PENDING CLINICIAN REVIEW/,
    );
    expect(screen.getByText('Disclaimers')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /documentation/ }),
    ).toBeInTheDocument();
  });
});

describe('age band recompute', () => {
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
  ])('switches at once at the first step on %s', (_n, fire) => {
    open();
    expect(screen.getByText(/Showing: Mia, Baby/)).toBeInTheDocument();
    later(fire);
    expect(screen.getByText(/Showing: Mia, Child/)).toBeInTheDocument();
    expect(screen.getByText(/Can the child cough/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Age group changed/ }),
    ).not.toBeInTheDocument();
  });

  it('recomputes at local midnight', () => {
    vi.setSystemTime(new Date(2025, 7, 31, 23, 59, 0)); // 12 months old on 1 Sep
    seed('US', [{ ...born, birthYear: 2024, birthMonth: 9 }]);
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: /Protocol/ }));
    expect(screen.getByText(/Showing: Mia, Baby/)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(61_000);
    });
    expect(screen.getByText(/Showing: Mia, Child/)).toBeInTheDocument();
  });

  it('keeps the flow mid way and offers a banner button to switch', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
    later(() => window.dispatchEvent(new Event('focus')));
    expect(screen.getByText(/put it on speaker/)).toBeInTheDocument();
    const banner = screen.getByRole('button', {
      name: /Age group changed to Child \(1 to 7\), switch/,
    });
    fireEvent.click(banner);
    expect(screen.getByText(/Can the child cough/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Age group changed/ }),
    ).not.toBeInTheDocument();
  });

  it('shows no banner after the user picks a group by hand', () => {
    open();
    fireEvent.click(screen.getByRole('button', { name: /^No, silent/ }));
    fireEvent.click(screen.getByRole('button', { name: /^Older/ }));
    later(() => window.dispatchEvent(new Event('focus')));
    expect(screen.getByText(/Can the person cough/)).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Age group changed/ }),
    ).not.toBeInTheDocument();
  });
});

describe('voice', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.unstubAllGlobals());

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
    const play = vi.spyOn(HTMLMediaElement.prototype, 'play');
    return { fetchMock, play };
  }

  it('does not play before a tap, shows Play, then autoplays on each step', async () => {
    const { fetchMock } = mockAudio();
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Play voice' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0][0]).toMatch(/audio\/[0-9a-f]{16}\.mp3$/);
    expect(screen.getByRole('button', { name: 'Repeat' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it('Repeat plays the current clip again', async () => {
    const { fetchMock } = mockAudio();
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: 'Play voice' }));
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    await user.click(screen.getByRole('button', { name: 'Repeat' }));
    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(fetchMock.mock.calls[1][0]).toBe(fetchMock.mock.calls[0][0]);
  });

  it('Mute stops autoplay, is aria-pressed and persists', async () => {
    const { fetchMock } = mockAudio();
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    const mute = screen.getByRole('button', { name: 'Mute' });
    expect(mute).toHaveAttribute('aria-pressed', 'false');
    await user.click(mute);
    expect(mute).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('choke-aid:v1:audio-muted')).toBe('1');
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(fetchMock).not.toHaveBeenCalled();
    // A later visit starts muted.
    cleanup();
    window.location.hash = '';
    await openProtocol();
    expect(screen.getByRole('button', { name: 'Mute' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('stays fully usable when the clip cannot be loaded', async () => {
    vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')));
    seed('US', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    expect(await screen.findByText(/Voice not available/)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/5 firm blows/)).toBeInTheDocument();
  });
});

describe('cpr step and keyboard', () => {
  beforeEach(() => localStorage.clear());

  it('shows the rhythm aid with node numbers on the compressions step', async () => {
    seed('UK', [profileMonths('a', 'Adult', 300)]);
    const user = await openProtocol();
    await user.click(screen.getByRole('button', { name: /^No, silent/ }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(
      screen.getByRole('button', { name: /Limp, not responding/ }),
    );
    for (let i = 0; i < 2; i++) {
      await user.click(screen.getByRole('button', { name: 'Next' }));
    }
    expect(screen.getByText('0 of 30')).toBeInTheDocument();
    expect(
      screen.getByText(/Beat about 110 per minute \(range 100 to 120\)/),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Start' })).toBeInTheDocument();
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
    expect(screen.getByRole('button', { name: 'Repeat' })).toHaveFocus();
  });
});
