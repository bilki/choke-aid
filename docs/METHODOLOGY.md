# Methodology

Status: Phase 2 content written, and the owner's answers to the open questions applied (content 0.2.0 where changed). **All protocol content is pending clinician review. Clinician or certified first aid instructor review is recommended before public release.** Nothing in this repository is medical advice.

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
4. If a detail is missing in all sources for a country, the detail is left out instead of borrowed from another country, unless the supranational text supplies it (rule R3). Example: the Spanish infant and child depth gets "unos 4 cm" and "unos 5 cm" because the ERC 2025 text, which wins over national sources, names those values as approximations. Where the owner allowed it, a detail missing from ERC was taken from NHS or AHA text instead (the nose pinch in the Spanish files, see M14).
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
- The question for 8 to 12 year olds (ERC still treats them as children, with 5 initial breaths) was decided by the owner: the bands stay, see M5 below and [research/decisions-us.md](research/decisions-us.md). The UK and ES older files already give 5 initial breaths to anyone under 18.

The thresholds live in one place, `AGE_BAND_THRESHOLDS_MONTHS` in `src/domain/age.ts`. A country can override them in `COUNTRY_AGE_BAND_THRESHOLDS_MONTHS` in the same file. No country overrides exist yet. UK (FEAT-003 part B): no UK source demands different thresholds, so the shared bands are used, see [research/decisions-uk.md](research/decisions-uk.md). ES (FEAT-003 part C): no Spanish source gives an upper age for "niño" or demands different thresholds, so the shared bands are used, see [research/decisions-es.md](research/decisions-es.md).

## Review process

Followed so far:

- Each step was written from a source that was read, and cited per node (see above).
- The conflicts and differences docs were checked against the final JSON by re-reading every node of the nine files. Discrepancies are listed below.
- Automated tests enforce structure and citations. They cannot check medical correctness.

Still required before any file's `reviewStatus` changes from `pending-clinician-review` to `reviewed`:

1. A second person checks each step against its cited sources.
2. A clinician or certified first aid instructor in each country reviews the file for that country and answers the open questions and confirms the defaults below.
3. The `contentVersion` and `contentDate` are bumped and `reviewStatus` is set to `reviewed` only by that reviewer's sign off.

**Spoken wording.** From content version 0.1.2 the `spoken` field of every node is the displayed text followed by the note, with emergency numbers read digit by digit and "cm" spelled out (rule in `scripts/spoken.mjs`, enforced by `src/data/audio.test.ts`). Earlier versions (0.1.1) had hand-shortened `spoken` strings that dropped cautions, and those were replaced. The reviewer should confirm that the voiced text, including the note appended as a second sentence, reads correctly aloud. The Spanish and English clips are synthetic and have not been listened to by a native speaker or a clinician.

**Notice.** Clinician review is recommended before public release. The app shows "content pending clinician review" under Settings, About and disclaimer (and the launch disclaimer), not on protocol steps, and this notice is repeated in the [README](../README.md) and the [ROADMAP](ROADMAP.md).

## Limitations

- **Unreachable or unreadable sources.** The AHA full text on cpr.heart.org and ahajournals.org, the CDC, Mayo Clinic and the Elsevier journal pages return 403 (bot protection). The AHA 2025 and 2020 Highlights PDFs were read from Internet Archive copies. The AHA 2025 pediatric body text (Parts 6 and 7) could not be read, only the Highlights summary, which lists changes and not unchanged numbers such as pediatric depth, rate and ratio. A second attempt after the owner's answers failed again (Internet Archive HTTP 429, no open full text in Europe PMC); an open secondary review was read instead, see M8. ERC 2021 and 2025 full text was read from open access repository copies.
- **Spanish sources.** Cruz Roja Española (web application firewall), SAMUR (403) and Murcia Salud (Radware) were unreachable and not bypassed. The YouTube video (user supplied) could be read only as a title and description, because the transcript sits behind a sign in check, so it is not cited by any node. The semFYC page answered 200 on the first read and 403 on a later re-check (intermittent bot protection). The Generalitat de Catalunya pages exist only in Catalan. Only 9 of 14 Spanish sources had readable step text. The ES files also cite one NHS page (in English, for the nose pinch, M14) and the ERC English originals.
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

## Medical questions for the owner and the clinician

Consolidated and deduplicated from the open questions in [research/decisions-us.md](research/decisions-us.md) (US-n), [research/decisions-uk.md](research/decisions-uk.md) (UK-n) and [research/decisions-es.md](research/decisions-es.md) (ES-n). The conflict ids point to [CONFLICTS.md](CONFLICTS.md), the difference ids to [DIFFERENCES.md](DIFFERENCES.md). The numbers M1 to M25 are stable and were not renumbered when the list was split. Dates are 2026-12-31 (sandbox clock). **Every file is still `pending-clinician-review`: a resolution below is the owner's or a default's, not a clinician's sign off.**

