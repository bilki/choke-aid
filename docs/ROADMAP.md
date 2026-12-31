# Roadmap

> Phase 2 has written real choking and CPR protocols for the US, UK and Spain from sourced research, but **all medical content is pending clinician review** and has not been verified by a clinician. Do not treat anything in this repository as verified first aid guidance.

Clinician or first aid instructor review is **recommended before any public release** of real content.

## Phase 1: Walking skeleton (done)

- Installable offline PWA under `/choke-aid/`, deployed to GitHub Pages.
- Country (US, UK, Spain) selects language and emergency number.
- Child profiles stored on the device (birth month and year only), backup export and import.
- Guide and Protocol modes, launch disclaimer, always visible emergency call button in Protocol mode.
- Protocol data schema with one thin US infant placeholder file (replaced in Phase 2).
- Offline end to end check.
- Docs skeletons (this folder).

## Phase 2: Research and distilled per-country protocols (content written, pending clinician review)

Done:

- Read and recorded every source that could be reached: [SOURCES.md](SOURCES.md) and the notes in [research/](research/README.md).
- Distilled decision flow protocols for US, UK and Spain, three age bands each (0 to under 1, 1 to under 8, 8 to 18 with adults), in `src/data/protocols/`, with a source reference on every step. Diagrams in [flows/](flows/README.md).
- Protocol mode renders the flow with a visible "content pending clinician review" banner.
- [DIFFERENCES.md](DIFFERENCES.md), [CONFLICTS.md](CONFLICTS.md) and [METHODOLOGY.md](METHODOLOGY.md) written, including age band thresholds (shared by all countries, no override needed).

Still open before Phase 2 can be called finished:

- **Clinician review** of the protocols, answering the open question and confirming the defaults in "Medical questions for the owner and the clinician" in [METHODOLOGY.md](METHODOLOGY.md). Until then every file stays `pending-clinician-review`.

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
