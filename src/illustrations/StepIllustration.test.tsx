import { render } from '@testing-library/react';
import { StoreProvider } from '../storage/store';
import { dictionaries } from '../i18n/dictionary';
import { StepIllustration } from './StepIllustration';

const renderArt = (ui: React.ReactElement) =>
  render(<StoreProvider>{ui}</StoreProvider>);

describe('StepIllustration', () => {
  it('shows the frame with a descriptive alt text, and a dark source', () => {
    const { container } = renderArt(
      <StepIllustration
        animation="abdominal-thrusts"
        band="older"
        country="US"
        role="action"
      />,
    );
    const pic = container.querySelector('picture')!;
    expect(pic).toHaveAttribute('data-frame', 'abdominal-thrusts');
    const img = pic.querySelector('img')!;
    expect(img.getAttribute('src')).toMatch(/abdominal-thrusts-light.*\.webp$/);
    expect(img.alt).toBe(dictionaries.en['frame-abdominal-thrusts']);
    expect(img.alt.length).toBeGreaterThan(20);
    expect(pic.querySelector('source')).toHaveAttribute(
      'media',
      '(prefers-color-scheme: dark)',
    );
    expect(pic.querySelector('source')!.getAttribute('srcset')).toMatch(
      /abdominal-thrusts-dark/,
    );
  });

  it('uses the setup frame for a positioning step', () => {
    const { container } = renderArt(
      <StepIllustration
        animation="back-blows-infant"
        band="infant"
        country="US"
        role="setup"
      />,
    );
    expect(container.querySelector('picture')).toHaveAttribute(
      'data-frame',
      'forearm',
    );
  });

  it.each([
    ['none', 'step'],
    ['chest-thrusts-adult', 'step'],
    ['recovered', 'step'],
  ] as const)('renders nothing for the fallback %s', (animation, role) => {
    const { container } = renderArt(
      <StepIllustration
        animation={animation}
        band="older"
        country="US"
        role={role}
      />,
    );
    expect(container.querySelector('picture, img')).toBeNull();
    expect(container.textContent).toBe('');
  });

  it('shows the supine frame for a node that reuses it', () => {
    const { container } = renderArt(
      <StepIllustration
        animation="call-emergency"
        nodeId="u-alone"
        band="infant"
        country="US"
      />,
    );
    expect(container.querySelector('picture')).toHaveAttribute(
      'data-frame',
      'cpr-infant',
    );
  });
});
