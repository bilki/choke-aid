import { protocolEntries } from '../../data/loader';
import type { ProtocolFile } from '../../data/schema';
import {
  INITIAL_CPR,
  cprBeat,
  cprBreathsDone,
  cprRate,
  createPlayer,
  type PlayerAction,
  type PlayerState,
} from './player';

function file(country: string, band: string): ProtocolFile {
  const e = protocolEntries.find(
    (x) =>
      x.result.success &&
      x.result.data.country === country &&
      x.result.data.ageBand === band,
  );
  if (!e || !e.result.success) throw new Error('missing file');
  return e.result.data;
}

const run = (
  p: ReturnType<typeof createPlayer>,
  s: PlayerState,
  ...actions: PlayerAction[]
) => actions.reduce(p.reduce, s);
/** Action answering with the option whose label matches. */
const answer = (
  p: ReturnType<typeof createPlayer>,
  s: PlayerState,
  label: RegExp,
): PlayerAction => {
  const node = p.nodes.get(s.history[s.history.length - 1]);
  if (node?.kind !== 'decision') throw new Error('not a decision');
  const option = node.options.findIndex((o) => label.test(o.label));
  if (option < 0) throw new Error(`no option ${label}`);
  return { type: 'answer', option };
};
const current = (s: PlayerState) => s.history[s.history.length - 1];

describe('player navigation', () => {
  const p = createPlayer(file('US', 'infant'));

  it('starts at the entry', () => {
    expect(p.initial(null).history).toEqual(['assess']);
  });

  it('answers decisions, goes next and back', () => {
    let s = p.initial(null);
    s = run(p, s, { type: 'answer', option: 1 });
    expect(current(s)).toBe('call-help');
    s = run(p, s, { type: 'next' });
    expect(current(s)).toBe('back-blows');
    s = run(p, s, { type: 'back' });
    expect(current(s)).toBe('call-help');
  });

  it('ignores answer on a step, next on a decision and back at the start', () => {
    const s = p.initial(null);
    expect(run(p, s, { type: 'next' })).toBe(s);
    expect(run(p, s, { type: 'back' })).toBe(s);
    expect(run(p, s, { type: 'answer', option: 99 })).toBe(s);
    const step = run(p, s, { type: 'answer', option: 1 });
    expect(run(p, step, { type: 'answer', option: 0 })).toBe(step);
  });

  it('restart goes back to the entry', () => {
    let s = p.initial(null);
    s = run(
      p,
      s,
      { type: 'answer', option: 1 },
      { type: 'next' },
      { type: 'restart' },
    );
    expect(s.history).toEqual(['assess']);
  });

  it('reaches a terminal node that has no next', () => {
    let s = p.initial(null);
    s = run(p, s, answer(p, s, /^Yes, strong/), { type: 'next' });
    s = run(p, s, answer(p, s, /^No, breathing normally/));
    expect(p.nodes.get(current(s))?.kind).toBe('terminal');
    expect(run(p, s, { type: 'next' })).toBe(s);
  });
});

describe('player auto answers', () => {
  const toQuestion = (months: number | null) => {
    const p = createPlayer(file('UK', 'older'));
    let s = p.initial(months);
    s = run(p, s, answer(p, s, /^No, cannot breathe/), { type: 'next' });
    s = run(p, s, { type: 'next' });
    s = run(p, s, answer(p, s, /limp or not responding/));
    s = run(p, s, { type: 'next' }, { type: 'next' }, { type: 'next' });
    return { p, s };
  };

  it('never puts an auto answered decision in the history', () => {
    const { p, s } = toQuestion(300);
    const auto = [...p.nodes.values()].find(
      (n) => n.kind === 'decision' && n.autoAnswer,
    );
    expect(auto).toBeDefined();
    expect(s.history).not.toContain(auto?.id);
    expect(p.nodes.get(current(s))?.kind).toBe('cpr');
    // Back lands on the step before the skipped question.
    const back = run(p, s, { type: 'back' });
    expect(back.history).toHaveLength(s.history.length - 1);
    expect(back.history).not.toContain(auto?.id);
    // Without an age the question is asked.
    const anon = toQuestion(null);
    expect(current(anon.s)).toBe(auto?.id);
  });

  it('re-resolves the first step when the age changes, keeps a started flow', () => {
    const p = createPlayer(file('US', 'infant'));
    const s0 = p.initial(null);
    expect(run(p, s0, { type: 'setAgeMonths', ageMonths: null })).toBe(s0);
    const s1 = run(p, s0, { type: 'setAgeMonths', ageMonths: 5 });
    expect(s1.ageMonths).toBe(5);
    const mid = run(p, s1, { type: 'answer', option: 1 });
    const later = run(p, mid, { type: 'setAgeMonths', ageMonths: 6 });
    expect(later.history).toEqual(mid.history);
    expect(later.ageMonths).toBe(6);
  });
});

