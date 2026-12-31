import { protocolEntries } from '../../data/loader';
import type { ProtocolFile } from '../../data/schema';
import {
  INITIAL_CPR,
  cprBeat,
  cprRate,
  cprTick,
  createPlayer,
  loopAdvance,
  loopStart,
  loopTick,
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
    expect(p.initial({ ageMonths: null }).history).toEqual(['assess']);
  });

  it('answers decisions, goes next and back', () => {
    let s = p.initial({ ageMonths: null });
    s = run(p, s, { type: 'answer', option: 1 });
    expect(current(s)).toBe('call-help');
    s = run(p, s, { type: 'next' });
    expect(current(s)).toBe('maneuver');
    s = run(p, s, { type: 'back' });
    expect(current(s)).toBe('call-help');
  });

  it('ignores answer on a step, next on a decision and back at the start', () => {
    const s = p.initial({ ageMonths: null });
    expect(run(p, s, { type: 'next' })).toBe(s);
    expect(run(p, s, { type: 'back' })).toBe(s);
    expect(run(p, s, { type: 'answer', option: 99 })).toBe(s);
    const step = run(p, s, { type: 'answer', option: 1 });
    expect(run(p, step, { type: 'answer', option: 0 })).toBe(step);
  });

  it('restart goes back to the entry', () => {
    let s = p.initial({ ageMonths: null });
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
    let s = p.initial({ ageMonths: null });
    s = run(p, s, answer(p, s, /^Yes, strong/), { type: 'next' });
    s = run(p, s, answer(p, s, /^No, breathing normally/));
    expect(p.nodes.get(current(s))?.kind).toBe('terminal');
    expect(run(p, s, { type: 'next' })).toBe(s);
  });
});

