import { z } from 'zod';
import { ANIMATION_IDS } from '../illustrations/ids';
import { COUNTRIES } from '../domain/countries';

/** Age groups that protocol files exist for. Adults share the 'older' group. */
export const PROTOCOL_AGE_GROUPS = ['infant', 'child', 'older'] as const;
export type ProtocolAgeGroup = (typeof PROTOCOL_AGE_GROUPS)[number];

export const SOURCE_TYPES = [
  'government',
  'professional',
  'ngo',
  'other',
] as const;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');

export const SourceSchema = z.object({
  title: z.string().min(1),
  /** Must be https and must also be listed in docs/SOURCES.md (tests check both). */
  url: z.url({ protocol: /^https$/ }),
  /** Site or organisation that publishes the page. */
  publisher: z.string().min(1),
  /** Authority that issued the guidance. */
  issuer: z.string().min(1),
  type: z.enum(SOURCE_TYPES),
  /** ISO date the source was read. */
  accessed: isoDate,
});

export const OptionSchema = z.object({
  label: z.string().min(1),
  /** Id of the node to go to. */
  next: z.string().min(1),
});

const nodeBase = {
  id: z.string().min(1),
  /** Short imperative text in the country's language. */
  text: z.string().min(1),
  /**
   * Short text read aloud by the bundled voice clip, in the country's
   * language. Derived from `text`; for CPR nodes it only uses numbers already
   * in the node. Changing it requires `npm run audio` (a test checks).
   */
  spoken: z.string().min(1),
  /** Animation shown with the node. */
  animation: z.enum(ANIMATION_IDS),
  /** Indexes into `sources`. Every node must cite at least one source. */
  sourceRefs: z.array(z.number().int().nonnegative()).min(1),
  note: z.string().min(1).optional(),
};

/**
 * Run precondition for a step: `can-call` steps are shown only when the user
 * said they can call the emergency number, `cannot-call` steps only when they
 * said they cannot. A step without `when` is always shown. The player skips a
 * step whose `when` does not match and goes to its `next`, so graph edges are
 * the same for both answers.
 */
export const STEP_WHEN = ['can-call', 'cannot-call'] as const;
export type StepWhen = (typeof STEP_WHEN)[number];

export const StepNodeSchema = z.object({
  ...nodeBase,
  kind: z.literal('step'),
  next: z.string().min(1),
  when: z.enum(STEP_WHEN).optional(),
});

/**
 * Lets the Protocol screen answer a decision from a stored profile's age, so
 * the user is not asked something the app already knows. Both targets must be
 * the `next` of one of the node's options. Without a profile (anonymous age
 * group buttons) the question is asked as usual.
 */
export const AutoAnswerSchema = z.object({
  /** Exclusive upper bound in whole months of age. */
  ageMonthsBelow: z.number().int().positive(),
  /** Option target taken when the age is below `ageMonthsBelow`. */
  below: z.string().min(1),
  /** Option target taken when the age is `ageMonthsBelow` or more. */
  atOrAbove: z.string().min(1),
});

export type AutoAnswer = z.infer<typeof AutoAnswerSchema>;

export const DecisionNodeSchema = z.object({
  ...nodeBase,
  kind: z.literal('decision'),
  options: z.array(OptionSchema).min(2),
  autoAnswer: AutoAnswerSchema.optional(),
});

/** A short spoken caution shown with a loop, for example "never sweep blindly". */
export const CautionSchema = z.object({
  text: z.string().min(1),
  /** Derived from `text` (npm run spoken). */
  spoken: z.string().min(1),
});

/** An exit button of a node that has no Next button: label and target node. */
export const ExitSchema = z.object({
  label: z.string().min(1),
  next: z.string().min(1),
});

/** Positioning shown before the repetitions of a maneuver action start. */
export const SetupSchema = z.object({
  text: z.string().min(1),
  /** Derived from `text` and `note` (npm run spoken). */
  spoken: z.string().min(1),
  animation: z.enum(ANIMATION_IDS),
  note: z.string().min(1).optional(),
});

/**
 * One repeated action of a maneuver loop, for example "5 back blows". The
 * screen counts repetitions up to `count`, then goes on to the next action.
 */
