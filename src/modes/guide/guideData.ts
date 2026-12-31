import {
  protocolEntries,
  loadProtocol,
  isPendingReview,
  type ProtocolEntry,
} from '../../data/loader';
import type {
  CprNode,
  ManeuverNode,
  ProtocolAgeGroup,
  ProtocolFile,
  ProtocolNode,
  StepWhen,
} from '../../data/schema';
import { emergencyNumberFor, type Country } from '../../domain/countries';
import { COUNT_INTERVAL_MS } from '../protocol/pacing';

/**
 * Data of the Guide screen, derived from the protocol JSON of a country and
 * age group. Every medical string in it is copied from that JSON (the node and
 * action `text` and `note` fields, `caution`, `depth`, the source list) in the
 * country's language. The only other values are the emergency number from
 * `countries.ts` and the counting interval from `pacing.ts`. The UI adds its own
 * labels (section titles, kind names) from the dictionary and must not add
 * medical text of its own.
 */

/** What a step asks the reader to do. The UI picks the artwork from this. */
export type GuideStepKind =
  | 'call'
  | 'shout'
  | 'backBlows'
  | 'chestThrusts'
  | 'abdominalThrusts'
  | 'lay'
  | 'aed'
  | 'loneRescuer'
  | 'lookMouth'
  | 'openAirway'
  | 'rescueBreaths'
  | 'cpr';

/** `choking` steps are for a person who is awake. `unresponsive` ones follow when they are not. */
export type GuidePhase = 'choking' | 'unresponsive';

/** A question of the protocol and the answer under which a step applies. */
export interface GuideCondition {
  question: string;
  answer: string;
}

export interface GuideStep {
  /** Stable id: the node id, or `node.action` for a maneuver action. */
  id: string;
  kind: GuideStepKind;
  phase: GuidePhase;
  text: string;
  note?: string;
  /** Repetitions per pass for back blows and thrusts. */
  count?: number;
  /** Positioning lines of the action, as the Protocol screen shows them before the repetitions. */
  setup?: { text: string; note?: string }[];
  /** Only for a run where the user can (or cannot) call. */
  when?: StepWhen;
  /** Only when the answer applies (thrust choice in the older band, under 18 breaths). */
  condition?: GuideCondition;
  /** Animation id the protocol uses for this step, so the UI can reuse the scene. */
  animation: string;
  /** Indexes into `GuideData.sources`' `index` field. */
  sourceRefs: number[];
}

export interface GuideSigns {
  /** The question that tells the two cases apart. */
  question: string;
  /** Mild: the answer label and the advice text of the protocol. */
  mild: { answer: string; text: string; note?: string };
  /** Severe: the answer label and the question that tells it is getting worse. */
  severe: { answer: string; worsening: string; worseningAnswer: string };
  sourceRefs: number[];
}

export interface GuideRhythm {
  compressions: number;
  breaths: number;
  rateMin: number;
  rateMax: number;
  depth: string;
  cprText: string;
  cprNote?: string;
  breathPhaseText: string;
  /** Stop rule shown with the compressions. */
  caution?: string;
  breathCaution?: string;
  /** Back blows and thrusts of one pass, in order, as in the maneuver loop. */
  loop: { kind: GuideStepKind; count: number }[];
  /** Milliseconds between two counted repetitions on the Protocol screen (a counting aid). */
  countIntervalMs: number;
  sourceRefs: number[];
}

export interface GuideDont {
  id: string;
  /** The step the sentence belongs to, when it makes no sense alone ("Do not fetch it yourself."). */
  context?: string;
  text: string;
  sourceRefs: number[];
}

/** Things that differ by country, with the text taken from that country's file. */
export type GuideCountryNoteId =
  'emergencyNumber' | 'callExtra' | 'depth' | 'loneRescuer' | 'under18';

export interface GuideCountryNote {
  id: GuideCountryNoteId;
  /** For `emergencyNumber` the number from countries.ts, otherwise text from the JSON. */
  text: string;
  sourceRefs: number[];
}

export interface GuideSource {
  /** Index in the protocol file's source list. */
  index: number;
  title: string;
  url: string;
  publisher: string;
  issuer: string;
}

