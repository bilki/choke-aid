import { render, screen } from '@testing-library/react';
import { StoreProvider } from '../storage/store';
import { STORAGE_KEY } from '../storage/persist';
import { dictionaries } from '../i18n/dictionary';
import { StepAnimation } from './StepAnimation';
import { ANIMATION_IDS } from '../illustrations/ids';

/** Scenes whose cue is a symbol (sound lines, check mark), not a movement arrow. */
const NO_ARROW = new Set(['check-response', 'call-emergency', 'recovered']);
const DRAWN = ANIMATION_IDS.filter((id) => id !== 'none');

function renderAnim(ui: React.ReactElement) {
  return render(<StoreProvider>{ui}</StoreProvider>);
}

describe('StepAnimation', () => {
  afterEach(() => localStorage.clear());

  it.each(DRAWN)('%s renders animated and static', (id) => {
    const { container, rerender } = renderAnim(
      <StepAnimation id={id} reducedMotion={false} />,
    );
    const svg = container.querySelector('svg')!;
    expect(svg.children.length).toBeGreaterThan(1);
    expect(svg).toHaveClass('sa-animated');
    expect(!!svg.querySelector('[data-arrow]')).toBe(!NO_ARROW.has(id));
    rerender(
      <StoreProvider>
        <StepAnimation id={id} reducedMotion />
      </StoreProvider>,
    );
    const still = container.querySelector('svg')!;
    expect(still).toHaveClass('sa-static');
    expect(still).not.toHaveClass('sa-animated');
    expect(!!still.querySelector('[data-arrow]')).toBe(!NO_ARROW.has(id));
  });

  it('gives every drawn id an accessible name in EN and ES', () => {
    for (const lang of ['en', 'es'] as const)
      for (const id of DRAWN) {
        const key = `anim-${id}` as keyof (typeof dictionaries)['en'];
        expect(dictionaries[lang][key].length).toBeGreaterThan(10);
      }
    renderAnim(<StepAnimation id="abdominal-thrusts" />);
    expect(screen.getByRole('img')).toHaveAccessibleName(
      /fist just above the navel/,
    );
  });

  it('uses the Spanish label for Spain', () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        country: 'ES',
        profiles: [],
        lastUsedProfileId: null,
      }),
    );
    renderAnim(<StepAnimation id="lay-on-back" />);
    expect(screen.getByRole('img')).toHaveAccessibleName(/tumbada boca arriba/);
  });

  it('adds the paused class', () => {
    const { container } = renderAnim(<StepAnimation id="recovered" paused />);
    expect(container.querySelector('svg')).toHaveClass('sa-paused');
  });

  it.each(['none', 'bogus', 'toString', ''])('renders nothing for %j', (id) => {
    const { container } = renderAnim(<StepAnimation id={id} />);
    expect(container.querySelector('svg')).toBeNull();
  });
});
