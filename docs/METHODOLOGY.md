# Methodology

Status: Phase 2 content written. **All protocol content is pending clinician review. Clinician or certified first aid instructor review is recommended before public release.** Nothing in this repository is medical advice.

Related documents: [SOURCES.md](SOURCES.md) (every source investigated), [research/](research/README.md) (per-source notes and per-country decisions), [CONFLICTS.md](CONFLICTS.md), [DIFFERENCES.md](DIFFERENCES.md), [flows/](flows/README.md) (generated decision flow diagrams), [ROADMAP.md](ROADMAP.md).

## Scope

Choking (foreign body airway obstruction) and the CPR that follows when the person becomes unresponsive, for three countries (US, UK, Spain) and three age bands that together cover 0 to 18 years with adults sharing the oldest band. Each country has its own files in its own language: English for the US and UK, Spanish for Spain. There is no translation between countries and no manual language override.

## Process actually followed

1. **Research (FEAT-002).** Every source was fetched and read for real (web_fetch, curl, and a headless browser for pages that need scripts). Nothing was recorded from memory. For each source the notes in [research/us.md](research/us.md), [research/uk.md](research/uk.md), [research/es.md](research/es.md) and [research/supranational.md](research/supranational.md) record URL, issuer, language, type, date accessed, age bands, a step summary with the exact numbers, and short quotes (Spanish and Catalan quotes in the original language). Each file ends with agreements, discrepancies and open medical questions. The 10 user supplied sources were read first and are flagged in [SOURCES.md](SOURCES.md).
2. **Source list.** [SOURCES.md](SOURCES.md) was rewritten to list all sources investigated, grouped by country and supranational, with status "used for steps", "reference only" or "unreachable".
3. **Distillation (FEAT-003).** For each country and band, one JSON file in `src/data/protocols/<country>/<band>.<lang>.json` holds a decision flow graph (steps, decisions, CPR blocks, terminals). The files follow the source hierarchy below. Every node cites at least one source by index (`sourceRefs`), and every source in a file is cited by at least one node. After each country the decisions were logged in [research/decisions-us.md](research/decisions-us.md), [research/decisions-uk.md](research/decisions-uk.md) and [research/decisions-es.md](research/decisions-es.md).
4. **Consolidation (FEAT-004).** [CONFLICTS.md](CONFLICTS.md) and [DIFFERENCES.md](DIFFERENCES.md) were written from the decisions files and then checked line by line against the final JSON. Where a decisions file did not match the data, the doc was corrected and the data kept (see "Discrepancies found while consolidating" below).
5. **Automated checks.** The tests in `src/data/` validate every file against the schema (unique node ids, valid `next` targets, valid `sourceRefs`, https source URLs, no unreachable nodes, no dead ends, every source URL listed in SOURCES.md, language matches country), check that ages 0 to 18 map to exactly one band for each country, and compare the generated diagrams with the committed ones.

## Selection criteria for sources

A source can supply a step only if:

- it was actually read (not only found by a search result), and the step is recorded in the research notes;
- it is guidance for lay rescuers in the relevant country, or a supranational guideline;
- the page states the step itself. Pages that only show an infographic, a video without a readable transcript, or prevention advice are reference only.

Newer text wins over older text from the same issuer. Pages with no date are treated as the oldest.

## Source hierarchy

The user directed this order. It applies to every step:

1. **Government health authority** for the country the protocol is for (for example NHS, MedlinePlus and county or regional health departments, Comunidad de Madrid, Generalitat de Catalunya).
2. **National professional bodies and societies** (for example British Red Cross, St John Ambulance, Resuscitation Council UK, AHA, American Red Cross, AEPED, semFYC, CERCP).
3. **Supranational sources**: WHO, ILCOR consensus on science (CoSTR) and the European Resuscitation Council (ERC) guidelines. **On a conflict they win**, the national sources defer. In practice only ERC has step text: the ILCOR and WHO pages read contain none ([research/supranational.md](research/supranational.md)).
4. **Other material** (videos, articles, magazines) is supporting reading only, never the sole source of a step.

The Resuscitation Council UK 2025 paediatric page reproduces the ERC 2025 text, and the CERCP document is the official Spanish translation of ERC 2025, so both count as the supranational position. Where a translation extract lacked a detail, the English ERC text was read and is cited next to it.