export interface GuideData {
  country: Country;
  band: ProtocolAgeGroup;
  emergencyNumber: string;
  /** The protocol's title for this country and band. */
  title: string;
  contentVersion: string;
  contentDate: string;
  /** True while the content has not been reviewed by a clinician. */
  pendingReview: boolean;
  signs: GuideSigns;
  steps: GuideStep[];
  rhythm: GuideRhythm;
  donts: GuideDont[];
  countryNotes: GuideCountryNote[];
  /** Sources cited by the content above, in file order. */
  sources: GuideSource[];
}

const ACTION_KINDS: Record<string, GuideStepKind | undefined> = {
  'back-blows': 'backBlows',
  'chest-thrusts': 'chestThrusts',
  'abdominal-thrusts': 'abdominalThrusts',
};

/**
 * Nodes and actions whose `note` or `caution` is a warning. Listed by id so no
 * language specific wording is matched. Missing ones are skipped. Not every
 * item is a prohibition, so the section is titled "Take care".
 */
const DONT_NODE_NOTES = ['cough-watch', 'call-help', 'u-aed', 'u-look'];
/** Notes that need their step text in front to be understood. */
const DONT_WITH_CONTEXT = ['u-aed'];
const DONT_ACTION_NOTES = ['chest-thrusts', 'abdominal-thrusts'];

function nodeOf(file: ProtocolFile, id: string): ProtocolNode | undefined {
  return file.graph.nodes.find((n) => n.id === id);
}

function stepNode(file: ProtocolFile, id: string) {
  const n = nodeOf(file, id);
  return n?.kind === 'step' ? n : undefined;
}

function decisionNode(file: ProtocolFile, id: string) {
  const n = nodeOf(file, id);
  return n?.kind === 'decision' ? n : undefined;
}

function maneuverNode(
  file: ProtocolFile,
  id: string,
): ManeuverNode | undefined {
  const n = nodeOf(file, id);
  return n?.kind === 'maneuver' ? n : undefined;
}

function optionLabel(
  file: ProtocolFile,
  decisionId: string,
  next: string,
): string {
  const label = decisionNode(file, decisionId)?.options.find(
    (o) => o.next === next,
  )?.label;
  if (!label) throw new Error(`Guide: ${decisionId} has no option to ${next}`);
  return label;
}

function need<T>(value: T | undefined, what: string): T {
  if (value === undefined) throw new Error(`Guide: protocol lacks ${what}`);
  return value;
}

function deriveSigns(file: ProtocolFile): GuideSigns {
  const assess = need(decisionNode(file, 'assess'), 'assess');
  const watch = need(stepNode(file, 'cough-watch'), 'cough-watch');
  const check = need(decisionNode(file, 'cough-check'), 'cough-check');
  return {
    question: assess.text,
    mild: {
      answer: optionLabel(file, 'assess', 'cough-watch'),
      text: watch.text,
      note: watch.note,
    },
    severe: {
      answer: optionLabel(file, 'assess', 'call-help'),
      worsening: check.text,
      worseningAnswer: optionLabel(file, 'cough-check', 'call-help'),
    },
    sourceRefs: [
      ...new Set([
        ...assess.sourceRefs,
        ...watch.sourceRefs,
        ...check.sourceRefs,
      ]),
    ],
  };
}

