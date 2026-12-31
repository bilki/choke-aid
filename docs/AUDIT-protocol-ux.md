# Protocol flow audit (UX rework)

Audit of the nine protocol files (`src/data/protocols/{us,uk,es}/{infant,child,older}.*.json`) done for the protocol UX rework (feature FEAT-002). Baseline is commit `b1d75e7` (content 0.1.2 for the US and the UK infant and child files, 0.2.1 for the UK older and all ES files). Result is content 0.2.0 (US, UK infant and child) and 0.3.0 (UK older, ES). **All files stay `pending-clinician-review`.**

The old and new wording of every node is in [CONTENT-CHANGES.md](CONTENT-CHANGES.md). Source ids (US-nn, UK-nn, ES-nn, SUP-nn) refer to [SOURCES.md](SOURCES.md), conflict ids (C-nnn) to [CONFLICTS.md](CONFLICTS.md), open questions (M20 to M25) to [METHODOLOGY.md](METHODOLOGY.md). No new source was used and no number changed (30:2, 100 to 120 per minute, depths, 5 initial breaths, "up to 5" or "5" blows and thrusts are as before). No new conflict was met, so CONFLICTS.md only got a note on the node ids.

## Rules applied

- A step is one imperative sentence, at most 14 words (aim 12). A decision is one short question. Checked for every node of every file by `src/data/content.test.ts`.
- `note` only for a safety caution, at most 16 words, never a repeat of the text. The voice reads the text and then the note.
- Option labels have at most 5 words and use the same set in every file (translated in Spanish) ("Yes, breathing", "No, still choking", "Limp, not responding", "Help is here").
- One caution once per phase. The same caution may come back after a different phase (back blows, then thrusts, then CPR), never twice in the same phase.
- No two steps in a file share the same text. The only repeated texts are the check questions after back blows and after thrusts (they have different targets). The unit test lets decisions repeat and nothing else.
- A screen asks for one action. Position and action are separate screens for back blows, chest thrusts (infant and older), abdominal thrusts, and the 5 initial rescue breaths (open the airway, then breathe). The 2 breath step stays one step because the 2 breath instruction must live in exactly one step. The CPR step keeps hand placement in its text and depth, rate and "let the chest rise" in its note.
- Sources are not dropped from a node: a node cites the union of the sources of the old nodes it came from. Split nodes cite the sources of their parent.

## Findings that apply to all nine files

| #   | Found                                                                                                                                                                                                               | Changed                                                                                                                                                                                                                                                                                            | Kept, and why                                                                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Step text of up to 54 words (US child `back-blows`: 54).                                                                                                                                                            | Every text at most 14 words, notes at most 16.                                                                                                                                                                                                                                                     | Meaning and numbers are unchanged. Details that no longer fit are listed in M24.                                                                                                            |
| 2   | `call-help` mixed "shout, have someone call, if alone call on speaker, do not delay" in one text.                                                                                                                   | Two steps with `when`: `call-help` ("Call 911 and put it on speaker", `can-call`) and `call-shout` ("Shout for help and send someone to call 911", `cannot-call`). "Do not delay first aid" stays as the note of both (C-007: call before the first blow, ERC SUP-01).                             | The call is still before the first back blows. The UK note that 112 also works stays on the UK `call-help` (RCUK, UK-16).                                                                   |
| 3   | `u-call` in the unresponsive branch repeated the shout and the call, added the AED and (infant, child) the alone rule, in 31 to 40 words. Every path into the branch had passed `call-help` already.                | Removed. AED moved to the note of `u-lay` (SUP-01 ERC: a second rescuer fetches the AED, a single rescuer starts CPR first; SJA UK-14 for "do not leave the person"). The lone rescuer rule is the step `u-alone` (`when: cannot-call`, infant and child only).                                    | AED caution kept, no AED operating steps (M14, M22). 1 minute rule kept only where it already existed (C-008, M4, M21).                                                                     |
| 4   | `look-mouth` step after every thrust phase, `u-look` before the breaths, and "Look in the mouth" again in the 2 breath step.                                                                                        | `look-mouth` folded into the check decision after the thrusts (note: "Remove an object only if you see it. Never sweep blindly with a finger."). One `u-look` stays before the 5 breaths. The 2 breath step keeps only "Remove an object only if you see it." (the object may show up during CPR). | C-012: never a blind sweep, remove only a visible object (SUP-01, AEPED, NHS, SJA). The UK and ES back blow step keeps its own mouth check note (C-013: SJA and NHS check after each blow). |
| 5   | "If you cannot or will not give breaths, keep pushing" on every breath step, "Keep going until help arrives..." on every `u-check`.                                                                                 | The first appears once per run on the first breath step (`u-airway`, `u-airway5`, and the 2 breath step of the older files because the adult route has no 5 breath step). The second is gone: the answers "No, keep going" and "Help is here" carry it (M24).                                      | The ERC rule that compressions-only is better than no CPR (SUP-01).                                                                                                                         |
| 6   | The same check question three or four times per file (`back-check`, `chest-check`, `u-check`...) with different option wording across files ("Yes", "Yes, breathing or talking", "Baby is limp or not responding"). | Same label set in every file. The check after thrusts carries the mouth note.                                                                                                                                                                                                                      | The check after back blows and after thrusts stay two nodes: the next step differs (thrusts versus back blows).                                                                             |
| 7   | Flow gaps (see below).                                                                                                                                                                                              | Fixed where a source supports it.                                                                                                                                                                                                                                                                  | Open ones are listed in M25.                                                                                                                                                                |