Importance, as used below: **high** means the files differ from what a national source tells lay people to do, **medium** means a wording or completeness choice that could change what a rescuer does, **low** means no change in what a rescuer does.

### Resolved (owner decision)

- **M1. Infant chest thrusts and compressions technique. Importance: high.** Kept: two thumbs encircling the chest (ERC 2025, SJA, RCUK 2025), per the owner's standing rule that supranational sources (ERC, ILCOR) win over national ones. AHA 2025 (heel of one hand for infant choking) and BRC and NHS (two fingers) stay recorded as conflict C-002. No data change. Still flagged for clinician sign off, and the NHS baby pages (reviewed 2024 and 2026) should be checked again before release. (US-1, UK-1, UK-9)
- **M5. Where "child" ends. Importance: medium.** Two parts, both decided.
  - Ages 8 to 12: the current bands stay (child 1 to under 8 years, older 8 to under 18 years). The US sources AHA, the American Red Cross and Sacramento County use 8 as the line. The band only matters for the US, because the UK and ES older files already follow ERC (5 initial breaths when the casualty is a child or teenager under 18). No data change. (US-3; C-006)
  - Child or adult question in the older flows: asked only when the age is not known. When the Protocol screen runs from a stored profile, the UK and ES `u-age` decision is answered automatically from the profile's age in months (under 216 months, 18 years, gives the 5 initial breaths, 216 or more starts compressions). When the user came through the anonymous age group buttons, or chose the older group over a profile, the question is still asked, because the older band includes adults. The US older flow is unchanged (AHA starts with compressions). See "Automatic answers from a profile" below. (UK-3, ES-5; C-005, D-011)
- **M13. Compression depth in centimetres for Spanish infants and children. Importance: medium.** Done, from the ERC English text. Infant: "al menos un tercio del grosor (unos 4 cm)". Child: "(unos 5 cm)". ERC 2025 gives the cm values only as approximations (exact quote in CONFLICTS C-009), so the fraction stays first and the cm figure follows. The ES older step already read "de 5 a 6 cm" and matches ERC. (ES-4; C-009, D-007)
- **M18. Spanish register. Importance: low.** Done: "tú" everywhere. The Spanish UI strings in `src/i18n/dictionary.ts` were changed from "usted" to "tú" and now match the protocol text. (review finding; D-002)

### Resolved (default applied, clinician to confirm)

The owner asked for these defaults to be applied. Each is the conservative or the source-hierarchy choice, and the clinician should confirm it.