function deriveSteps(file: ProtocolFile): GuideStep[] {
  const steps: GuideStep[] = [];
  const addStep = (
    id: string,
    kind: GuideStepKind,
    phase: GuidePhase,
    extra: Partial<GuideStep> = {},
  ) => {
    const n = stepNode(file, id);
    if (!n) return;
    steps.push({
      id,
      kind,
      phase,
      text: n.text,
      ...(n.note ? { note: n.note } : {}),
      ...(n.when ? { when: n.when } : {}),
      animation: n.animation,
      sourceRefs: n.sourceRefs,
      ...extra,
    });
  };

  addStep('call-help', 'call', 'choking');
  addStep('call-shout', 'shout', 'choking');

  const addActions = (
    m: ManeuverNode,
    skip: Set<string>,
    condition?: GuideCondition,
  ) => {
    for (const a of m.actions) {
      if (skip.has(a.id)) continue;
      const kind = ACTION_KINDS[a.id];
      if (!kind) throw new Error(`Guide: unknown maneuver action ${a.id}`);
      steps.push({
        id: `${m.id}.${a.id}`,
        kind,
        phase: 'choking',
        text: a.text,
        ...(a.note ? { note: a.note } : {}),
        count: a.count,
        ...(a.setup
          ? {
              setup: a.setup.map((x) => ({
                text: x.text,
                ...(x.note ? { note: x.note } : {}),
              })),
            }
          : {}),
        ...(condition && kind !== 'backBlows' ? { condition } : {}),
        animation: a.animation,
        sourceRefs: a.sourceRefs,
      });
    }
  };

  const main = need(maneuverNode(file, 'maneuver'), 'maneuver');
  const chest = maneuverNode(file, 'maneuver-chest');
  const choice = decisionNode(file, 'which-thrust');
  if (chest && choice) {
    // Older band: abdominal thrusts, or chest thrusts in late pregnancy.
    addActions(main, new Set(), {
      question: choice.text,
      answer: optionLabel(file, 'which-thrust', 'maneuver'),
    });
    addActions(chest, new Set(['back-blows']), {
      question: choice.text,
      answer: optionLabel(file, 'which-thrust', 'maneuver-chest'),
    });
  } else {
    addActions(main, new Set());
  }

  addStep('u-lay', 'lay', 'unresponsive');
  addStep('u-aed', 'aed', 'unresponsive');
  addStep('u-alone', 'loneRescuer', 'unresponsive');
  addStep('u-look', 'lookMouth', 'unresponsive');

  const age = decisionNode(file, 'u-age');
  if (age) {
    const under18: GuideCondition = {
      question: age.text,
      answer: optionLabel(file, 'u-age', 'u-airway5'),
    };
    addStep('u-airway5', 'openAirway', 'unresponsive', { condition: under18 });
    addStep('u-breaths5', 'rescueBreaths', 'unresponsive', {
      condition: under18,
    });
  } else {
    addStep('u-airway', 'openAirway', 'unresponsive');
    addStep('u-breaths', 'rescueBreaths', 'unresponsive');
  }

  const cpr = need(cprOf(file), 'cpr node');
  steps.push({
    id: cpr.id,
    kind: 'cpr',
    phase: 'unresponsive',
    text: cpr.text,
    ...(cpr.note ? { note: cpr.note } : {}),
    animation: cpr.animation,
    sourceRefs: cpr.sourceRefs,
  });
  return steps;
}

function cprOf(file: ProtocolFile): CprNode | undefined {
  const n = nodeOf(file, 'u-cpr');
  return n?.kind === 'cpr' ? n : undefined;
}

function deriveRhythm(file: ProtocolFile): GuideRhythm {
  const cpr = need(cprOf(file), 'cpr node');
  const main = need(maneuverNode(file, 'maneuver'), 'maneuver');
  return {
    compressions: cpr.compressions,
    breaths: cpr.breaths,
    rateMin: cpr.rateMin,
    rateMax: cpr.rateMax,
    depth: cpr.depth,
    cprText: cpr.text,
    ...(cpr.note ? { cprNote: cpr.note } : {}),
    breathPhaseText: cpr.breathPhase.text,
    ...(cpr.caution ? { caution: cpr.caution.text } : {}),
    ...(cpr.breathCaution ? { breathCaution: cpr.breathCaution.text } : {}),
    loop: main.actions.map((a) => {
      const kind = ACTION_KINDS[a.id];
      if (!kind) throw new Error(`Guide: unknown maneuver action ${a.id}`);
      return { kind, count: a.count };
    }),
    countIntervalMs: COUNT_INTERVAL_MS,
    sourceRefs: [
      ...new Set([
        ...cpr.sourceRefs,
        ...cpr.breathPhase.sourceRefs,
        ...main.actions.flatMap((a) => a.sourceRefs),
      ]),
    ],
  };
}