Within the same level, when sources disagree with each other, the newest text and the AHA 2025 or RCUK 2025 text win.

## How conflicts were resolved

1. Collect what each source says, with its location, in the research notes.
2. If the step is a conflict between a national source and ERC, ERC wins (rule R1 in [CONFLICTS.md](CONFLICTS.md)).
3. If national sources disagree with each other, the newest source wins, or the one that agrees with ERC (rule R2).
4. If a detail is missing in all sources for a country, the detail is left out instead of borrowed from another country, unless the supranational text supplies it (rule R3). Example: the Spanish infant and child files give no centimetre depth because no Spanish or ERC text read gives one.
5. A single source that no other source supports is not used for a step (rule R4). Example: the recovery position from semFYC.
6. Every conflict gets an id (C-001 and so on) in [CONFLICTS.md](CONFLICTS.md) with the quotes, the rule, the files affected and the date. Differences that are legitimate (not a clash of sources) are in [DIFFERENCES.md](DIFFERENCES.md) (D-001 and so on).
7. Where the rule changes what a national source says in a clinically important way, the entry is marked "clinician: check" and the question is added to the list at the end of this document.

## How steps are cited

Each file has a `sources` array (url, publisher, issuer, type, accessed date). Each node has `sourceRefs`, a non-empty list of indexes into that array. Tests reject a node without references, an index that does not exist, and a source that no node cites. Every source URL must also appear in [SOURCES.md](SOURCES.md). A source is cited by a node only when its text was read and the node's content (or a part of it) matches it, so a node can cite several sources that agree and the ERC original beside a translation.

## Diagrams

`npm run docs:flows` runs `scripts/generate-flows.mjs`. It reads every protocol JSON file and writes a Mermaid flowchart to `docs/flows/<country>-<band>.md` plus the index `docs/flows/README.md`. The files are generated. Do not edit them by hand. A test in `src/data/flows.test.ts` regenerates them in memory and fails when the committed files differ, so run the script after any change to a protocol file and commit the result.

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

Followed so far:

- Each step was written from a source that was read, and cited per node (see above).
- The conflicts and differences docs were checked against the final JSON by re-reading every node of the nine files. Discrepancies are listed below.
- Automated tests enforce structure and citations. They cannot check medical correctness.

Still required before any file's `reviewStatus` changes from `pending-clinician-review` to `reviewed`:

1. A second person checks each step against its cited sources.
2. A clinician or certified first aid instructor in each country reviews the file for that country and answers the questions below.
3. The `contentVersion` and `contentDate` are bumped and `reviewStatus` is set to `reviewed` only by that reviewer's sign off.

**Notice.** Clinician review is recommended before public release. The app shows "content pending clinician review" in Protocol mode and on the home screen, and this notice is repeated in the [README](../README.md) and the [ROADMAP](ROADMAP.md).

## Limitations

- **Unreachable or unreadable sources.** The AHA full text on cpr.heart.org and ahajournals.org, the CDC, Mayo Clinic and the Elsevier journal pages return 403 (bot protection). The AHA 2025 and 2020 Highlights PDFs were read from Internet Archive copies. The AHA 2025 pediatric body text (Parts 6 and 7) could not be read, only the Highlights summary, which lists changes and not unchanged numbers such as pediatric depth, rate and ratio. ERC 2021 and 2025 full text was read from open access repository copies.
- **Spanish sources.** Cruz Roja Española (web application firewall), SAMUR (403) and Murcia Salud (Radware) were unreachable and not bypassed. The YouTube video (user supplied) could be read only as a title and description, because the transcript sits behind a sign in check, so it is not cited by any node. The semFYC page answered 200 on the first read and 403 on a later re-check (intermittent bot protection). The Generalitat de Catalunya pages exist only in Catalan. Only 9 of 14 Spanish sources had readable step text.
- **Other blocked or empty pages.** NICE CKS (403), St Andrew's First Aid (videos behind cookie consent, no text steps), NHS inform (no choking or CPR page), ready.gov (no first aid page), Red Cross choking pages (410). ILCOR and WHO pages have no step text. See the unreachable tables in [SOURCES.md](SOURCES.md).
- **Date accessed.** Every "accessed" date and every `contentDate` is 2026-12-31, taken from the sandbox clock (`date` returned Thu Dec 31 2026 UTC). The date is consistent with page dates read during the research (for example the Comunidad de Madrid press release of 2026-12-29 and Canal Salut updated 2026-11-13), but it could not be checked against an independent clock. A reviewer should confirm or replace the dates at sign off.
- **Pages without a date.** Several sources (Sacramento County, AEPED, semFYC, the American Red Cross pages) show no publication or review date.
- **Source age.** The Sacramento County choking page and KidsHealth pre-date the 2025 guidelines and teach abdominal thrusts only for children. The NHS and British Red Cross infant pages still teach two fingers. These were overridden where newer or supranational text exists (see [CONFLICTS.md](CONFLICTS.md)).
- **Only three countries, three bands, English and Spanish.** Adults share the oldest band. No guide mode content, voice or animations (later phases).
- **Not covered:** suction anti-choking devices (no source recommends them), drowning, opioid or naloxone, AED operating steps, recovery position, choking prevention advice (belongs to Guide mode).
- **Measurement units.** US files use inches with centimetres. Inch figures for the older band (2.4 inches) are conversions of a centimetre figure in the source.