- **M3. Calling before the first back blow. Importance: high.** Default kept: call on speaker as soon as the person cannot cough, speak or breathe, before the first back blows (ERC). BRC, SJA and the RCUK adult page say to call after the first cycle. Not answered: whether a mild episode should ever be reported to emergency services (the files only watch a strong cough). (UK-2, ES-1; C-007)
- **M4. Lone adult rescuer without a phone. Importance: medium.** Default kept: the three older files say nothing, because no UK, ES or US adult source gives a rule (the 1 minute rule is ERC paediatric only). (US-4, UK-4; C-008)
- **M6. Infant back blow position wording. Importance: low.** Default kept: "face down along the forearm, head lower than the body, support the head or jaw" ("resting on your thigh" in the UK files). (US-5, UK-7; C-020)
- **M7. Blocked airway during rescue breaths. Importance: low.** Default kept: "5 breaths, if the chest does not rise check the mouth, reposition the head and try again". NHS and ERC 2021 allow up to 5 attempts. (US-6, UK-8)
- **M8. AHA 2025 pediatric full text. Importance: medium.** Default kept: the US numbers stay as they are. A second attempt to read AHA Parts 6 and 7 failed: the Internet Archive answered HTTP 429 (rate limit) for the cpr.heart.org and ahajournals.org pages, Europe PMC lists Part 6 (doi 10.1161/cir.0000000000001370) and Part 8 (doi 10.1161/cir.0000000000001368) with no open full text, and the Archive search found nothing. An open secondary review was read instead: Lee JE et al., "Updated pediatric cardiopulmonary resuscitation: a comprehensive review of the 2025 guidelines", Anesth Pain Med (Seoul) 2026, doi 10.17085/apm.26581, PMC13175904. It restates AHA 2025 as: rate 100 to 120 per minute, "a depth of approximately one-third of the anterior-posterior diameter of the chest", infants either heel of one hand or two thumbs encircling, two fingers no longer recommended, "15:2 if 2 rescuers (prepuberty)" and "30:2 if 1 rescuer (any age)", pauses "less than 10 s", AED as soon as possible. **Nothing was changed.** Two points for the clinician: the review gives no fixed inch figure, while the US files print about 1.5 inches (4 cm) and about 2 inches (5 cm) from the older US pages (Sacramento, MedlinePlus, American Red Cross); and a secondary review is not the guideline text. (US-7)
- **M9. Aftercare. Importance: medium.** Default kept (conservative): every recovered end says to get medical help even if the person seems fine, with extra text after thrusts. (UK-5, ES-9; C-018)
- **M10. Chest thrusts for late pregnancy or a person the rescuer cannot reach around. Importance: medium.** UK older file: left without it. The ERC First Aid 2025 text (SUP-02), the ERC paediatric 2025 text, the ERC lay booklet and the RCUK choking, first aid and CPR pages were searched again for pregnancy, obesity and chest thrust technique and have none. The only chest thrust mention is general: "Back blows, abdominal and chest thrusts are reserved for persons who have signs of severe complete airway obstruction, such as inability to cough or speak." Spanish landmark kept as semFYC states it ("tercio inferior del tórax", ES older `chest-thrusts`). The difference is documented in C-016 and D-014: the US says the middle of the breastbone between the nipples (AHA, MedlinePlus), OCU says "mitad del esternón". (UK-6, ES-6)
- **M11. "Up to 5" versus exactly 5. Importance: low.** Default kept: "up to 5" in the UK and ES files (ERC, BRC, RCUK), "5" in the US files. (ES-3; C-013, D-004)
- **M12. The number 061 in Spain. Importance: low.** Resolved by removal. The note "También puedes llamar al 061" is gone from the three ES `call-help` nodes: it rested on semFYC only (rule R4), and the app should show one emergency number, 112. (ES-2; C-022, D-001)
- **M14. Pinching the nose and the defibrillator (DEA) in the Spanish files. Importance: medium.** Both added, in Spanish.
  - DEA, from ERC (English, paediatric 2025): "If a second rescuer is available, they should call the EMS while the first rescuer starts CPR, and then bring and attach an automated external defibrillator (AED) as soon as possible for children of all ages. [...] If there is only a single rescuer, calling the EMS and starting CPR should be prioritised over fetching and attaching an AED." Added to the step `u-aed` (formerly `u-call`) in the three ES files (note of `u-aed`) ("Si hay alguien más, envíalo a buscar un DEA (desfibrilador)", and in the older file "No dejes a la persona para ir a buscarlo tú"). No AED operating steps, as in every country.
  - Nose pinch: not in the ERC texts read (the paediatric 2025 text says "blow steadily into the child's mouth (or infant's mouth and nose)", the ERC adult 2021 text and the lay booklet say nothing about the nose) and not in the CERCP translation extract. Fallback per the owner's rule: NHS, "How to resuscitate a child" (page last reviewed 21 May 2026): "Close the soft part of their nose using the index finger and thumb of the hand that's on their forehead." Added to the ES child and older breath steps ("Pellízcale la nariz"), citing the NHS page as a source in English ("original en inglés"). Not added to the infant file (mouth over mouth and nose). Limit: the NHS page is a child page, and the same wording is used for adults in the older file's 2 breaths step. (ES-7, ES-8; D-012, D-013)
- **M15. Catalan Canal Salut sources. Importance: low.** Rule applied: a Catalan citation was dropped from every node that also cites AEPED, the CERCP translation of ERC or the Comunidad de Madrid page, since those already support the step in Spanish. Kept where Catalan is the only Spanish-government support: the `recovered` nodes ("encara que sembli estar bé", Canal Salut, ES-06), the `u-lay` nodes (Canal Salut CPR page), the ES older `cough-watch` and `u-check` nodes. Both Catalan pages are still cited in every ES file. Cruz Roja and SAMUR remain unreachable. (ES-10; D-018)
- **M16. semFYC cited for infant CPR numbers. Importance: low.** semFYC was dropped from the ES infant `u-breaths`, `u-cpr` and `u-breaths2` nodes, which already cite the ERC English text and the CERCP translation for the same numbers. It stays cited in `u-check`, so the file's source list is unchanged. (ES-11)
- **M17. Pause length in compressions. Importance: low.** Default kept: no file states it (US sources "under 10 seconds", ERC "under 5 seconds"). (C-014)
- **M19. Infant chest thrust landmark in Spain. Importance: low.** Default kept: "sobre el esternón" as AEPED, Madrid and Gencat state it. No source read gives a choking thrust landmark (ERC gives "lower half of the sternum" for CPR compressions only). (D-006)

### Still open