describe('player auto answers', () => {
  const toQuestion = (months: number | null) => {
    const p = createPlayer(file('UK', 'older'));
    let s = p.initial({ ageMonths: months });
    s = run(p, s, answer(p, s, /^No, silent/), { type: 'next' });
    s = run(p, s, { type: 'next' }, { type: 'exit', exit: 'unresponsive' });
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

  it('freezes the age for the run (no age change action)', () => {
    const p = createPlayer(file('UK', 'older'));
    const s = p.initial({ ageMonths: 300 });
    expect(s.ageMonths).toBe(300);
    expect(run(p, s, { type: 'restart' }).ageMonths).toBe(300);
  });
});

/** Small graph: s1 (always) -> call (can-call) -> shout (cannot-call) -> s2 -> end. */
function whenFile(): ProtocolFile {
  const base = { spoken: 'x', animation: 'none', sourceRefs: [0] } as const;
  const step = (id: string, next: string, when?: 'can-call' | 'cannot-call') =>
    ({ ...base, id, kind: 'step', text: id, next, when }) as const;
  return {
    graph: {
      entry: 'call',
      nodes: [
        step('call', 'shout', 'can-call'),
        step('shout', 'step2', 'cannot-call'),
        step('step2', 'alone', undefined),
        step('alone', 'end', 'cannot-call'),
        {
          ...base,
          id: 'end',
          kind: 'terminal',
          text: 'end',
          outcome: 'recovered',
        },
      ],
    },
  } as unknown as ProtocolFile;
}

describe('player phone precondition (when)', () => {
  const p = createPlayer(whenFile());

  it('defaults to can call and shows can-call steps, skipping cannot-call', () => {
    let s = p.initial({ ageMonths: null });
    expect(s.canCall).toBe(true);
    expect(s.history).toEqual(['call']);
    s = run(p, s, { type: 'next' });
    expect(s.history).toEqual(['call', 'step2']);
    s = run(p, s, { type: 'next' });
    expect(current(s)).toBe('end');
    expect(s.history).not.toContain('shout');
    expect(s.history).not.toContain('alone');
  });

  it('with no phone skips can-call steps at entry and shows cannot-call ones', () => {
    let s = p.initial({ ageMonths: null, canCall: false });
    expect(s.canCall).toBe(false);
    expect(s.history).toEqual(['shout']);
    s = run(p, s, { type: 'next' }, { type: 'next' });
    expect(s.history).toEqual(['shout', 'step2', 'alone']);
    s = run(p, s, { type: 'next' });
    expect(current(s)).toBe('end');
  });

  it('upcoming resolves through skipped steps', () => {
    const can = p.initial({ ageMonths: null });
    expect(p.upcoming(can)).toEqual(['step2']);
    const no = p.initial({ ageMonths: null, canCall: false });
    expect(p.upcoming(no)).toEqual(['step2']);
    expect(p.upcoming(run(p, no, { type: 'next' }, { type: 'next' }))).toEqual([
      'end',
    ]);
  });

  it('Back after a skip lands on the previous shown step', () => {
    let s = p.initial({ ageMonths: null });
    s = run(p, s, { type: 'next' }, { type: 'next' });
    expect(current(s)).toBe('end');
    s = run(p, s, { type: 'back' });
    expect(current(s)).toBe('step2');
    s = run(p, s, { type: 'back' });
    expect(current(s)).toBe('call');
    expect(run(p, s, { type: 'back' })).toBe(s);
  });

  it('restart keeps the run options', () => {
    const q = createPlayer(whenFile());
    let s = q.initial({ ageMonths: 7, canCall: false });
    s = run(q, s, { type: 'next' }, { type: 'restart' });
    expect(s.canCall).toBe(false);
    expect(s.ageMonths).toBe(7);
    expect(s.history).toEqual(['shout']);
  });
});

describe('cpr counter', () => {
  it('counts the node compressions (30 in the data) and stops there', () => {
    const f = file('US', 'older');
    const node = f.graph.nodes.find((n) => n.kind === 'cpr');
    if (node?.kind !== 'cpr') throw new Error('no cpr node');
    expect([node.compressions, node.breaths]).toEqual([30, 2]);
    let c = INITIAL_CPR;
    for (let i = 1; i <= node.compressions; i++) {
      c = cprBeat(c, node);
      expect(c).toMatchObject({ count: i, phase: 'compressions' });
    }
    expect(cprBeat(c, node)).toBe(c);
  });

  it('uses the midpoint of the node rate range', () => {
    expect(cprRate({ rateMin: 100, rateMax: 120 })).toBe(110);
    expect(cprRate({ rateMin: 100, rateMax: 100 })).toBe(100);
  });

  it('is part of the player state and resets on navigation', () => {
    const p = createPlayer(file('US', 'older'));
    let s = p.initial({ ageMonths: null });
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
    const all = new Set<string>();
    for (const canCall of [true, false]) {
      const seen = new Set<string>();
      const queue: PlayerState[] = [p.initial({ ageMonths: null, canCall })];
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
        } else if (node?.kind === 'maneuver' || node?.kind === 'cpr') {
          for (const exit of Object.keys(node.exits)) {
            queue.push(
              p.reduce(s, {
                type: 'exit',
                exit: exit as 'recovered' | 'unresponsive' | 'helpArrives',
              }),
            );
          }
        } else {
          queue.push(p.reduce(s, { type: 'next' }));
        }
      }
      expect(terminals).toBeGreaterThan(0);
      for (const id of seen) {
        const n = p.nodes.get(id);
        // A step is never shown for the other phone answer.
        if (n?.kind === 'step' && n.when) {
          expect(n.when).toBe(canCall ? 'can-call' : 'cannot-call');
        }
        all.add(id);
      }
    }
    expect(all.size).toBe(f.graph.nodes.length);
  });
});

/** Run to a node by id with exits and next, from the entry of a real file. */
function toNode(s: PlayerState, id: string): PlayerState {
  return { ...s, history: [...s.history, id] };
}