### Flow gaps

| Gap                                                                                                                                | Result                                                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Option labels that said nothing about the person ("Yes", "No, keep going", "Yes, breathing or crying") and differed between files. | One label set, 5 words at most.                                                                                                                                                                                                                            |
| Back blows or thrusts that ended in "object out" only through an unclear option.                                                   | Every check decision has "Yes, breathing" to `recovered`, "No, still choking" back into the cycle and "Limp, not responding" to `u-lay`. The loop (blows, thrusts, blows) always passes a check, so a user is never trapped without the unresponsive exit. |
| Unresponsive transition from any check.                                                                                            | Present after every back blow and thrust check. Not added to the cough watch question and the first question (M25a, b): a direct exit would skip the call on that path.                                                                                    |
| Breaths show an object during CPR.                                                                                                 | Stays in the CPR cycle. The 2 breath note says to remove a visible object. `u-check` handles recovery. No jump back into the choking steps (ERC: continue CPR).                                                                                            |
| "Breathing again after CPR".                                                                                                       | `u-check` "Yes, breathing" goes to `recovered`. No recovery position step: only semFYC and MedlinePlus (no description) mention it, so R4 and C-023 apply. Open question M23.                                                                              |
| Terminal states.                                                                                                                   | `recovered` (see a doctor, extra note per country, C-018, M9) and `emergency-services` ("Let the emergency team take over and follow their instructions."). Both reachable from `u-check`, `recovered` also from the checks.                               |
| Cough watch and cough check loop.                                                                                                  | Kept: "Still coughing hard" goes back to the watch step. It exits through "Yes, getting worse" (call, blows) and "No, breathing normally" (recovered). The watch step carries the caution "Do not hit the back or put fingers in the mouth" (C-021).       |
| `u-age` question in the older UK and ES files.                                                                                     | Kept, same targets and auto answer below 216 months (M5, C-005). The 5 breath route has two screens now (`u-airway5`, `u-breaths5`).                                                                                                                       |
| `which-thrust` in the US and ES older files.                                                                                       | Kept (C-016, M10). The UK older file still has no chest thrust branch.                                                                                                                                                                                     |

## US

### US infant (0.1.2 to 0.2.1)

- Found: 48 word longest step (`chest-thrusts`: turn the baby, thumbs, nipple line, five thrusts), `call-help` with four instructions, `u-call` 33 words with the AED and the alone rule, two mouth looks in the unresponsive branch, breath caution on every breath step.
- Changed: `back-blows` into `bb-position` and `back-blows` (US: palm of the hand, support the jaw as a note); `chest-thrusts` into `ct-turn`, `ct-hands` and `chest-thrusts` (note "Do not use abdominal thrusts on a baby"); `look-mouth` and `chest-check` merged; `u-call` removed into the `u-lay` AED note and `u-alone`; `u-breaths` into `u-airway` (neutral head) and `u-breaths` (5 one-second breaths, chest rise note); `u-cpr` text "Push 30 times with two thumbs on the lower breastbone, fingers around the chest" with depth "1.5 inches (4 cm)", rate and "let the chest rise" in the note.
- Kept: two thumbs (M1, C-002), 5 initial breaths (M2, C-003), "5" blows and thrusts (C-013), "just below the nipple line" landmark, 1 minute rule says "go for help" (no "take the baby" because the US sources do not say it).

### US child (0.1.2 to 0.2.1)

- Found: longest step 54 words (`back-blows`: kneel, lean, support, five blows, heel of the hand), `abdominal-thrusts` 5 sentences, same `u-call` and look repeats as the infant file.
- Changed: `back-blows` into `bb-position` and `back-blows`; `abdominal-thrusts` into `at-position` ("Stand or kneel behind, arms round the belly, fist above the navel", note "Keep the fist well below the breastbone") and `abdominal-thrusts` (note "Do not squeeze the rib cage"); `abdominal-check` carries the mouth note; `u-airway` ("Tilt the head back a little past neutral") and `u-breaths`; CPR "heel of one or two hands" (M24b).
- Kept: abdominal thrusts for a child (C-001), 5 initial breaths (M2), 8 year line (C-006).

