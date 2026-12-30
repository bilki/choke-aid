# Roadmap

> All medical content in the app is **placeholder content** until Phase 2 is finished and reviewed. Do not treat anything in this repository as verified first aid guidance.

Clinician or first aid instructor review is **recommended before any public release** of real content.

## Phase 1: Walking skeleton (this phase)

- Installable offline PWA under `/choke-aid/`, deployed to GitHub Pages.
- Country (US, UK, Spain) selects language and emergency number.
- Child profiles stored on the device (birth month and year only), backup export and import.
- Guide and Protocol modes, launch disclaimer, always visible emergency call button in Protocol mode.
- Protocol data schema with one thin US infant placeholder file.
- Offline end to end check.
- Docs skeletons (this folder).

## Phase 2: Research and distilled per-country protocols

- Read and review every source in [SOURCES.md](SOURCES.md).
- Write distilled protocols per country and age band, with sources on every step.
- Fill [DIFFERENCES.md](DIFFERENCES.md) and [CONFLICTS.md](CONFLICTS.md), following [METHODOLOGY.md](METHODOLOGY.md).
- Decide age band thresholds per country (current values are provisional, see `AGE_BAND_THRESHOLDS_MONTHS`).
- Clinician review of the distilled protocols.

## Phase 3: Protocol UX

- Decision flow (for example, can the person cough or speak).
- Bundled voice guidance (US and UK English variants, Spanish).
- Animations, respecting reduced motion.

## Phase 4: Guide infographic

- Illustrated, readable guide for learning before an emergency.

## Phase 5: Polish

- Accessibility audit.
- QA on real devices (iOS Safari, Android Chrome, installed PWA, offline).
- Final clinician review and sign off before public release.