function deriveDonts(file: ProtocolFile): GuideDont[] {
  const out: GuideDont[] = [];
  const seen = new Set<string>();
  // Sentences are de-duplicated one by one, so a caution that repeats a
  // sentence of an earlier note only keeps what is new.
  const add = (
    id: string,
    text: string | undefined,
    refs: number[],
    context?: string,
  ) => {
    if (!text) return;
    const fresh = text
      .split(/(?<=[.!?])\s+/)
      .filter((sentence) => !seen.has(sentence));
    if (fresh.length === 0) return;
    fresh.forEach((sentence) => seen.add(sentence));
    out.push({
      id,
      ...(context ? { context } : {}),
      text: fresh.join(' '),
      sourceRefs: refs,
    });
  };
  for (const id of DONT_NODE_NOTES) {
    const n = stepNode(file, id);
    add(
      id,
      n?.note,
      n?.sourceRefs ?? [],
      DONT_WITH_CONTEXT.includes(id) ? n?.text : undefined,
    );
  }
  for (const m of file.graph.nodes) {
    if (m.kind !== 'maneuver') continue;
    add(`${m.id}.caution`, m.caution?.text, m.sourceRefs);
    for (const a of m.actions) {
      if (DONT_ACTION_NOTES.includes(a.id)) {
        add(`${m.id}.${a.id}`, a.note, a.sourceRefs);
      }
    }
  }
  const cpr = cprOf(file);
  add('u-cpr.breathCaution', cpr?.breathCaution?.text, cpr?.sourceRefs ?? []);
  return out;
}

function deriveCountryNotes(
  file: ProtocolFile,
  country: Country,
): GuideCountryNote[] {
  const notes: GuideCountryNote[] = [];
  const call = stepNode(file, 'call-help');
  notes.push({
    id: 'emergencyNumber',
    text: emergencyNumberFor(country),
    sourceRefs: call?.sourceRefs ?? [],
  });
  if (call) {
    notes.push({
      id: 'callExtra',
      text: call.text,
      sourceRefs: call.sourceRefs,
    });
  }
  const cpr = need(cprOf(file), 'cpr node');
  notes.push({ id: 'depth', text: cpr.depth, sourceRefs: cpr.sourceRefs });
  const alone = stepNode(file, 'u-alone');
  if (alone) {
    notes.push({
      id: 'loneRescuer',
      text: alone.text,
      sourceRefs: alone.sourceRefs,
    });
  }
  const age = decisionNode(file, 'u-age');
  if (age) {
    notes.push({
      id: 'under18',
      text: age.note ? `${age.text} ${age.note}` : age.text,
      sourceRefs: age.sourceRefs,
    });
  }
  return notes;
}

function collectRefs(data: Omit<GuideData, 'sources'>): number[] {
  const refs = new Set<number>(data.signs.sourceRefs);
  for (const s of data.steps) s.sourceRefs.forEach((r) => refs.add(r));
  data.rhythm.sourceRefs.forEach((r) => refs.add(r));
  for (const d of data.donts) d.sourceRefs.forEach((r) => refs.add(r));
  for (const c of data.countryNotes) c.sourceRefs.forEach((r) => refs.add(r));
  return [...refs].sort((a, b) => a - b);
}

/**
 * Guide content for a country and age group, or null when no valid protocol
 * file exists for them or the file lacks a node the Guide needs (the screen
 * then says the Guide is unavailable and points to the Protocol screen).
 */
export function deriveGuide(
  country: Country,
  band: ProtocolAgeGroup,
  entries: ProtocolEntry[] = protocolEntries,
): GuideData | null {
  const lookup = loadProtocol(country, band, entries);
  if (lookup.status !== 'ok') return null;
  const file = lookup.file;
  try {
    const base: Omit<GuideData, 'sources'> = {
      country,
      band,
      emergencyNumber: emergencyNumberFor(country),
      title: file.title,
      contentVersion: file.contentVersion,
      contentDate: file.contentDate,
      pendingReview: isPendingReview(file),
      signs: deriveSigns(file),
      steps: deriveSteps(file),
      rhythm: deriveRhythm(file),
      donts: deriveDonts(file),
      countryNotes: deriveCountryNotes(file, country),
    };
    const sources = collectRefs(base).map((index) => {
      const s = need(file.sources[index], `source ${index}`);
      return {
        index,
        title: s.title,
        url: s.url,
        publisher: s.publisher,
        issuer: s.issuer,
      };
    });
    return { ...base, sources };
  } catch {
    return null;
  }
}
