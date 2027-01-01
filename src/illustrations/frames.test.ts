import { protocolEntries } from '../data/loader';
import type { ProtocolFile } from '../data/schema';
import type { AnimationId } from './ids';
import { ANIMATION_IDS } from './ids';
import { FRAME_KEYS, frameUrl, resolveFrame, type ArtRole } from './frames';

const files: ProtocolFile[] = protocolEntries.flatMap((e) =>
  e.result.success ? [e.result.data] : [],
);

interface Use {
  where: string;
  animation: AnimationId;
  nodeId: string;
  role: ArtRole;
  file: ProtocolFile;
}

/** Every place a protocol shows art: nodes, maneuver actions and setups, CPR breath phases. */
function uses(f: ProtocolFile): Use[] {
  const out: Use[] = [];
  for (const n of f.graph.nodes) {
    const add = (where: string, animation: AnimationId, role: ArtRole) =>
      out.push({ where, animation, nodeId: n.id, role, file: f });
    if (n.kind === 'maneuver') {
      for (const a of n.actions) {
        add(`${n.id}.${a.id}`, a.animation, 'action');
        a.setup?.forEach((s, i) =>
          add(`${n.id}.${a.id}.setup${i}`, s.animation, 'setup'),
        );
      }
    } else {
      add(n.id, n.animation, 'step');
      if (n.kind === 'cpr')
        add(`${n.id}.breaths`, n.breathPhase.animation, 'step');
    }
  }
  return out;
}

const all = files.flatMap(uses);

describe('illustration frame mapping', () => {
  it('covers all nine protocol files', () => {
    expect(files).toHaveLength(9);
    expect(all.length).toBeGreaterThan(100);
  });

  it('gives every use with art a frame or an explicit fallback reason', () => {
    for (const u of all) {
      const r = resolveFrame({
        animation: u.animation,
        band: u.file.ageBand,
        country: u.file.country,
        nodeId: u.nodeId,
        role: u.role,
      });
      if (r.kind === 'fallback') expect(r.reason.length).toBeGreaterThan(10);
      else expect(FRAME_KEYS).toContain(r.frame);
    }
  });

  it('handles every animation id', () => {
    for (const animation of ANIMATION_IDS)
      expect(() =>
        resolveFrame({ animation, band: 'older', country: 'US' }),
      ).not.toThrow();
  });

  it('has a frame for the core maneuver and CPR steps of every file', () => {
    for (const f of files) {
      const ours = all.filter((u) => u.file === f);
      const frames = new Set(
        ours.flatMap((u) => {
          const r = resolveFrame({
            animation: u.animation,
            band: f.ageBand,
            country: f.country,
            nodeId: u.nodeId,
            role: u.role,
          });
          return r.kind === 'frame' ? [r.frame] : [];
        }),
      );
      for (const k of ['check', 'call']) expect(frames).toContain(k);
      expect(
        frames.has('cpr-infant') || frames.has('cpr-adult'),
        `${f.country} ${f.ageBand} CPR`,
      ).toBe(true);
      expect(
        frames.has('back-blows-infant') || frames.has('back-blows-child'),
        `${f.country} ${f.ageBand} back blows`,
      ).toBe(true);
    }
  });

  it('uses the forearm hold for infant back blow setup and the blow for the action', () => {
    const base = { band: 'infant', country: 'US' } as const;
    expect(
      resolveFrame({ ...base, animation: 'back-blows-infant', role: 'setup' }),
    ).toEqual({ kind: 'frame', frame: 'forearm' });
    expect(
      resolveFrame({ ...base, animation: 'back-blows-infant', role: 'action' }),
    ).toEqual({ kind: 'frame', frame: 'back-blows-infant' });
  });

  it('never shows a baby or child the adult lowering frame', () => {
    for (const band of ['infant', 'child'] as const)
      expect(
        resolveFrame({ animation: 'lay-on-back', band, country: 'US' }).kind,
      ).toBe('fallback');
  });

  it('ships both theme files of every frame key', () => {
    for (const key of FRAME_KEYS)
      for (const theme of ['light', 'dark'] as const)
        expect(frameUrl(key, theme), `${key}-${theme}`).toBeTruthy();
  });

  it('uses every frame key somewhere (repeat is Guide only)', () => {
    const used = new Set<string>(['repeat']);
    for (const u of all) {
      const r = resolveFrame({
        animation: u.animation,
        band: u.file.ageBand,
        country: u.file.country,
        nodeId: u.nodeId,
        role: u.role,
      });
      if (r.kind === 'frame') used.add(r.frame);
    }
    for (const key of FRAME_KEYS) expect(used.has(key), key).toBe(true);
  });
});