export const ManeuverActionSchema = z.object({
  /** Unique within the node. Used in voice clip ids. */
  id: z.string().min(1),
  /** Instruction for the repetitions, in the country's language. */
  text: z.string().min(1),
  /** Derived from `text` and `note` (npm run spoken). */
  spoken: z.string().min(1),
  animation: z.enum(ANIMATION_IDS),
  /** Repetitions per pass. "Up to 5" wording stays in `text`; the counter still shows n of count. */
  count: z.number().int().positive(),
  note: z.string().min(1).optional(),
  sourceRefs: z.array(z.number().int().nonnegative()).min(1),
  /** Positioning steps shown, in order, before the repetitions of each pass. */
  setup: z.array(SetupSchema).min(1).optional(),
});

/**
 * A maneuver loop (back blows, then thrusts, then again) that runs until the
 * user taps an exit. Nothing leaves the loop on a timer: there is no
 * source-backed time or cycle limit for it (docs/research/time-limits.md).
 * `exits.unresponsive` leads to the unresponsive branch, `exits.recovered` to
 * a terminal with outcome recovered.
 */
export const ManeuverNodeSchema = z.object({
  id: z.string().min(1),
  kind: z.literal('maneuver'),
  sourceRefs: z.array(z.number().int().nonnegative()).min(1),
  actions: z.array(ManeuverActionSchema).min(1),
  /** Caution that applies to the whole loop, for example "never sweep blindly". */
  caution: CautionSchema.optional(),
  exits: z.object({ recovered: ExitSchema, unresponsive: ExitSchema }),
});

/**
 * Cue shown once on a cpr node after `afterSeconds` of CPR, only to a lone
 * rescuer without a phone (a run with canCall false). It starts nothing.
 */
export const CprCueSchema = z.object({
  afterSeconds: z.number().int().positive(),
  text: z.string().min(1),
  /** Derived from `text` (npm run spoken). */
  spoken: z.string().min(1),
  sourceRefs: z.array(z.number().int().nonnegative()).min(1),
});

/**
 * The breath phase that follows each set of compressions. It has no note: the
 * voice clip has to stay short so the phase is not stretched, so cautions
 * about the breaths live in the node's `breathCaution`.
 */
export const CprBreathPhaseSchema = z.object({
  text: z.string().min(1),
  /** Derived from `text` (npm run spoken). */
  spoken: z.string().min(1),
  animation: z.enum(ANIMATION_IDS),
  sourceRefs: z.array(z.number().int().nonnegative()).min(1),
});

/**
 * Automatic CPR: compressions at the rate from the node, then the breath
 * phase, then again, with no taps, until the user taps an exit.
 */
export const CprNodeSchema = z.object({
  ...nodeBase,
  kind: z.literal('cpr'),
  compressions: z.number().int().positive(),
  breaths: z.number().int().nonnegative(),
  rateMin: z.number().int().positive(),
  rateMax: z.number().int().positive(),
  /** Depth wording in the country's language, for example "about 2 inches (5 cm)". */
  depth: z.string().min(1),
  breathPhase: CprBreathPhaseSchema,
  /** Stop rule ("keep going until ..."), shown with the compressions. */
  caution: CautionSchema.optional(),
  /** Caution about the breaths, for example "unwilling to give breaths? Keep pushing". */
  breathCaution: CautionSchema.optional(),
  cue: CprCueSchema.optional(),
  exits: z.object({ recovered: ExitSchema, helpArrives: ExitSchema }),
});

export const TERMINAL_OUTCOMES = ['emergency-services', 'recovered'] as const;

export const TerminalNodeSchema = z.object({
  ...nodeBase,
  kind: z.literal('terminal'),
  outcome: z.enum(TERMINAL_OUTCOMES),
});

export const NodeSchema = z.discriminatedUnion('kind', [
  StepNodeSchema,
  DecisionNodeSchema,
  ManeuverNodeSchema,
  CprNodeSchema,
  TerminalNodeSchema,
]);

export const GraphSchema = z.object({
  entry: z.string().min(1),
  nodes: z.array(NodeSchema).min(1),
});

export type ProtocolNode = z.infer<typeof NodeSchema>;
export type CprNode = z.infer<typeof CprNodeSchema>;
export type ManeuverNode = z.infer<typeof ManeuverNodeSchema>;
export type ManeuverAction = z.infer<typeof ManeuverActionSchema>;

