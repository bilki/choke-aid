import { COUNTRIES } from '../domain/countries';
import { loadProtocol, protocolEntries } from './loader';
import { PROTOCOL_AGE_GROUPS, ProtocolFileSchema } from './schema';

describe('protocol data', () => {
  it('bundles at least one file and all files validate', () => {
    expect(protocolEntries.length).toBeGreaterThan(0);
    for (const e of protocolEntries) {
      expect(e.result.success, `${e.path} must validate`).toBe(true);
    }
  });

  it('the US infant file is flagged as placeholder', () => {
    const r = loadProtocol('US', 'infant');
    expect(r.status).toBe('ok');
    if (r.status === 'ok') {
      expect(r.file.status).toBe('placeholder');
      expect(r.file.steps.length).toBeGreaterThanOrEqual(4);
      expect(r.file.steps.length).toBeLessThanOrEqual(6);
    }
  });

  it('returns unavailable for every other country and band combination', () => {
    for (const c of COUNTRIES) {
      for (const g of PROTOCOL_AGE_GROUPS) {
        if (c === 'US' && g === 'infant') continue;
        expect(loadProtocol(c, g).status).toBe('unavailable');
      }
    }
  });

  it('rejects broken files', () => {
    const good = protocolEntries[0].result;
    if (!good.success) throw new Error('fixture invalid');
    const bad = {
      ...good.data,
      steps: [
        {
          id: 'a',
          text: 'x',
          type: 'question',
          options: [{ label: 'go', next: 'missing' }],
          sourceRefs: [9],
        },
      ],
    };
    expect(ProtocolFileSchema.safeParse(bad).success).toBe(false);
    expect(
      ProtocolFileSchema.safeParse({ ...good.data, status: 'final' }).success,
    ).toBe(false);
  });

  it('invalid entries are skipped by the loader', () => {
    const invalid = ProtocolFileSchema.safeParse({});
    expect(
      loadProtocol('US', 'infant', [{ path: 'x', result: invalid }]).status,
    ).toBe('unavailable');
  });
});