describe('cpr counter', () => {
  it('counts 30 compressions then asks for 2 breaths (from data)', () => {
    const f = file('US', 'older');
    const node = f.graph.nodes.find((n) => n.kind === 'cpr');
    if (node?.kind !== 'cpr') throw new Error('no cpr node');
    expect([node.compressions, node.breaths]).toEqual([30, 2]);
    let c = INITIAL_CPR;
    for (let i = 1; i < node.compressions; i++) {
      c = cprBeat(c, node);
      expect(c).toEqual({ phase: 'compress', count: i, cycles: 0 });
    }
    c = cprBeat(c, node);
    expect(c).toEqual({ phase: 'breathe', count: 30, cycles: 0 });
    expect(cprBeat(c, node)).toBe(c);
    c = cprBreathsDone(c);
    expect(c).toEqual({ phase: 'compress', count: 0, cycles: 1 });
    expect(cprBreathsDone(c)).toBe(c);
  });

  it('works for 15 and 2 and for compression only', () => {
    let c = INITIAL_CPR;
    for (let i = 0; i < 15; i++)
      c = cprBeat(c, { compressions: 15, breaths: 2 });
    expect(c.phase).toBe('breathe');
    let only = INITIAL_CPR;
    for (let i = 0; i < 31; i++) {
      only = cprBeat(only, { compressions: 30, breaths: 0 });
    }
    expect(only).toEqual({ phase: 'compress', count: 1, cycles: 1 });
  });

  it('uses the midpoint of the node rate range', () => {
    expect(cprRate({ rateMin: 100, rateMax: 120 })).toBe(110);
    expect(cprRate({ rateMin: 100, rateMax: 100 })).toBe(100);
  });

  it('is part of the player state and resets on navigation', () => {
    const p = createPlayer(file('US', 'older'));
    let s = p.initial(null);
    const cprId = p.nodes.get('u-cpr') ? 'u-cpr' : '';
    expect(cprId).toBe('u-cpr');
    s = { ...s, history: [...s.history, 'u-cpr'] };
    s = run(p, s, { type: 'cprBeat' }, { type: 'cprBeat' });
    expect(s.cpr.count).toBe(2);
    s = run(p, s, { type: 'back' });
    expect(s.cpr).toEqual(INITIAL_CPR);
    // Beats on other nodes are ignored.
    expect(run(p, s, { type: 'cprBeat' })).toBe(s);
  });
});

describe('every protocol file can be completed', () => {
  it.each(
    protocolEntries
      .filter((e) => e.result.success)
      .map((e) => [e.path, e.result.data as ProtocolFile] as const),
  )('%s: the reducer reaches every node and a terminal', (_path, f) => {
    const p = createPlayer(f);
    const seen = new Set<string>();
    const queue: PlayerState[] = [p.initial(null)];
    let terminals = 0;
    while (queue.length) {
      const s = queue.pop() as PlayerState;
      const id = current(s);
      if (seen.has(id)) continue;
      seen.add(id);
      const node = p.nodes.get(id);
      if (node?.kind === 'terminal') terminals++;
      if (node?.kind === 'decision') {
        node.options.forEach((_o, option) =>
          queue.push(p.reduce(s, { type: 'answer', option })),
        );
      } else {
        queue.push(p.reduce(s, { type: 'next' }));
      }
    }
    expect(terminals).toBeGreaterThan(0);
    expect(seen.size).toBe(f.graph.nodes.length);
  });
});
