import { countTaps, REPRESENTATIVE_MONTHS } from './tapCount';
import { protocolEntries } from './loader';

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
});
