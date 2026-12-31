# Methodology

Status: in progress (Phase 2). All protocol content is pending clinician review.

## Source hierarchy

Order used (the user directed that on a conflict the supranational sources win over national ones):

1. Government health authority guidance for the country the protocol is for.
2. National resuscitation or first aid bodies (for example Red Cross societies, national resuscitation councils).
3. Supranational sources: WHO guidance, ILCOR consensus on science (CoSTR) and the ERC guidelines. When they disagree with the sources above, they win. In practice only ERC has step text (WHO and ILCOR pages read contain none).
4. Other material (videos, articles) is used only as supporting reading, never as the sole source for a step.

## Conflict log

When two sources disagree, record it in [CONFLICTS.md](CONFLICTS.md): what each says, which source wins under the hierarchy, and why.

## Differences log

When countries legitimately differ (for example emergency numbers, terminology, recommended technique), record it in [DIFFERENCES.md](DIFFERENCES.md) so the per-country protocols stay traceable.

## Age band rationale

Protocol files cover ages 0 to 18 with no gap and no overlap. Adults share the oldest band. Bands, in whole months (lower bound inclusive, upper bound exclusive), are stored in each file as `ageCoverage` and enforced by tests:

| Band   | Months    | Ages                                 |
| ------ | --------- | ------------------------------------ |
| infant | 0 to 12   | under 1 year                         |
| child  | 12 to 96  | 1 year to under 8 years              |
| older  | 96 to 216 | 8 to under 18 years, adults included |

Decision (US, FEAT-003 part A): the provisional bands from Phase 1 are kept. Reasons from the research:

- Infant under 1 year: every source set (US, ERC) agrees.
- 8 years: Sacramento County uses 8 as the line between "child" and "adults and children 8 or older" for CPR (US-02, US-03). ERC uses 8 years (25 kg) for AED mode and says one or two hands for "children aged 1 to 8 years" and two hands for older children (SUP-01).
- ERC defines "child" as 1 to 12 and "adolescent" as 13 to 18, and MedlinePlus uses the onset of puberty. These cutoffs are not used because the choking technique for a child and for an adult is the same (5 back blows, 5 abdominal thrusts), and CPR differs only in the number of hands and the depth, where the older flow uses the adult depth.
- The open question for 8 to 12 year olds (ERC still treats them as children, with 5 initial breaths) is recorded in [research/decisions-us.md](research/decisions-us.md).

The thresholds live in one place, `AGE_BAND_THRESHOLDS_MONTHS` in `src/domain/age.ts`. A country can override them in `COUNTRY_AGE_BAND_THRESHOLDS_MONTHS` in the same file. No country overrides exist yet. UK (FEAT-003 part B): no UK source demands different thresholds, so the shared bands are used, see [research/decisions-uk.md](research/decisions-uk.md). ES (FEAT-003 part C): no Spanish source gives an upper age for "niño" or demands different thresholds, so the shared bands are used, see [research/decisions-es.md](research/decisions-es.md).

## Review process

To be defined in Phase 2. Intended: every step carries source references, a second person checks each step against its sources, and a clinician or certified first aid instructor reviews before a file's `status` `reviewStatus` changes from `pending-clinician-review` to `reviewed`.
