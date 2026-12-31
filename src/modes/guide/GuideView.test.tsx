import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import type { Country } from '../../domain/countries';
import { STORAGE_KEY } from '../../storage/persist';
import { StoreProvider } from '../../storage/store';
import GuideView from './GuideView';

function setMotion(reduce: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: reduce && q.includes('reduce'),
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
}

function seed(country: Country, birthYear?: number) {
  const profiles =
    birthYear === undefined
      ? []
      : [
          {
            id: 'p1',
            name: 'Kid',
            birthYear,
            birthMonth: 6,
            createdAt: '2024-01-01T00:00:00.000Z',
          },
        ];
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      version: 1,
      country,
      profiles,
      lastUsedProfileId: profiles.length ? 'p1' : null,
    }),
  );
}

function renderGuide(country: Country, url = '/guide', birthYear?: number) {
  seed(country, birthYear);
  return render(
    <StoreProvider>
      <MemoryRouter initialEntries={[url]}>
        <GuideView country={country} />
      </MemoryRouter>
    </StoreProvider>,
  );
}

const checked = () =>
  screen.getByRole('radio', { checked: true }).textContent ?? '';

afterEach(() => {
  cleanup();
  // @ts-expect-error restore jsdom default (no matchMedia)
  delete window.matchMedia;
  // @ts-expect-error restore jsdom default (no IntersectionObserver)
  delete window.IntersectionObserver;
});

describe('GuideView', () => {
  it('shows every section, the notice and the call to action', () => {
    renderGuide('US');
    for (const name of [
      'Spot the signs',
      'What to do',
      'Rhythm',
      'Take care',
      'In your country',
      'Sources',
    ]) {
      expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    }
    expect(screen.getByRole('note')).toHaveTextContent(
      /pending clinician review/,
    );
    expect(
      screen.getByRole('link', { name: 'Start step by step help' }),
    ).toHaveAttribute('href', '/protocol');
    expect(
      screen.getAllByRole('link', { name: 'Call 911' })[0],
    ).toHaveAttribute('href', 'tel:911');
    expect(screen.getByText(/Content version/)).toBeInTheDocument();
  });

  it('shows the positioning text of a maneuver action', () => {
    renderGuide('US', '/guide?band=infant');
    expect(
      screen.getByText(/Put two thumbs on the lower breastbone/),
    ).toBeInTheDocument();
    expect(screen.getByText(/Support the baby's jaw/)).toBeInTheDocument();
  });

  it('adds no wording of its own to the signs: headings are protocol answers', () => {
    renderGuide('US', '/guide?band=older');
    expect(
      screen.getByRole('heading', { name: 'Yes, strong cough' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'No, silent or turning blue' }),
    ).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent(/Repeat blows/);
  });

  it('starts hidden on the first render when it can observe', () => {
    window.IntersectionObserver = class {
      observe() {}
      disconnect() {}
      unobserve() {}
    } as unknown as typeof IntersectionObserver;
    const { container } = renderGuide('US');
    expect(container.querySelector('.guide')).toHaveClass('guide-observe');
  });

  it('renders Spanish text, setup and the Take care heading', () => {
    renderGuide('ES', '/guide?band=infant');
    expect(
      screen.getByRole('heading', { name: 'Ten cuidado' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Pon al bebé boca abajo sobre tu antebrazo/),
    ).toBeInTheDocument();
  });

  it('differs by country: number, language and thrust steps', () => {
    renderGuide('UK', '/guide?band=older');
    expect(
      screen.getAllByRole('link', { name: 'Call 999' }).length,
    ).toBeGreaterThan(0);
    cleanup();
    renderGuide('ES', '/guide?band=older');
    expect(
      screen.getByRole('heading', { name: 'Qué hacer' }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'Llamar al 112' }).length,
    ).toBeGreaterThan(0);
    cleanup();
    renderGuide('US', '/guide?band=older');
    expect(
      screen.getAllByRole('heading', { name: 'Abdominal thrusts' }).length,
    ).toBeGreaterThan(0);
  });

  it('defaults the age band from the active profile', () => {
    const year = new Date().getFullYear();
    renderGuide('US', '/guide', year);
    expect(checked()).toMatch(/Baby/);
    cleanup();
    renderGuide('US', '/guide', year - 4);
    expect(checked()).toMatch(/Child/);
    cleanup();
    renderGuide('US', '/guide', 1985);
    expect(checked()).toMatch(/adults/);
    cleanup();
    renderGuide('US');
    expect(checked()).toMatch(/Baby/);
  });

  it('switches band by click and keyboard, and the deep link sets it', async () => {
    const user = userEvent.setup();
    renderGuide('US', '/guide?band=child');
    expect(checked()).toMatch(/Child/);
    await user.click(screen.getByRole('radio', { name: /adults/ }));
    expect(checked()).toMatch(/adults/);
    expect(
      screen.getAllByRole('heading', { name: 'Abdominal thrusts' }).length,
    ).toBeGreaterThan(0);
    await user.keyboard('{ArrowLeft}');
    expect(checked()).toMatch(/Child/);
    await user.keyboard('{Home}');
    expect(checked()).toMatch(/Baby/);
    expect(
      screen.getAllByRole('heading', { name: 'Chest thrusts' }).length,
    ).toBeGreaterThan(0);
  });

  it('scrolls to a section from the deep link and from the chips', async () => {
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    const user = userEvent.setup();
    renderGuide('US', '/guide?section=rhythm');
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(scroll.mock.contexts[0]).toBe(
      document.getElementById('guide-rhythm'),
    );
    const nav = screen.getByRole('navigation', { name: 'Jump to a section' });
    await user.click(within(nav).getByRole('link', { name: 'Take care' }));
    expect(scroll.mock.contexts.at(-1)).toBe(
      document.getElementById('guide-dont'),
    );
  });

  it('shows all content without IntersectionObserver', () => {
    const { container } = renderGuide('US');
    const root = container.querySelector('.guide')!;
    expect(root).toHaveClass('guide-animated');
    expect(root).not.toHaveClass('guide-observe');
    expect(container.querySelectorAll('[data-reveal]').length).toBeGreaterThan(
      5,
    );
    expect(container.querySelector('.is-in')).toBeNull();
  });

  it('hides reveal items only once IntersectionObserver is in use', () => {
    const observed: Element[] = [];
    window.IntersectionObserver = class {
      observe(el: Element) {
        observed.push(el);
      }
      disconnect() {}
      unobserve() {}
    } as unknown as typeof IntersectionObserver;
    const { container } = renderGuide('US');
    expect(container.querySelector('.guide')).toHaveClass('guide-observe');
    expect(observed.length).toBe(
      container.querySelectorAll('[data-reveal]').length,
    );
  });

  it('is static under prefers-reduced-motion', () => {
    setMotion(true);
    window.IntersectionObserver = class {
      observe() {}
      disconnect() {}
      unobserve() {}
    } as unknown as typeof IntersectionObserver;
    const { container } = renderGuide('US');
    const root = container.querySelector('.guide')!;
    expect(root).toHaveClass('guide-static');
    expect(root).not.toHaveClass('guide-animated');
    expect(root).not.toHaveClass('guide-observe');
    expect(
      screen.getByRole('heading', { name: 'What to do' }),
    ).toBeInTheDocument();
  });
});
