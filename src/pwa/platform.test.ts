import { isIos, isSafari, isStandalone, shouldShowIosHint } from './platform';

const IPHONE_SAFARI =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const IPHONE_CHROME =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1';
const ANDROID_CHROME =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36';
const IPAD_OS =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';

describe('platform detection', () => {
  it('detects iOS devices', () => {
    expect(isIos(IPHONE_SAFARI)).toBe(true);
    expect(isIos(IPAD_OS, 5)).toBe(true);
    expect(isIos(IPAD_OS, 0)).toBe(false);
    expect(isIos(ANDROID_CHROME)).toBe(false);
  });

  it('detects Safari but not other iOS browsers', () => {
    expect(isSafari(IPHONE_SAFARI)).toBe(true);
    expect(isSafari(IPHONE_CHROME)).toBe(false);
    expect(isSafari(ANDROID_CHROME)).toBe(false);
  });

  it('detects standalone mode', () => {
    expect(isStandalone({ standalone: true }, false)).toBe(true);
    expect(isStandalone({}, true)).toBe(true);
    expect(isStandalone({}, false)).toBe(false);
  });

  it('shows the iOS hint only for non-standalone, non-dismissed iOS Safari', () => {
    const base = {
      userAgent: IPHONE_SAFARI,
      maxTouchPoints: 5,
      standalone: false,
      dismissed: false,
    };
    expect(shouldShowIosHint(base)).toBe(true);
    expect(shouldShowIosHint({ ...base, standalone: true })).toBe(false);
    expect(shouldShowIosHint({ ...base, dismissed: true })).toBe(false);
    expect(shouldShowIosHint({ ...base, userAgent: IPHONE_CHROME })).toBe(
      false,
    );
    expect(shouldShowIosHint({ ...base, userAgent: ANDROID_CHROME })).toBe(
      false,
    );
  });
});