describe('maneuver loop state machine', () => {
  const f = file('UK', 'infant');
  const p = createPlayer(f);
  const node = f.graph.nodes.find((n) => n.kind === 'maneuver');
  if (node?.kind !== 'maneuver') throw new Error('no maneuver node');
  const fresh = () => {
    let s = p.initial({ ageMonths: null });
    s = run(p, s, answer(p, s, /^No, silent/));
    return run(p, s, { type: 'next' });
  };

  it('starts on the setup of the first action with cycle 1', () => {
    const s = fresh();
    expect(current(s)).toBe('maneuver');
    expect(s.loop).toEqual({
      actionIndex: 0,
      step: 'setup',
      setupIndex: 0,
      repetition: 0,
      cycle: 1,
    });
    expect(loopStart(node)).toEqual(s.loop);
  });

  it('walks setup, counting, the next action and wraps with a new cycle', () => {
    const [first, second] = node.actions;
    let l = loopStart(node);
    // setup items of the first action, then counting
    for (let i = 1; i < (first.setup?.length ?? 0); i++) {
      l = loopAdvance(l, node);
      expect(l).toMatchObject({ step: 'setup', setupIndex: i });
    }
    l = loopAdvance(l, node);
    expect(l).toMatchObject({ actionIndex: 0, step: 'count', repetition: 0 });
    for (let i = 1; i <= first.count; i++) {
      l = loopTick(l, node);
      expect(l.repetition).toBe(i);
    }
    // Counting stops at the count until the loop advances.
    expect(loopTick(l, node)).toBe(l);
    l = loopAdvance(l, node);
    expect(l).toMatchObject({ actionIndex: 1, cycle: 1, repetition: 0 });
    expect(l.step).toBe(second.setup?.length ? 'setup' : 'count');
    // Through the second action: back to the first with cycle 2.
    for (let i = 0; i < 20 && l.cycle === 1; i++) {
      l = loopAdvance(l, node);
      l = loopTick(l, node);
    }
    expect(l).toMatchObject({ actionIndex: 0, cycle: 2 });
  });

  it('ignores ticks while in a setup step', () => {
    const l = loopStart(node);
    expect(loopTick(l, node)).toBe(l);
  });

  it('with no input but ticks the loop never leaves the node', () => {
    let s = fresh();
    for (let i = 0; i < 5000; i++) {
      s = run(
        p,
        s,
        { type: 'loopTick' },
        { type: 'loopAdvance' },
        { type: 'elapse', ms: 2000 },
      );
    }
    expect(current(s)).toBe('maneuver');
    expect(s.loop?.cycle).toBeGreaterThan(100);
    expect(s.elapsedMs).toBe(5000 * 2000);
    // No taps happened: nothing but exits moves on, not even next or answer.
    expect(run(p, s, { type: 'next' })).toBe(s);
    expect(run(p, s, { type: 'answer', option: 0 })).toBe(s);
    expect(run(p, s, { type: 'cprTick' })).toBe(s);
  });

  it('leaves only by its exits: recovered and unresponsive', () => {
    const s = fresh();
    expect(current(run(p, s, { type: 'exit', exit: 'recovered' }))).toBe(
      'recovered',
    );
    expect(current(run(p, s, { type: 'exit', exit: 'unresponsive' }))).toBe(
      'u-lay',
    );
    // Exits the node does not have are ignored.
    expect(run(p, s, { type: 'exit', exit: 'helpArrives' })).toBe(s);
  });

  it('Back from the first step after a loop returns to the loop, fresh', () => {
    let s = fresh();
    s = run(p, s, { type: 'loopAdvance' }, { type: 'elapse', ms: 500 });
    const out = run(p, s, { type: 'exit', exit: 'unresponsive' });
    const back = run(p, out, { type: 'back' });
    expect(current(back)).toBe('maneuver');
    expect(back.loop).toEqual(loopStart(node));
    expect(back.elapsedMs).toBe(0);
    // Back from the loop goes to the previous non loop step.
    expect(current(run(p, back, { type: 'back' }))).toBe('call-help');
    // Restart keeps the run options and drops the loop.
    const again = run(p, s, { type: 'restart' });
    expect(again.loop).toBeNull();
  });

  it('loop actions are ignored on other nodes', () => {
    const s = p.initial({ ageMonths: null });
    expect(run(p, s, { type: 'loopTick' })).toBe(s);
    expect(run(p, s, { type: 'loopAdvance' })).toBe(s);
    expect(run(p, s, { type: 'exit', exit: 'recovered' })).toBe(s);
    expect(run(p, s, { type: 'elapse', ms: 100 })).toBe(s);
  });
});

