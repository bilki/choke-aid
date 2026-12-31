import { z } from 'zod';
import { ANIMATION_IDS } from '../animation/ids';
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

export const CprNodeSchema = z.object({
  ...nodeBase,
  kind: z.literal('cpr'),
  next: z.string().min(1),
  compressions: z.number().int().positive(),
  breaths: z.number().int().nonnegative(),
  rateMin: z.number().int().positive(),
  rateMax: z.number().int().positive(),
  /** Depth wording in the country's language, for example "about 2 inches (5 cm)". */
  depth: z.string().min(1),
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
  CprNodeSchema,
  TerminalNodeSchema,
]);

export const GraphSchema = z.object({
  entry: z.string().min(1),
  nodes: z.array(NodeSchema).min(1),
});

export type ProtocolNode = z.infer<typeof NodeSchema>;
export type CprNode = z.infer<typeof CprNodeSchema>;
export type ProtocolGraph = z.infer<typeof GraphSchema>;

/** Ids a node can lead to. Terminals lead nowhere. */
export function nodeSuccessors(node: ProtocolNode): string[] {
  switch (node.kind) {
    case 'step':
    case 'cpr':
      return [node.next];
    case 'decision':
      return node.options.map((o) => o.next);
    case 'terminal':
      return [];
  }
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
    schemaVersion: z.literal(2),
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