## Discrepancies found while consolidating

Checked against `src/data/protocols/`. None needed a data change.

0. Review follow-up: the US older file used to carry the 1 minute no-phone rule, citing only the ERC paediatric text. It was removed so all three older files agree. The list below describes the other files.
1. [research/decisions-es.md](research/decisions-es.md) says that the 1 minute of CPR before leaving for help appears in "ES, UK (infant, child) and US (older)". The data has it in all three US files (infant, child, older) and in the ES and UK infant and child files. The UK and ES older files have no such rule. The docs here use the data.
2. [research/decisions-us.md](research/decisions-us.md) says the older US flow keeps chest thrusts "as an option (AHA)". The data also cites MedlinePlus and Sacramento County for it. No effect on behaviour.
3. [research/decisions-us.md](research/decisions-us.md) says the pause length is "not shown in the flow". Confirmed in all nine files.
4. The US infant file says "Do not use abdominal thrusts on a baby." as a note and the UK infant file says "Do not squeeze the baby's belly." The Spanish infant file has neither note. Not a source conflict (all sources agree there are no abdominal thrusts for babies). Recorded as D-020 in [DIFFERENCES.md](DIFFERENCES.md).

## Unresolved medical questions for the owner

Consolidated and deduplicated from the open questions in [research/decisions-us.md](research/decisions-us.md) (US-n), [research/decisions-uk.md](research/decisions-uk.md) (UK-n) and [research/decisions-es.md](research/decisions-es.md) (ES-n). The reviewing clinician should answer each one before release. The conflict ids point to [CONFLICTS.md](CONFLICTS.md).

