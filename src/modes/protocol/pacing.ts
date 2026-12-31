/**
 * Pacing constants of the hands free screens.
 *
 * These are counting aids, not clinical rates. No source read gives a pace for
 * back blows or thrusts, or a length for the breath phase of CPR
 * (docs/research/time-limits.md, METHODOLOGY questions M27 and M32). They only
 * set how fast the screen counts and how long it waits. Change them here and
 * nowhere else. The compression tick is not here: it comes from the node's
 * `rateMin` and `rateMax` (see `cprRate` in player.ts).
 */

/** Milliseconds between two counted repetitions of a back blow or thrust. */
export const COUNT_INTERVAL_MS = 2000;

/**
 * Milliseconds a setup (positioning) step stays when the voice is muted or its
 * clip is not available. With voice, the setup ends when the clip ends.
 */
export const SETUP_HOLD_MS = 5000;

/**
 * Milliseconds of the CPR breath phase (2 one-second breaths and repositioning).
 * Kept well under the 10 second pause ceiling the US sources give.
 */
export const BREATH_PHASE_MS = 5000;

/**
 * Longest the breath phase of CPR lasts, even when the voice is still talking.
 * Same 10 second ceiling as above. A clip that is still playing then finishes
 * over the first compressions rather than being cut.
 */
export const BREATH_MAX_MS = 10000;

/**
 * Longest a clip may play on a loop or CPR screen before the screen stops it
 * and goes on, so a stuck audio element can never stop the loop. Longer than
 * any real clip. CPR does not wait this long to start: see CPR_START_MAX_MS.
 */
export const VOICE_WAIT_MAX_MS = 20000;

/**
 * Longest CPR waits for its opening voice clip before the compressions and
 * their ticks start. A slow, stalled or blocked clip must not delay chest
 * compressions. A clip that is still playing then goes on over the first
 * ticks (they turn soft) and ends by itself or at the next phase change.
 */
export const CPR_START_MAX_MS = 3000;

/** Milliseconds between two updates of the elapsed time shown on a loop. */
export const ELAPSED_INTERVAL_MS = 1000;
