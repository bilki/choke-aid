# Methodology (skeleton)

Status: skeleton for Phase 2. Nothing here describes completed research.

## Source hierarchy

Proposed order, to be confirmed in Phase 2:

1. Government health authority guidance for the country the protocol is for.
2. National resuscitation or first aid bodies (for example Red Cross societies, national resuscitation councils).
3. Tie-breakers when the sources above disagree: WHO guidance, then ILCOR consensus on science (CoSTR) and the ERC guidelines.
4. Other material (videos, articles) is used only as supporting reading, never as the sole source for a step.

## Conflict log

When two sources disagree, record it in [CONFLICTS.md](CONFLICTS.md): what each says, which source wins under the hierarchy, and why.

## Differences log

When countries legitimately differ (for example emergency numbers, terminology, recommended technique), record it in [DIFFERENCES.md](DIFFERENCES.md) so the per-country protocols stay traceable.

## Age band rationale

Phase 1 uses provisional bands: infant (under 12 months), child (1 to under 8 years), older (8 years and above, adults included in the app's UI). These come from the project plan and are **not yet verified** against the sources. Phase 2 must confirm or change them, per country if needed. The thresholds live in one place, `AGE_BAND_THRESHOLDS_MONTHS` in `src/domain/age.ts`.

## Review process

To be defined in Phase 2. Intended: every step carries source references, a second person checks each step against its sources, and a clinician or certified first aid instructor reviews before a file's `status` changes from `placeholder` to `reviewed`.