1. **Infant chest thrusts and compressions technique.** The files use two thumbs encircling the chest (ERC, SJA, RCUK 2025). AHA 2025 recommends the heel of one hand for infant choking, and BRC and NHS still teach two fingers. Is two thumbs acceptable in the US and UK? The NHS baby pages (reviewed 2024 and 2026) should be checked again before release. (US-1, UK-1, UK-9; C-002)
2. **Five initial rescue breaths for the under 8 band in the US.** The US infant and child files give 5 initial breaths (ERC) where MedlinePlus and the American Red Cross start with compressions. Is that acceptable for US lay users? (US-2; C-003)
3. **Calling before the first back blow.** All files call the emergency number on speaker as soon as the person cannot cough, speak or breathe, before the first back blows (ERC). BRC, SJA and the RCUK adult page say to call after the first cycle, and semFYC says to act first when alone. Is the earlier call acceptable? Should a mild episode ever be reported to emergency services? (UK-2, ES-1; C-007)
4. **One minute of CPR before leaving for help when alone without a phone.** US teaching is about 2 minutes, ERC says 1 minute. The files use 1 minute. For an adult lone rescuer without a phone, no UK, ES or US adult source gives a rule, so the three older files say nothing. What should they say? (US-4, UK-4; C-008)
5. **Where "child" ends.** Should ages 8 to 12 follow the older flow (compressions first) or the child flow with 5 initial breaths (ERC calls them children up to 12)? Should the older file ask "is this a child or teenager, not yet an adult?" and give 5 initial breaths under 18 (UK and ES files, following ERC, RCUK, BHF and semFYC), or always start with compressions as the US older file and AHA do? (US-3, UK-3, ES-5; C-005, C-006)
6. **Infant back blow position wording.** Is "face down along the forearm, head lower than the body, support the head or jaw" (and "resting on your thigh" in the UK files) enough for a lay user? ERC rests the forearm on the leg. (US-5, UK-7; C-020)
7. **Blocked airway during rescue breaths.** Is "5 breaths, if the chest does not rise check the mouth, reposition the head and try again" adequate? NHS and ERC 2021 allow up to 5 attempts. (US-6, UK-8)
8. **AHA 2025 pediatric full text.** Parts 6 and 7 could not be read. Does the AHA text change any number used in the US files (depth, rate, ratio, call timing, initial breaths)? (US-7)
9. **Aftercare.** Every recovered end says to get medical help even if the person seems fine, with extra text after thrusts. Is advice to see a doctor after every choking episode right, or only after thrusts or chest compressions (SJA, RCUK)? (UK-5, ES-9; C-018)
10. **Chest thrusts for late pregnancy or a person the rescuer cannot reach around.** Present in the US and ES older files (AHA, MedlinePlus, Sacramento, semFYC), absent from the UK older file (no UK source). Should the UK file have it? Is the Spanish position "tercio inferior del tórax" (semFYC) right compared with OCU "mitad del esternón" and the US "middle of the breastbone, between the nipples"? (UK-6, ES-6; C-016)
11. **"Up to 5" versus exactly 5 blows and thrusts.** UK and ES files say "up to 5" (ERC, BRC, RCUK) and the US files say "5". AEPED, Gencat, Madrid, semFYC and AHA say exactly 5. (ES-3; C-013)
12. **The number 061 in Spain.** The Spanish files add "También puedes llamar al 061" as a note from semFYC only. Does it confuse a panicking user? (ES-2; C-022)
13. **Compression depth in centimetres for Spanish infants and children.** The Spanish files say "at least one third of the chest" with no figure because no Spanish or ERC text read gives one. The UK files print about 4 cm and 5 cm, the US files 1.5 and 2 inches. Should the Spanish files add centimetres? (ES-4; C-009)
14. **Pinching the nose and AED in the Spanish files.** The Spanish files do not tell the rescuer to pinch the nose for mouth to mouth breaths, and do not tell the rescuer to send someone for a defibrillator (DEA), because no Spanish source read says either. UK and US files do. Should they be added? (ES-7, ES-8; D-012, D-013)
15. **Catalan sources and a Spanish government replacement.** Two Canal Salut pages in Catalan are cited and were translated by meaning into the Spanish text. Is there a Spanish language government source that can replace them? Cruz Roja and SAMUR were unreachable. (ES-10)
16. **semFYC cited for infant CPR numbers.** The Spanish infant file cites semFYC beside ERC for numbers that semFYC states only for a "niño". Is that acceptable, since ERC states the same numbers? (ES-11)
17. **Pause length in compressions.** US sources say under 10 seconds and ERC under 5 seconds. No file states it. Should it be added? (US decisions, "Pause length"; C-014)
18. **Spanish register.** Spanish protocol steps use the "tú" imperative, the Spanish UI uses "usted". Which should the whole app use? Changing the protocol text needs a native clinician or editor, so it was not changed. (review finding)
19. **Infant chest thrust landmark in Spain.** `es/infant` `chest-thrusts` says "sobre el esternón" (AEPED, Madrid, Gencat). ERC gives "lower half of the sternum" for CPR compressions, and the research read does not show it for choking thrusts. Should the Spanish text add "mitad inferior"? The text was left unchanged. (D-006)

## Update flow notes

The service worker uses `registerType: 'prompt'` and registers once at launch, with no timers. A new version downloads in the background and waits. Nothing reloads until the user taps Update in the toast or in Settings. The toast is not mounted on the protocol screen, so it can never cover or shift protocol buttons or the emergency bar. A press on any protocol button also dismisses it. A dismissed toast returns on the next launch while the worker is still waiting.

Installed iOS web apps are often resumed from memory instead of relaunched, so the launch check can be days apart. This is accepted in exchange for no polling and no surprise reloads. Users can force a check by closing the app from the app switcher.