- **M2. Five initial rescue breaths for the under 8 band in the US. Importance: high.** No owner decision and no default was given. The data follows ERC: the US infant and child files give 5 initial breaths where MedlinePlus and the American Red Cross start with compressions. Is that acceptable for US lay users? Clinician to answer. (US-2; C-003)
- **M20. Shortened and merged steps. Importance: high.** The protocol UX rework (content 0.2.0 to 0.3.0, see [CONTENT-CHANGES.md](CONTENT-CHANGES.md)) cut every step to one sentence of at most 14 words and split long steps into one action per screen. No number and no source changed. The clinician should read the new wording per country, especially: the back blow, chest thrust and abdominal thrust position steps, the CPR hand placement (now a short sentence, with depth, rate and "let the chest rise" in the note), and the details that no longer fit (listed in M24).
- **M21. One minute of CPR for a lone rescuer without a phone. Importance: medium.** The rule is now the single step `u-alone`, shown only when the user said on the start screen that they cannot call (infant and child files only, as before). It sits at the same place as before: after laying the person down and before the first breaths. US text: "If alone, do CPR for 1 minute, then go for help." UK text adds "take the baby (child) to get help" (SJA, RCUK). ES: "haz RCP durante 1 minuto antes de ir a buscar ayuda". Is that placement right, and should the step also appear for a user who can call but has to leave the person to find a phone? (US-4, UK-4, ES-1; C-008)
- **M22. Defibrillator (AED) note. Importance: medium.** The AED instruction is now its own step (`u-aed`, after the lay-down step `u-lay`): "If someone else is there, send them for an AED." UK and ES older files add "Do not fetch it yourself" (SJA, ERC: a single rescuer starts CPR first). The separate "Shout for help, call now" step in the unresponsive branch was removed because every route into that branch already passed `call-help`. No AED operating steps, as before (M14).
- **M23. Recovery position after CPR. Importance: medium.** Not added. Only semFYC (ES) and MedlinePlus (US, no description) mention it, so rule R4 (one source alone is not used) still applies (C-023). After "Yes, breathing" the user goes to the recovered screen ("Get the baby checked by a doctor"). Should a recovery position step follow, and for which ages?
- **M24. Details that did not fit into 14 words. Importance: medium.** (a) The CPR depth is written "a third (about 5 cm)" in the UK and ES child and infant notes. The ES wording was "al menos un tercio"; "al menos" is now only in the `depth` field, not on screen. (b) CPR hand choice for children: "heel of one or two hands" replaces "use both hands if the child is big or you are small". (c) ES 2 breath steps no longer say "de 1 segundo" (the 5 breath steps do). (d) ES infant CPR no longer says "rodea el pecho con las manos" (it is in the choking step). (e) The repeated note "Keep going until help arrives, the person recovers, or you cannot continue" was dropped: the answers "No, keep going" and "Help is here" carry it. (f) "about 1 second each" is now "one-second" in the English breath steps. Clinician: confirm none of these changes what a rescuer does.
- **M25. Flow gaps left on purpose. Importance: medium.** (a) The cough watch question has no "limp, not responding" exit. A person who goes limp while coughing is sent through "getting worse", the call, the back blows and the first check, where "Limp, not responding" appears. A direct exit would skip the call on that path or duplicate the call step. (b) The first question (cough, speak or cry strongly) has no "limp" answer. (c) After CPR, "Yes, breathing" goes straight to the recovered screen (see M23). (d) The 5 initial breaths for the US infant and child files stay as before (M2 stays open); the step is now split into "open the airway" and "give 5 breaths".
- **Clinician sign off on everything above.** No file is `reviewed`. The default and owner resolutions are source-hierarchy choices, not clinical approval.

## Automatic answers from a profile

A decision node may carry `autoAnswer: { ageMonthsBelow, below, atOrAbove }` (optional field, schema version 2 unchanged, so existing files stay valid). `below` and `atOrAbove` must each be the `next` target of one of the node's options, and must differ. The Protocol screen (`src/modes/protocol/ProtocolView.tsx`) uses it only when the flow was opened from a stored profile whose birth date is valid: it computes the profile's age in whole months and jumps to the matching target without showing the question. Skipped nodes are not added to the history, so Back skips them too. With no profile, or after the user taps an age group button, the question is shown as before. Today only `u-age` in the UK and ES older files has one, with `ageMonthsBelow: 216` (the same 18 year line as `ageCoverage`). Diagrams show such a node with a dashed outline. Tests: `src/data/loader.test.ts` (schema, graph integrity, 215 and 216 months), `src/modes/protocol/ageGroup.test.ts` and `ProtocolView.test.tsx` (profile versus no profile).

## Update flow notes

The service worker uses `registerType: 'prompt'` and registers once at launch, with no timers. A new version downloads in the background and waits. Nothing reloads until the user taps Update in the toast or in Settings. The toast is not mounted on the protocol screen, so it can never cover or shift protocol buttons or the emergency bar. A press on any protocol button also dismisses it. A dismissed toast returns on the next launch while the worker is still waiting.

Installed iOS web apps are often resumed from memory instead of relaunched, so the launch check can be days apart. This is accepted in exchange for no polling and no surprise reloads. Users can force a check by closing the app from the app switcher.