### US older (0.1.2 to 0.2.1)

- Found: no `u-call` alone rule (correct, M4), `u-call` repeated the shout and the AED request, `u-breaths` begins with "Look in the mouth".
- Changed: `back-blows` into position and blows; abdominal thrusts into `at-position` and `abdominal-thrusts`; chest thrusts (late pregnancy, `which-thrust`) into `ct-position` ("fist on the breastbone, between the nipples") and `chest-thrusts`; `look-mouth` folded into `thrust-check`; `u-call` gone, AED in the `u-lay` note; `u-breaths` is one 2 breath step with the mouth note and the "cannot or will not" caution; `u-cpr` "hands stacked, arms straight", depth "2 to 2.4 inches" in the note.
- Kept: compressions first for adults (AHA, no 5 breaths), no no-phone rule (M4), no `u-look` step (there never was one in this file).

## UK

### UK infant (0.1.2 to 0.2.1)

- Found: `call-help` told the lone caller to take the baby and call on speaker, back blow note carried the mouth check and the never sweep rule, `u-call` 31 words.
- Changed: `call-help` now "Call 999, put it on speaker and keep the baby with you." (the "take the baby with you" of the source, RCUK and SJA) with the note "Do not delay first aid. 112 also reaches emergency services."; `back-blows` split, note kept ("Check the mouth after each blow. Never sweep blindly with a finger", C-013); `chest-thrusts` into three screens ("a finger's width below the nipple line", "up to 5 sharp thrusts downward", note "Do not squeeze the baby's belly"); `u-alone` ("If alone, do CPR for 1 minute, then take the baby to get help", SJA, RCUK, C-008); `u-airway` ("Keep the baby's head neutral and lift the chin") and breaths; recovery note "A baby who had chest thrusts should be seen in hospital." kept (C-018).
- Kept: "up to 5" (C-013), 4 cm and "a third" (C-009), two thumbs (M1).

### UK child (0.1.2 to 0.2.1)

- Found: `back-blows` 52 words with "Use less force for a smaller child".
- Changed: `bb-position` and `back-blows` (note "Check the mouth after each blow. Never sweep blindly. Less force for a smaller child."); `at-position` ("fist between navel and breastbone") and `abdominal-thrusts` ("Give up to 5 sharp thrusts in and up, other hand over the fist"); `u-alone` with "take the child"; CPR "heel of one or two hands" (M24b), note "about 5 cm (a third)".
- Kept: "up to 5", recovery note "A child who had abdominal thrusts should be seen in hospital."

### UK older (0.2.1 to 0.3.1)

- Found: no chest thrust branch (M10, C-016), `u-call` said "Do not leave the person to fetch [an AED] yourself" (SJA), `u-age` between `u-look` and the breaths, two separate breath steps (5 and 2).
- Changed: back blows and abdominal thrusts split; no `which-thrust` (unchanged); AED note "If someone else can, send them for an AED. Do not fetch it yourself." on `u-lay`; `u-airway5` and `u-breaths5` for the child or teenager route, `u-breaths` for the 2 breaths; `u-cpr` note "Push down 5 to 6 cm, 100 to 120 a minute. Let the chest rise."
- Kept: `u-age` with auto answer (M5, C-005), "Lower the person gently to the ground, on their back", no no-phone rule (M4).

## Spain

### ES infant (0.2.1 to 0.3.1)

- Found: `call-help` four sentences, `u-call` 36 words with the DEA and the alone rule, no pinch in the infant breath step (correct, mouth over mouth and nose).
- Changed: `call-help` "Llama al 112 y ponlo en manos libres." and `call-shout` "Pide ayuda a gritos y que alguien llame al 112.", both with the note "No retrases la maniobra."; back blows split (note "Sujeta bien la cabeza del bebé."); `chest-thrusts` into `ct-turn`, `ct-hands`, `chest-thrusts`; `u-lay` note "Si hay alguien más, que busque un DEA (desfibrilador)." (ERC paediatric 2025 text and the CERCP translation, M14); `u-alone` "Si estás solo, haz RCP durante 1 minuto antes de ir a buscar ayuda."; `u-airway` and `u-breaths` ("Da 5 insuflaciones de 1 segundo, tu boca sobre su boca y nariz."); CPR note "Hunde un tercio (unos 4 cm)..." (C-009, M13).
- Kept: no 061 (M12), tú register (M18), "sobre el esternón" landmark (M19).
- Dropped: "rodea el pecho con las manos" in the CPR text, "de 1 segundo" in the 2 breath step, "al menos" before "un tercio" (M24).

