export function isIos(userAgent: string, maxTouchPoints = 0): boolean {
  if (/iPhone|iPad|iPod/.test(userAgent)) return true;
  // iPadOS 13+ reports as Macintosh with touch support.
  return /Macintosh/.test(userAgent) && maxTouchPoints > 1;
}

export function isSafari(userAgent: string): boolean {
  return (
    /Safari/.test(userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome|Android/.test(userAgent)
  );
}

export function isStandalone(
  nav: { standalone?: boolean },
  matchesStandalone: boolean,
): boolean {
  return nav.standalone === true || matchesStandalone;
}

export function shouldShowIosHint(opts: {
  userAgent: string;
  maxTouchPoints: number;
  standalone: boolean;
  dismissed: boolean;
}): boolean {
  return (
    !opts.dismissed &&
    !opts.standalone &&
    isIos(opts.userAgent, opts.maxTouchPoints) &&
    isSafari(opts.userAgent)
  );
}