/**
 * Ids of the voice clips of the parts of a node, as listed in the audio
 * manifest. A node's own clip uses the node id (step, decision, terminal, cpr).
 */
export const clipId = {
  action: (node: string, action: string) => `${node}.${action}`,
  setup: (node: string, action: string, index: number) =>
    `${node}.${action}.setup${index}`,
  caution: (node: string) => `${node}.caution`,
  breaths: (node: string) => `${node}.breaths`,
  breathCaution: (node: string) => `${node}.breathcaution`,
  cue: (node: string) => `${node}.cue`,
};
export type ProtocolGraph = z.infer<typeof GraphSchema>;

/** Ids a node can lead to. Terminals lead nowhere. */
export function nodeSuccessors(node: ProtocolNode): string[] {
  switch (node.kind) {
    case 'step':
      return [node.next];
    case 'cpr':
      return [node.exits.recovered.next, node.exits.helpArrives.next];
    case 'maneuver':
      return [node.exits.recovered.next, node.exits.unresponsive.next];
    case 'decision':
      return node.options.map((o) => o.next);
    case 'terminal':
      return [];
  }
}

/** Source refs of a node and of its parts (actions, breath phase, cue). */
export function nodeSourceRefs(node: ProtocolNode): number[] {
  const own = node.sourceRefs;
  if (node.kind === 'maneuver') {
    return [...own, ...node.actions.flatMap((a) => a.sourceRefs)];
  }
  if (node.kind === 'cpr') {
    return [
      ...own,
      ...node.breathPhase.sourceRefs,
      ...(node.cue?.sourceRefs ?? []),
    ];
  }
  return own;
}

function byId(graph: ProtocolGraph): Map<string, ProtocolNode> {
  return new Map(graph.nodes.map((n) => [n.id, n]));
}

/**
 * Target id to jump to when the decision can be answered from the age in
 * months, or null when it cannot (no auto answer, or age unknown).
 */
export function autoAnswerTarget(
  node: ProtocolNode,
  ageMonths: number | null,
): string | null {
  if (node.kind !== 'decision' || !node.autoAnswer || ageMonths === null) {
    return null;
  }
  const { ageMonthsBelow, below, atOrAbove } = node.autoAnswer;
  return ageMonths < ageMonthsBelow ? below : atOrAbove;
}

/** Ids reachable from the entry node (entry included). Unknown ids are ignored. */
export function reachableFrom(graph: ProtocolGraph): Set<string> {
  const nodes = byId(graph);
  const seen = new Set<string>();
  const stack = [graph.entry];
  while (stack.length) {
    const id = stack.pop() as string;
    const node = nodes.get(id);
    if (!node || seen.has(id)) continue;
    seen.add(id);
    stack.push(...nodeSuccessors(node));
  }
  return seen;
}

/** Ids of nodes that cannot be reached from the entry. */
export function findUnreachable(graph: ProtocolGraph): string[] {
  const reached = reachableFrom(graph);
  return graph.nodes.map((n) => n.id).filter((id) => !reached.has(id));
}

/** Non terminal nodes that lead nowhere. The schema makes this impossible, kept as a safety check. */
export function findDeadEnds(graph: ProtocolGraph): string[] {
  return graph.nodes
    .filter((n) => n.kind !== 'terminal' && nodeSuccessors(n).length === 0)
    .map((n) => n.id);
}

/**
 * Ids of nodes from which no terminal can be reached. This catches cycles that
 * cannot exit (the user would be trapped) and dead ends in one check.
 */
export function findNodesWithoutExit(graph: ProtocolGraph): string[] {
  const nodes = byId(graph);
  const canExit = new Set(
    graph.nodes.filter((n) => n.kind === 'terminal').map((n) => n.id),
  );
  let changed = true;
  while (changed) {
    changed = false;
    for (const n of graph.nodes) {
      if (canExit.has(n.id)) continue;
      if (nodeSuccessors(n).some((id) => nodes.has(id) && canExit.has(id))) {
        canExit.add(n.id);
        changed = true;
      }
    }
  }
  return graph.nodes.map((n) => n.id).filter((id) => !canExit.has(id));
}