describe('automatic CPR state machine', () => {
  const f = file('UK', 'child');
  const p = createPlayer(f);
  const node = f.graph.nodes.find((n) => n.kind === 'cpr');
  if (node?.kind !== 'cpr') throw new Error('no cpr node');
  const atCpr = (canCall: boolean) =>
    toNode(p.initial({ ageMonths: null, canCall }), 'u-cpr');

  it('runs 30 compressions, then breaths, then 30 again with a new cycle', () => {
    let c = INITIAL_CPR;
    for (let i = 1; i <= 30; i++) {
      c = cprTick(c, node, 0, true);
      expect(c).toMatchObject({ count: i, phase: 'compressions', cycle: 1 });
    }
    c = cprTick(c, node, 0, true);
    expect(c).toMatchObject({ count: 30, phase: 'breaths', cycle: 1 });
    c = cprTick(c, node, 0, true);
    expect(c).toMatchObject({ count: 0, phase: 'compressions', cycle: 2 });
    for (let i = 0; i < 31; i++) c = cprTick(c, node, 0, true);
    expect(c).toMatchObject({ phase: 'breaths', cycle: 2 });
  });

  it('never leaves the node on ticks and time alone', () => {
    let s = atCpr(true);
    for (let i = 0; i < 3000; i++) {
      s = run(p, s, { type: 'cprTick' }, { type: 'elapse', ms: 545 });
    }
    expect(current(s)).toBe('u-cpr');
    expect(s.cpr.cycle).toBeGreaterThan(80);
    expect(run(p, s, { type: 'next' })).toBe(s);
    expect(run(p, s, { type: 'loopTick' })).toBe(s);
  });

  it('exits to recovered or the emergency services only', () => {
    const s = atCpr(true);
    expect(current(run(p, s, { type: 'exit', exit: 'recovered' }))).toBe(
      'recovered',
    );
    expect(current(run(p, s, { type: 'exit', exit: 'helpArrives' }))).toBe(
      'emergency-services',
    );
    expect(run(p, s, { type: 'exit', exit: 'unresponsive' })).toBe(s);
  });

  it('shows the 1 minute cue once, at a phase change, only without a phone', () => {
    expect(node.cue?.afterSeconds).toBe(60);
    const ticks = (s: PlayerState, n: number, ms: number) => {
      for (let i = 0; i < n; i++) {
        s = run(p, s, { type: 'cprTick' }, { type: 'elapse', ms });
      }
      return s;
    };
    // Before 60 s the phase change does not set the cue.
    let no = ticks(atCpr(false), 31, 1000);
    expect(no.cpr.phase).toBe('breaths');
    expect(no.cpr.cueDue).toBe(false);
    // Past 60 s the next phase change sets it, and it stays set.
    no = ticks(no, 1, 1000);
    no = ticks(no, 31, 1000);
    expect(no.elapsedMs).toBeGreaterThan(60000);
    expect(no.cpr.cueDue).toBe(true);
    no = ticks(no, 40, 1000);
    expect(no.cpr.cueDue).toBe(true);
    // The run goes on: the cue starts nothing.
    expect(current(no)).toBe('u-cpr');
    // With a phone it never shows.
    const can = ticks(atCpr(true), 100, 1000);
    expect(can.cpr.cueDue).toBe(false);
  });

  it('the US files time the cue at 2 minutes, from the data', () => {
    for (const band of ['infant', 'child'] as const) {
      const us = file('US', band);
      const un = us.graph.nodes.find((n) => n.kind === 'cpr');
      if (un?.kind !== 'cpr') throw new Error('no cpr node');
      expect(un.cue?.afterSeconds).toBe(120);
      let c = INITIAL_CPR;
      const tick = (ms: number, n: number) => {
        for (let i = 0; i < n; i++) c = cprTick(c, un, ms, false);
      };
      // One minute is not enough in the US files, 2 minutes is.
      tick(60_000, 31);
      expect(c).toMatchObject({ phase: 'breaths', cueDue: false });
      tick(119_999, 32);
      expect(c.cueDue).toBe(false);
      tick(120_000, 32);
      expect(c.cueDue).toBe(true);
    }
  });

  it('adult files have no cue', () => {
    const older = file('US', 'older').graph.nodes.find((n) => n.kind === 'cpr');
    expect(older?.kind === 'cpr' && older.cue).toBeFalsy();
  });

  it('time passing on other nodes is ignored', () => {
    const s = p.initial({ ageMonths: null });
    expect(run(p, s, { type: 'cprTick' })).toBe(s);
    expect(run(p, s, { type: 'elapse', ms: 10 })).toBe(s);
  });
});
