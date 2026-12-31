import { render, screen } from '@testing-library/react';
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
    await user.click(screen.getByRole('button', { name: /^No, cannot/ }));
    expect(screen.getByText(/Shout for help/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/5 firm blows/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(
      screen.getByRole('button', { name: /limp or not responding/ }),
    );
    expect(screen.getByText(/Lay the baby on the back/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /911/ })).toBeInTheDocument();
    banner();
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByText(/Is the object out/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Start over' }));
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
    await user.click(screen.getByRole('button', { name: /^No, cannot/ }));
    expect(screen.getByText(/call 999/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText(/up to 5 firm blows/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(screen.getByRole('button', { name: /^No, still/ }));
    expect(screen.getByText(/two thumbs side by side/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /999/ })).toBeInTheDocument();
  });

  it('shows the Spanish flow with 112 and two thumbs for a baby', async () => {
    seed('ES', [profile('a', 'Mia', 0)]);
    const user = await openProtocol();
    expect(screen.getByText(/¿El bebé tose con fuerza/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^No, no puede/ }));
    expect(screen.getByText(/llame al 112/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(screen.getByText(/hasta 5 golpes secos/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Siguiente' }));
    await user.click(screen.getByRole('button', { name: /^No, sigue/ }));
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
      call: /^No, cannot breathe/,
      limp: /limp or not responding/,
      next: 'Next',
      back: 'Back',
      question: /child or teenager, not yet an adult/,
      breaths: /give 5 breaths/,
      cpr: /Push 30 times/,
    },
    {
      country: 'ES' as const,
      call: /^No, no puede/,
      limp: /flácida o no responde/,
      next: 'Siguiente',
      back: 'Atrás',
      question: /un niño o un adolescente, todavía no un adulto/,
      breaths: /Da 5 insuflaciones/,
      cpr: /Haz 30 compresiones/,
    },
  ];

  async function toUnconscious(
    user: ReturnType<typeof userEvent.setup>,
    c: (typeof CASES)[number],
  ) {
    await user.click(screen.getByRole('button', { name: c.call }));
    await user.click(screen.getByRole('button', { name: c.next }));
    await user.click(screen.getByRole('button', { name: c.next }));
    await user.click(screen.getByRole('button', { name: c.limp }));
    await user.click(screen.getByRole('button', { name: c.next })); // lay
    await user.click(screen.getByRole('button', { name: c.next })); // call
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
    await user.click(screen.getByRole('button', { name: /^No, cannot/ }));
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