export const ProtocolFileSchema = z
  .object({
    /** 3: maneuver loops and automatic CPR. A file with another version is rejected. */
    schemaVersion: z.literal(3),
    country: z.enum(COUNTRIES),
    language: z.enum(['en', 'es']),
    ageBand: z.enum(PROTOCOL_AGE_GROUPS),
    /** Semantic version of this file's content. */
    contentVersion: z.string().regex(/^\d+\.\d+\.\d+$/, 'Use x.y.z'),
    /** ISO date of the last content change. */
    contentDate: isoDate,
    reviewStatus: z.enum(['pending-clinician-review', 'reviewed']),
    /** Age range in whole months this file covers: minMonths inclusive, maxMonths exclusive. */
    ageCoverage: z
      .object({
        minMonths: z.number().int().nonnegative(),
        maxMonths: z.number().int().positive(),
      })
      .refine((c) => c.maxMonths > c.minMonths, {
        message: 'maxMonths must be greater than minMonths',
      }),
    title: z.string().min(1),
    sources: z.array(SourceSchema).min(1),
    graph: GraphSchema,
  })
  .superRefine((file, ctx) => {
    const { graph } = file;
    const ids = new Set(graph.nodes.map((n) => n.id));
    const issue = (message: string) =>
      ctx.addIssue({ code: 'custom', message });

    if (ids.size !== graph.nodes.length) issue('Duplicate node ids');
    if (!ids.has(graph.entry)) {
      issue(`Entry node ${graph.entry} does not exist`);
    }
    for (const node of graph.nodes) {
      for (const next of nodeSuccessors(node)) {
        if (!ids.has(next)) {
          issue(`Node ${node.id} points to unknown node ${next}`);
        }
      }
      for (const ref of node.sourceRefs) {
        if (ref >= file.sources.length) {
          issue(`Node ${node.id} has an unknown source ref ${ref}`);
        }
      }
      if (node.kind === 'decision' && node.autoAnswer) {
        const targets = node.options.map((o) => o.next);
        const { below, atOrAbove } = node.autoAnswer;
        for (const t of [below, atOrAbove]) {
          if (!targets.includes(t)) {
            issue(`Node ${node.id} auto answer ${t} is not one of its options`);
          }
        }
        if (below === atOrAbove) {
          issue(`Node ${node.id} auto answer has the same target twice`);
        }
      }
      if (node.kind === 'cpr' && node.rateMax < node.rateMin) {
        issue(`Node ${node.id} has rateMax below rateMin`);
      }
      if (node.kind === 'maneuver') {
        const actionIds = node.actions.map((a) => a.id);
        if (new Set(actionIds).size !== actionIds.length) {
          issue(`Node ${node.id} has duplicate action ids`);
        }
      }
      for (const ref of nodeSourceRefs(node)) {
        if (ref >= file.sources.length) {
          issue(`Node ${node.id} has an unknown source ref ${ref}`);
        }
      }
      // Exits that mean "recovered" or "help arrives" must end the run.
      const outcomeOf = (id: string) => {
        const t = graph.nodes.find((n) => n.id === id);
        return t?.kind === 'terminal' ? t.outcome : null;
      };
      if (node.kind === 'maneuver' || node.kind === 'cpr') {
        if (outcomeOf(node.exits.recovered.next) !== 'recovered') {
          issue(
            `Node ${node.id} recovered exit must reach a recovered terminal`,
          );
        }
      }
      if (
        node.kind === 'cpr' &&
        outcomeOf(node.exits.helpArrives.next) !== 'emergency-services'
      ) {
        issue(
          `Node ${node.id} help exit must reach an emergency-services terminal`,
        );
      }
    }
    if (!ids.has(graph.entry) || ids.size !== graph.nodes.length) return;

    for (const id of findUnreachable(graph)) {
      issue(`Node ${id} is not reachable from the entry`);
    }
    if (!graph.nodes.some((n) => n.kind === 'terminal')) {
      issue('Graph has no terminal node');
    }
    for (const id of [...findDeadEnds(graph), ...findNodesWithoutExit(graph)]) {
      issue(`Node ${id} cannot reach a terminal node`);
    }
  });

export type ProtocolFile = z.infer<typeof ProtocolFileSchema>;
