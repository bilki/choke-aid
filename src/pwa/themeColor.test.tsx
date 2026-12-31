import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EMERGENCY_COLOR, useThemeColor } from './themeColor';

function Probe({ emergency }: { emergency: boolean }) {
  useThemeColor(emergency);
  return null;
}

const colors = () =>
  [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')]
    .map((m) => m.content)
    .join(',');

describe('useThemeColor', () => {
  beforeEach(() => {
    document.head.innerHTML =
      '<meta name="theme-color" content="#f2f2f7" media="(prefers-color-scheme: light)">' +
      '<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">';
  });
  afterEach(() => {
    document.head.innerHTML = '';
  });

  it('paints every theme-color red on the protocol and restores them after', () => {
    const { rerender, unmount } = render(<Probe emergency={false} />);
    expect(colors()).toBe('#f2f2f7,#000000');
    rerender(<Probe emergency />);
    expect(colors()).toBe(`${EMERGENCY_COLOR},${EMERGENCY_COLOR}`);
    rerender(<Probe emergency={false} />);
    expect(colors()).toBe('#f2f2f7,#000000');
    unmount();
  });
});
