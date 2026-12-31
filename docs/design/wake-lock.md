# Screen wake lock

> **Content pending clinician review.** Nothing here is verified medical guidance.

Code: `src/modes/protocol/useWakeLock.ts`, used once in `ProtocolView.tsx`. Tests: `useWakeLock.test.tsx` (mocked `navigator.wakeLock`).

## Why

The choking loop and CPR run for minutes with no taps. A phone that dims and locks its screen in the middle of a loop would hide the counter and the exit buttons. The loop is the one place where nobody touches the screen on purpose.

## Behaviour

- The lock is requested with `navigator.wakeLock.request('screen')` from the Start tap until the run ends (Start over, leaving the Protocol screen). It is held on every protocol screen of the run, not only on the loops, so a step that waits for the voice does not dim either.
- The browser drops the lock when the page is hidden. The hook listens to `visibilitychange` and asks again when the page is visible and the lock is gone (back from the dialer, from another app, after unlocking the phone).
- The lock is released when the run ends or the component unmounts.
- Unsupported browsers (no `navigator.wakeLock`), a denied request, a low battery refusal and any thrown error are ignored. The lock is a convenience, never a requirement. The app does not show an error, and the text and buttons work as before.
- No fallback video or audio trick is used. Those keep the screen on by playing hidden media, drain the battery and fight with the voice, so a browser without the API simply lets the OS dim the screen. Tapping anywhere wakes it, and the emergency bar and exit buttons are one tap away.

## Platform notes (not testable here)

| Platform                     | Support             | Notes                                                                                                                                                                                                            |
| ---------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Android, Chrome and Edge     | Supported           | Needs a secure context (HTTPS, as on GitHub Pages) and a visible page. Battery saver can refuse the request.                                                                                                     |
| iOS and iPadOS, Safari       | Supported from 16.4 | Before 16.4 the API does not exist and the screen follows the auto lock setting. Reports say the lock did not work in an installed home screen app on some iOS versions. Not checked, so test the installed app. |
| Desktop Chrome, Edge, Safari | Supported           | Only relevant for testing.                                                                                                                                                                                       |
| Other browsers               | Not checked         | Without the API the OS dims the screen as usual.                                                                                                                                                                 |

The headless Chromium of the e2e suite has no screen to keep awake, so the e2e suite does not check the lock. The unit tests mock the API and cover: request while active and release on unmount, nothing while inactive, a second request after `visibilitychange`, no API, a refused request or failing release, and a lock that arrives after the screen was left.

## Manual release check

On a real iPhone (Safari tab and home screen app) and on an Android phone: start a run, leave the phone untouched for longer than the auto lock time, and check the screen stays on. Then switch to another app and back, and check it stays on again. Place a call through the emergency bar, come back, and check the same.
