import { z } from 'zod';
import { COUNTRIES } from '../domain/countries';

/** Age groups that protocol files exist for. Adults share the 'older' group. */
export const PROTOCOL_AGE_GROUPS = ['infant', 'child', 'older'] as const;
export type ProtocolAgeGroup = (typeof PROTOCOL_AGE_GROUPS)[number];

export const SourceSchema = z.object({
  title: z.string().min(1),
  url: z.url(),
  publisher: z.string().min(1),
  /** ISO date the source was read, or a note that it was not yet reviewed. */
  accessed: z.string().min(1),
});

export const OptionSchema = z.object({
  label: z.string().min(1),
  /** Id of the step to go to. */
  next: z.string().min(1),
});

export const StepSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  type: z.enum(['action', 'question']),
  /** Questions need options. Actions may omit them and continue to the next step in order. */
  options: z.array(OptionSchema).optional(),
  sourceRefs: z.array(z.number().int().nonnegative()),
});

export const ProtocolFileSchema = z
  .object({
    schemaVersion: z.literal(1),
    country: z.enum(COUNTRIES),
    language: z.enum(['en', 'es']),
    ageBand: z.enum(PROTOCOL_AGE_GROUPS),
    status: z.enum(['placeholder', 'reviewed']),
    title: z.string().min(1),
    sources: z.array(SourceSchema).min(1),
    steps: z.array(StepSchema).min(1),
  })
  .superRefine((file, ctx) => {
    const ids = new Set(file.steps.map((s) => s.id));
    if (ids.size !== file.steps.length) {
      ctx.addIssue({ code: 'custom', message: 'Duplicate step ids' });
    }
    file.steps.forEach((step, i) => {
      if (step.type === 'question' && !step.options?.length) {
        ctx.addIssue({
          code: 'custom',
          message: `Question step ${step.id} needs options`,
        });
      }
      for (const o of step.options ?? []) {
        if (!ids.has(o.next)) {
          ctx.addIssue({
            code: 'custom',
            message: `Step ${step.id} option points to unknown step ${o.next}`,
          });
        }
      }
      for (const ref of step.sourceRefs) {
        if (ref >= file.sources.length) {
          ctx.addIssue({
            code: 'custom',
            message: `Step ${step.id} (index ${i}) has an unknown source ref ${ref}`,
          });
        }
      }
    });
  });

export type ProtocolFile = z.infer<typeof ProtocolFileSchema>;
export type ProtocolStep = z.infer<typeof StepSchema>;
