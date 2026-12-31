import { countTaps, REPRESENTATIVE_MONTHS } from './tapCount';
import { protocolEntries } from './loader';

/** Each cell is [CPR path, Out path]. Order: profile can call, profile cannot call, anonymous can call, anonymous cannot call. */
type Row = [number, number][];

/** Before the maneuver loops (main, 4944899). See docs/design/tap-count.md. */
const BEFORE: Record<string, Row> = {
  'US infant': [
    [14, 6],
    [15, 6],
    [14, 6],
    [15, 6],
  ],
  'US child': [
    [14, 6],
    [15, 6],
    [14, 6],
    [15, 6],
  ],
  'US older': [
    [11, 6],
    [11, 6],
    [11, 6],
    [11, 6],
  ],
  'UK infant': [
    [14, 6],
    [15, 6],
    [14, 6],
    [15, 6],
  ],
  'UK child': [
    [14, 6],
    [15, 6],
    [14, 6],
    [15, 6],
  ],
  'UK older': [
    [14, 6],
    [14, 6],
    [13, 6],
    [13, 6],
  ],
  'ES infant': [
    [14, 6],
    [15, 6],
    [14, 6],
    [15, 6],
  ],
  'ES child': [
    [14, 6],
    [15, 6],
    [14, 6],
    [15, 6],
  ],
  'ES older': [
    [14, 6],
    [14, 6],
    [13, 6],
    [13, 6],
  ],
};

/**
 * Regression ceiling: the minimal taps must not grow past these numbers
 * (maneuver loops and automatic CPR, docs/design/tap-count.md "After").
 * Lower the numbers when a change removes taps.
 */
const AFTER: Record<string, Row> = {
  'US infant': [
    [10, 4],
    [11, 4],
    [10, 4],
    [11, 4],
  ],
  'US child': [
    [10, 4],
    [11, 4],
    [10, 4],
    [11, 4],
  ],
  'US older': [
    [8, 5],
    [8, 5],
    [8, 5],
    [8, 5],
  ],
  'UK infant': [
    [10, 4],
    [11, 4],
    [10, 4],
    [11, 4],
  ],
  'UK child': [
    [10, 4],
    [11, 4],
    [10, 4],
    [11, 4],
  ],
  'UK older': [
    [10, 4],
    [10, 4],
    [9, 4],
    [9, 4],
  ],
  'ES infant': [
    [10, 4],
    [11, 4],
    [10, 4],
    [11, 4],
  ],
  'ES child': [
    [10, 4],
    [11, 4],
    [10, 4],
    [11, 4],
  ],
  'ES older': [
    [11, 5],
    [11, 5],
    [10, 5],
    [10, 5],
  ],
};

describe('countTaps', () => {
  it('finds a finite tap count for every file and phone answer', () => {
    for (const e of protocolEntries) {
      if (!e.result.success) continue;
      const file = e.result.data;
      for (const canCall of [true, false]) {
        const t = countTaps(file, {
          ageMonths: REPRESENTATIVE_MONTHS[file.ageBand],
          canCall,
        });
        expect(t.cpr, e.path).toBeGreaterThan(0);
        expect(t.recovered, e.path).toBeGreaterThan(0);
      }
    }
  });

  it('never needs more taps than the recorded After numbers, and fewer than Before', () => {
    const months = REPRESENTATIVE_MONTHS;
    for (const e of protocolEntries) {
      if (!e.result.success) continue;
      const f = e.result.data;
      const name = `${f.country} ${f.ageBand}`;
      const runs = [
        { ageMonths: months[f.ageBand], canCall: true },
        { ageMonths: months[f.ageBand], canCall: false },
        { ageMonths: null, canCall: true },
        { ageMonths: null, canCall: false },
      ];
      runs.forEach((run, i) => {
        const t = countTaps(f, run);
        const where = `${name} run ${i}`;
        expect(t.cpr, `${where} CPR`).toBeLessThanOrEqual(AFTER[name][i][0]);
        expect(t.recovered, `${where} Out`).toBeLessThanOrEqual(
          AFTER[name][i][1],
        );
        expect(t.cpr, `${where} CPR`).toBeLessThan(BEFORE[name][i][0]);
        expect(t.recovered, `${where} Out`).toBeLessThan(BEFORE[name][i][1]);
      });
    }
  });
});