### ES child (0.2.1 to 0.3.1)

- Found: `back-blows` with the "if you see the object, take it out" note on the blow step, `u-call` 3 sentences.
- Changed: `bb-position` and `back-blows` (note "Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas."); `at-position` ("pon el puño entre ombligo y esternón") and `abdominal-thrusts`; `u-airway` and `u-breaths` ("Pellízcale la nariz y da 5 insuflaciones de 1 segundo, boca con boca.", nose pinch from the NHS page, M14); `u-breaths2` "Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones."
- Kept: abdominal thrusts for a child, recovery note "Tras compresiones abdominales, debe verlo un profesional sanitario." (C-018).

### ES older (0.2.1 to 0.3.1)

- Found: chest thrusts at the lower third of the thorax (semFYC, C-016, with `which-thrust` as in the US older file), `u-call` with "No dejes a la persona para ir a buscarlo tú" (DEA), `u-age` plus 5 and 2 breath steps.
- Changed: back blows, abdominal and chest thrusts split (`ct-position`, `chest-thrusts`); `which-thrust` question shortened ("¿Embarazo avanzado, obesidad o no puedes rodear su abdomen?"); `thrust-check` carries the mouth note; `u-lay` note "Si hay alguien más, que busque un DEA. No lo busques tú."; `u-airway5` and `u-breaths5`; the 2 breath step note "Saca solo un objeto visible. Si no puedes o no quieres dar insuflaciones, sigue comprimiendo."
- Kept: `u-age` auto answer, no no-phone rule (M4), recovery note for abdominal or chest thrusts.

## Deliberately not changed

- Source lists, `sourceRefs` meaning, `reviewStatus`, `ageCoverage`, `autoAnswer`.
- Numbers: 30:2, 100 to 120, depths (the cm value stays in the `depth` field and now also in the note), 5 initial breaths up to 18 years (C-005).
- No recovery position, no AED operating steps, no no-phone rule for the older files, no chest thrusts in the UK older file.

## Tests that guard the result

- `src/data/content.test.ts`: text, note and label limits, one sentence, no duplicate text.
- `src/data/loader.test.ts`: schema (including `when`), graph integrity for all nine files, auto answers.
- `src/modes/protocol/player.test.ts`: `when` skip for both phone answers, Back after a skip, restart keeps the options, every node reachable for a run with a phone and without.
- `src/data/audio.test.ts` and `src/data/flows.test.ts`: spoken text, clips and diagrams match the data.

## Review follow-up (round 2)

Issues from review 2026-05-01-000001 and what was done.

| #   | Issue                                  | Outcome                                                                                                                                                                                                                                                                                                                                             |
| --- | -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | US infant `ct-hands` lost "breastbone" | Fixed: "Put two thumbs on the lower breastbone, just below the nipple line." ES infant also got "mitad inferior del esternón".                                                                                                                                                                                                                      |
| 2   | CPR stop rule removed                  | Fixed: back as the `u-check` note in all nine files.                                                                                                                                                                                                                                                                                                |
| 3   | AED demoted to a note                  | Fixed: own step `u-aed` after `u-lay`, with "do not fetch it yourself" kept for UK and ES older.                                                                                                                                                                                                                                                    |
| 4   | No test pins retained cautions         | Fixed: `retained safety content` tests in `src/data/content.test.ts`.                                                                                                                                                                                                                                                                               |
| 5   | Lone rescuer rule shown once           | Not changed, by decision. `u-check` is shared by both phone answers and a note cannot be conditional without a new schema field or a loop step, which would add a screen to every no-phone cycle. `main` had the same placement, and the older files have no such rule in any source (M4). Open for clinician review, listed in CONTENT-CHANGES.md. |
| 6   | Focus not moved after Start            | Fixed: `Player` focuses the step text on mount and on every step change. The keyboard e2e now expects focus on the step text.                                                                                                                                                                                                                       |
| 7   | Preload targets unresolved             | Fixed: `player.upcoming(state)` resolves skipped and auto answered nodes, and `Player` preloads those. The start screen also preloads the first clip of each age group.                                                                                                                                                                             |
| 8   | Unlock followed by immediate pause     | Mitigated: `VoicePlayer.stop()` pauses only when a real clip is playing, so the silent unlock clip is never paused. Real iOS Safari cannot be tested here and is still unverified.                                                                                                                                                                  |
| 9   | Tap-synchronous unlock not tested      | Fixed: a ProtocolView test stubs `Audio` and asserts the silent clip plays synchronously inside the Start click.                                                                                                                                                                                                                                    |
