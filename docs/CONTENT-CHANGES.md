# Content changes for clinician review

<!-- Written once from the protocol JSON before (b1d75e7) and after the protocol UX rework. The tables come from the data, not from a script in this repo. -->

This is the change log of the protocol UX rework (task protocol-ux-rework, feature FEAT-002). Every file is still `pending-clinician-review`. The wording of every screen was shortened, repeated cautions were removed, long steps were split into one action per screen, and a phone question was added (`when` on steps). No new medical source was used and no number was changed. Read this together with [AUDIT-protocol-ux.md](AUDIT-protocol-ux.md) (what was found and why) and [METHODOLOGY.md](METHODOLOGY.md) (open questions M20 to M25).

Rules the new text follows (checked by `src/data/content.test.ts`): the text of a node is one imperative sentence of at most 14 words (a decision is one short question), a `note` appears only for a safety caution, has at most 16 words and never repeats the text, and option labels have at most 5 words. The voice reads the text and then the note.

## What a clinician should look at first

1. **Phone question.** The start screen asks once whether the user can call. The step `call-help` ("Call 911 and put it on speaker.") is shown when yes, `call-shout` ("Shout for help and send someone to call 911.") when no. In the unresponsive branch of the infant and child files the sourced lone rescuer rule ("alone, no phone: CPR for 1 minute, then go for help") is the step `u-alone`, shown only when the user said they cannot call. The older files have no such rule, as before (M4). Nothing was invented.
2. **Repeated call removed in the unresponsive branch.** Every route into the unresponsive branch passes `call-help`, so the old second call (`u-call`) is gone. The AED instruction is now its own step `u-aed` after `u-lay` (see the review follow-up below). See question M22.
3. **Thrusts and breaths split into steps.** Back blows, chest thrusts, abdominal thrusts and the 5 initial rescue breaths are now two or three screens each (position, then act). The wording per country is in the tables below.
4. **Look in the mouth.** The step `look-mouth` after thrusts is now the note of the check question ("Remove an object only if you see it. Never sweep blindly with a finger."). One look in the mouth stays before the rescue breaths (`u-look`), and the 2 breath step keeps a short note.
5. **Notes that were removed.** "Keep going until help arrives, the person recovers, or you cannot continue." (repeated on every CPR check): the stop rule was put back as the note of `u-check` in the review follow-up below. "If you cannot or will not give breaths, keep pushing without stopping" appears once on the first breath step of a run (on the older UK and ES files also on the 2 breath step, because the adult route skips the 5 breath steps).
6. **A detail dropped from the Spanish 2 breath steps.** "de 1 segundo" is no longer in the Spanish 2 breath text (older, child) to stay within 14 words. It is still said in the 5 breath steps. See M24.

## Review follow-up (round 2, all nine files)

Changes made after the first review, for clinician attention. Every one restores or raises the prominence of a caution. contentVersion went up by one patch number in every file.

| What                                        | Files     | Change                                                                                                                                                                                                                                                                                  |
| ------------------------------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CPR stop rule restored                      | all nine  | `u-check` note: "Keep going until help arrives, they recover, or you cannot continue." Spanish: "Sigue hasta que llegue la ayuda, se recupere o no puedas continuar." The "or you cannot continue" permission to stop is on screen again.                                               |
| AED is a step again                         | all nine  | New step `u-aed` after `u-lay` (animation `call-emergency`): "If someone else is there, send them for an AED." Spanish: "Si hay alguien más, que busque un DEA (desfibrilador)." UK and ES older keep the note "Do not fetch it yourself." / "No lo busques tú." `u-lay` lost its note. |
| US infant chest thrusts name the bone       | US infant | `ct-hands`: "Put two thumbs on the lower breastbone, just below the nipple line." with the note "Wrap your fingers around the chest."                                                                                                                                                   |
| ES infant chest thrusts name the lower half | ES infant | `ct-hands`: "Rodea su pecho y pon los dos pulgares en la mitad inferior del esternón." The old text ("sobre el esternón") did not say lower half and was unchanged from `main`. Please check it against its source (M20 to M25 list).                                                   |

Not changed, for clinician review: the lone rescuer reminder. `u-alone` ("If alone, do CPR for 1 minute, then go for help.") is shown once, before the breaths. A note cannot depend on the phone answer, and the `u-check` note is full with the stop rule, so no reminder was added to the CPR loop. The older files have no lone rescuer step in any country (M4), as on `main`.

A new test group, `retained safety content` in `src/data/content.test.ts`, now fails if a file loses: "never sweep blindly", "keep pushing without breaths", staying with a coughing person, the AED step (and "do not fetch it yourself" for UK and ES older), the CPR stop rule, the two phone steps, the lone rescuer step in infant and child files, the breastbone in US and ES infant chest thrusts, and "no abdominal thrusts on a baby" (US infant).

## Hands free loops (task handsfree-loops, FEAT-003)

Schema version 3 adds two node kinds. Every file is still `pending-clinician-review`. No new medical source was read and no medical number was added or changed. The loop and CPR screens run without taps and leave only by an exit button, because no source gives a time or cycle limit for back blows or thrusts ([research/time-limits.md](research/time-limits.md), questions M26 to M32 in [METHODOLOGY.md](METHODOLOGY.md)). contentVersion went up one minor number in every file.

| Country | Band   | contentVersion |
| ------- | ------ | -------------- |
| US      | infant | 0.2.1 -> 0.3.0 |
| US      | child  | 0.2.1 -> 0.3.0 |
| US      | older  | 0.2.1 -> 0.3.0 |
| UK      | infant | 0.2.1 -> 0.3.0 |
| UK      | child  | 0.2.1 -> 0.3.0 |
| UK      | older  | 0.3.1 -> 0.4.0 |
| ES      | infant | 0.3.1 -> 0.4.0 |
| ES      | child  | 0.3.1 -> 0.4.0 |
| ES      | older  | 0.3.1 -> 0.4.0 |

### What a clinician should look at

1. **One loop screen instead of the choking chain.** The nodes `bb-position`, `back-blows`, `back-check`, and the thrust position, thrust and check nodes (`ct-turn`, `ct-hands`, `chest-thrusts`, `chest-check`, `at-position`, `abdominal-thrusts`, `abdominal-check`, `ct-position`, `thrust-check`) are replaced by one `maneuver` node. Its actions run in the sourced order, back blows then thrusts, 5 repetitions each, and start over until the user taps "It came out" or "Not responding". The wording of each instruction, its note and its setup (positioning) text is the old node text, unchanged. "Up to 5" stays in the UK and ES text and "5" in the US text. Sources of the removed nodes were added to the loop node.
2. **The three way check question is gone.** The old check ("Is the object out, or can the person cough, speak or breathe?" with "Yes", "No, still choking" and "Limp, not responding") is replaced by two always visible buttons: "It came out" (to the recovered end) and "Not responding" (to `u-lay`). "No, still choking" is no longer a button: the loop simply goes on. The words "or breathing, crying or talking" are no longer in the button, only "It came out" (Ha salido). Please confirm this wording: the recovered button may need to say "or breathing" as the old question did.
3. **Caution kept as a loop caution.** The note of the old check after the thrusts ("Remove an object only if you see it. Never sweep blindly with a finger.", Spanish "Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.") is the `caution` of every loop node, same words, and is voiced. The UK mouth check note on the back blows ("Check the mouth after each blow.") stays as the note of the back blows action, as before (M30). It was not added to other files.
4. **Older US and ES: the which-thrust question moved before the loop.** Before, it was asked after the back blows. It is now asked once, before the loop, because the loop starts with back blows in both cases and then repeats the chosen thrust: "No, use abdominal thrusts" goes to the node `maneuver`, "Yes, use chest thrusts" to `maneuver-chest`. The question text is unchanged. This adds one decision before the first back blow. Please confirm that asking it first is acceptable. UK older has no such question, as on `main`.
5. **Automatic CPR.** The nodes `u-cpr`, the breath step after it (`u-breaths` in the older files, `u-breaths2` in the infant and child files) and the check question `u-check` are one `cpr` node. It runs 30 compressions, then the 2 breath text, then 30 again, without taps. The compression text, note, depth, rate (100 to 120) and 30:2 are unchanged. The breath step wording is the old one, with its note (for example "Remove an object only if you see it.", or in the older files "Remove only a visible object. Unable or unwilling to give breaths? Keep pushing.") moved to `breathCaution`, so the breath phase clip stays short. The question "Is the baby breathing, moving or crying?" is replaced by two always visible buttons, "Breathing or crying" (infant), "Breathing or moving" (child, older) and "Help is here", in Spanish "Respira o llora", "Respira o se mueve" and "Ha llegado la ayuda". "No, keep going" is gone: CPR keeps going by default. The stop rule ("Keep going until help arrives, they recover, or you cannot continue.") is the `caution` of the cpr node, same words, and is voiced.
6. **Lone rescuer cue (infant and child files, no phone only).** The `cpr` node has a `cue` with the wording of `u-alone` ("If alone, do CPR for 1 minute, then go for help.", Spanish "Si estás solo, haz RCP durante 1 minuto antes de ir a buscar ayuda."). The player marks it due at the first phase change after `cue.afterSeconds` of CPR (60 in the UK and ES files, 120 in the US files, see "Lone rescuer time per country" below), and the screen shows it, once, with no automatic action and no stop. The older files have no cue (no source). `u-alone` stays before CPR.
7. **Counting aids are not clinical values.** The 2 second interval between counted blows, the 5 second hold of a positioning step when the voice is off, and the 5 second breath phase are named constants in `src/modes/protocol/pacing.ts`. No source gives them (M27, M32).

### Per file: complete list of changed nodes

Generated from the protocol JSON on `main` (4944899) and on this branch, so it lists every node that was removed, added or changed, per country and age band. Wording is quoted as it is in the data, with `[note: ...]` for the note. Every `maneuver` and `cpr` node cites the sources of the nodes it replaced. Nodes not listed are unchanged.

What each kind of change means for the reviewer:

- **Removed per cycle question (`u-check`, `back-check`, `chest-check`, `abdominal-check`, `thrust-check`).** The app no longer asks a question after each set or CPR cycle. The answers "Yes" and "Limp, not responding" (choking) and "Yes, breathing" and "Help has arrived" (CPR) are the always visible exit buttons. "No, still choking" and "No, keep going" are the default: nothing is asked and the loop goes on. This is the main thing to confirm (M26 to M32).
- **Lone rescuer cue.** `u-alone` still comes before CPR. In infant and child files, a lone rescuer without a phone also sees the same sentence once on the CPR screen after 60 seconds of CPR. It is a cue only: CPR does not stop.
- **Setup folding.** The position steps (`bb-position`, `ct-turn`, `ct-hands`, `at-position`, `ct-position`) are now the `setup` of the action that follows, with the same words and notes. A setup step lasts as long as its voice clip, or 5 seconds without voice, and then the count starts. No caution was dropped.
- **Caution placement.** The note of the old check after the thrusts ("Remove an object only if you see it. Never sweep blindly with a finger.") is the loop `caution`, shown when an action has no note of its own and voiced once per loop. The note of the old 2 breath step is the `breathCaution`, and the CPR stop rule is the `caution` of the `cpr` node. The screen shows one note at a time.
- **Which-thrust change (US and ES older).** `which-thrust` moved from after the back blows to before the first back blow. Its targets are now the two `maneuver` nodes, and `call-shout` or `call-help` leads to it.

#### United States (US)

##### US infant (`src/data/protocols/us/infant.en.json`, 0.2.1 -> 0.3.0)

Removed nodes (old wording):

- `bb-position`: "Lay the baby face down along your forearm, head lower than the body." [note: Support the baby's jaw.]
- `back-blows`: "Give 5 firm blows between the shoulder blades with your palm."
- `back-check`: "Is the object out, or is the baby breathing or crying?"
- `ct-turn`: "Turn the baby face up on your thigh, head supported and lower."
- `ct-hands`: "Put two thumbs on the lower breastbone, just below the nipple line." [note: Wrap your fingers around the chest.]
- `chest-thrusts`: "Give 5 sharp chest thrusts." [note: Do not use abdominal thrusts on a baby.]
- `chest-check`: "Is the object out, or is the baby breathing or crying?" [note: Remove an object only if you see it. Never sweep blindly with a finger.]
- `u-breaths2`: "Cover the baby's mouth and nose and give 2 one-second breaths." [note: Remove an object only if you see it.]
- `u-check`: "Is the baby breathing, moving or crying?" [note: Keep going until help arrives, they recover, or you cannot continue.]

New `maneuver`. Exits: "It came out" to `recovered`, "Not responding" to `u-lay`. Loop caution: "Remove an object only if you see it. Never sweep blindly with a finger."

- Action `back-blows` (5 repetitions): "Give 5 firm blows between the shoulder blades with your palm."
  - Setup: "Lay the baby face down along your forearm, head lower than the body." [note: Support the baby's jaw.]
- Action `chest-thrusts` (5 repetitions): "Give 5 sharp chest thrusts." [note: Do not use abdominal thrusts on a baby.]
  - Setup: "Turn the baby face up on your thigh, head supported and lower."
  - Setup: "Put two thumbs on the lower breastbone, just below the nipple line." [note: Wrap your fingers around the chest.]

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Push 30 times with two thumbs on the lower breastbone, fingers around the chest." [note: Push down about 1.5 inches (4 cm), 100 to 120 a minute. Let the chest rise.]. Breath phase: "Cover the baby's mouth and nose and give 2 one-second breaths.", breath caution "Remove an object only if you see it.". Stop rule (caution): "Keep going until help arrives, they recover, or you cannot continue.". Exits: "Breathing or crying" to `recovered`, "Help is here" to `emergency-services`. Cue after 60 s (no phone only): "If alone, do CPR for 1 minute, then go for help.". Old text: "Push 30 times with two thumbs on the lower breastbone, fingers around the chest." [note: Push down about 1.5 inches (4 cm), 100 to 120 a minute. Let the chest rise.]

Other changed nodes:

- `call-shout`: old "Shout for help and send someone to call 911." [note: Do not delay first aid.] (next `bb-position`); new "Shout for help and send someone to call 911." [note: Do not delay first aid.] (next `maneuver`)

Old entry `assess`, new entry `assess`.

##### US child (`src/data/protocols/us/child.en.json`, 0.2.1 -> 0.3.0)

Removed nodes (old wording):

- `bb-position`: "Kneel behind the child, lean them forward and support the chest."
- `back-blows`: "Give 5 firm blows between the shoulder blades with the heel of your hand."
- `back-check`: "Is the object out, or can the child cough, cry or breathe?"
- `at-position`: "Stand or kneel behind, arms round the belly, fist above the navel." [note: Keep the fist well below the breastbone.]
- `abdominal-thrusts`: "Give 5 quick thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
- `abdominal-check`: "Is the object out, or can the child cough, cry or breathe?" [note: Remove an object only if you see it. Never sweep blindly with a finger.]
- `u-breaths2`: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths." [note: Remove an object only if you see it.]
- `u-check`: "Is the child breathing, moving or crying?" [note: Keep going until help arrives, they recover, or you cannot continue.]

New `maneuver`. Exits: "It came out" to `recovered`, "Not responding" to `u-lay`. Loop caution: "Remove an object only if you see it. Never sweep blindly with a finger."

- Action `back-blows` (5 repetitions): "Give 5 firm blows between the shoulder blades with the heel of your hand."
  - Setup: "Kneel behind the child, lean them forward and support the chest."
- Action `abdominal-thrusts` (5 repetitions): "Give 5 quick thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
  - Setup: "Stand or kneel behind, arms round the belly, fist above the navel." [note: Keep the fist well below the breastbone.]

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Push 30 times, heel of one or two hands on the lower breastbone." [note: Push down about 2 inches (5 cm), 100 to 120 a minute. Let the chest rise.]. Breath phase: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths.", breath caution "Remove an object only if you see it.". Stop rule (caution): "Keep going until help arrives, they recover, or you cannot continue.". Exits: "Breathing or moving" to `recovered`, "Help is here" to `emergency-services`. Cue after 60 s (no phone only): "If alone, do CPR for 1 minute, then go for help.". Old text: "Push 30 times, heel of one or two hands on the lower breastbone." [note: Push down about 2 inches (5 cm), 100 to 120 a minute. Let the chest rise.]

Other changed nodes:

- `call-shout`: old "Shout for help and send someone to call 911." [note: Do not delay first aid.] (next `bb-position`); new "Shout for help and send someone to call 911." [note: Do not delay first aid.] (next `maneuver`)

Old entry `assess`, new entry `assess`.

##### US older (`src/data/protocols/us/older.en.json`, 0.2.1 -> 0.3.0)

Removed nodes (old wording):

- `bb-position`: "Stand behind, lean the person forward and support the chest."
- `back-blows`: "Give 5 firm blows between the shoulder blades with the heel of your hand."
- `back-check`: "Is the object out, or can the person cough, speak or breathe?"
- `at-position`: "Stand behind, arms round the belly, fist above the navel." [note: Keep the fist well below the breastbone.]
- `abdominal-thrusts`: "Give 5 quick thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
- `ct-position`: "Stand behind, arms round the chest, fist on the breastbone, between the nipples."
- `chest-thrusts`: "Cover the fist with your other hand and thrust straight back 5 times."
- `thrust-check`: "Is the object out, or can the person cough, speak or breathe?" [note: Remove an object only if you see it. Never sweep blindly with a finger.]
- `u-breaths`: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths." [note: Remove only a visible object. Unable or unwilling to give breaths? Keep pushing.]
- `u-check`: "Is the person breathing or moving?" [note: Keep going until help arrives, they recover, or you cannot continue.]

New `maneuver`. Exits: "It came out" to `recovered`, "Not responding" to `u-lay`. Loop caution: "Remove an object only if you see it. Never sweep blindly with a finger."

- Action `back-blows` (5 repetitions): "Give 5 firm blows between the shoulder blades with the heel of your hand."
  - Setup: "Stand behind, lean the person forward and support the chest."
- Action `abdominal-thrusts` (5 repetitions): "Give 5 quick thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
  - Setup: "Stand behind, arms round the belly, fist above the navel." [note: Keep the fist well below the breastbone.]

New `maneuver-chest`. Exits: "It came out" to `recovered`, "Not responding" to `u-lay`. Loop caution: "Remove an object only if you see it. Never sweep blindly with a finger."

- Action `back-blows` (5 repetitions): "Give 5 firm blows between the shoulder blades with the heel of your hand."
  - Setup: "Stand behind, lean the person forward and support the chest."
- Action `chest-thrusts` (5 repetitions): "Cover the fist with your other hand and thrust straight back 5 times."
  - Setup: "Stand behind, arms round the chest, fist on the breastbone, between the nipples."

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Push 30 times in the centre of the chest, hands stacked, arms straight." [note: Push down 2 to 2.4 inches, 100 to 120 a minute. Let the chest rise.]. Breath phase: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths.", breath caution "Remove only a visible object. Unable or unwilling to give breaths? Keep pushing.". Stop rule (caution): "Keep going until help arrives, they recover, or you cannot continue.". Exits: "Breathing or moving" to `recovered`, "Help is here" to `emergency-services`. No cue. Old text: "Push 30 times in the centre of the chest, hands stacked, arms straight." [note: Push down 2 to 2.4 inches, 100 to 120 a minute. Let the chest rise.]

Other changed nodes:

- `call-shout`: old "Shout for help and send someone to call 911." [note: Do not delay first aid.] (next `bb-position`); new "Shout for help and send someone to call 911." [note: Do not delay first aid.] (next `which-thrust`)
- `which-thrust`: old "Late pregnancy, or can you not reach around the belly?" options "No, use abdominal thrusts" to `at-position`, "Yes, use chest thrusts" to `ct-position`; new "Late pregnancy, or can you not reach around the belly?" options "No, use abdominal thrusts" to `maneuver`, "Yes, use chest thrusts" to `maneuver-chest`

Old entry `assess`, new entry `assess`.

#### United Kingdom (UK)

##### UK infant (`src/data/protocols/uk/infant.en.json`, 0.2.1 -> 0.3.0)

Removed nodes (old wording):

- `bb-position`: "Lay the baby face down along your forearm, head lower than the body." [note: Rest your arm on your thigh and support the head.]
- `back-blows`: "Give up to 5 firm blows between the shoulder blades with your palm heel." [note: Check the mouth after each blow. Never sweep blindly with a finger.]
- `back-check`: "Is the object out, or is the baby breathing or crying?"
- `ct-turn`: "Turn the baby face up on your thigh, head supported and lower."
- `ct-hands`: "Put two thumbs a finger's width below the nipple line, fingers round the chest."
- `chest-thrusts`: "Give up to 5 sharp thrusts downward." [note: Do not squeeze the baby's belly.]
- `chest-check`: "Is the object out, or is the baby breathing or crying?" [note: Remove an object only if you see it. Never sweep blindly with a finger.]
- `u-breaths2`: "Cover the baby's mouth and nose and give 2 one-second breaths." [note: Remove an object only if you see it.]
- `u-check`: "Is the baby breathing, moving or crying?" [note: Keep going until help arrives, they recover, or you cannot continue.]

New `maneuver`. Exits: "It came out" to `recovered`, "Not responding" to `u-lay`. Loop caution: "Remove an object only if you see it. Never sweep blindly with a finger."

- Action `back-blows` (5 repetitions): "Give up to 5 firm blows between the shoulder blades with your palm heel." [note: Check the mouth after each blow. Never sweep blindly with a finger.]
  - Setup: "Lay the baby face down along your forearm, head lower than the body." [note: Rest your arm on your thigh and support the head.]
- Action `chest-thrusts` (5 repetitions): "Give up to 5 sharp thrusts downward." [note: Do not squeeze the baby's belly.]
  - Setup: "Turn the baby face up on your thigh, head supported and lower."
  - Setup: "Put two thumbs a finger's width below the nipple line, fingers round the chest."

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Push 30 times with two thumbs on the lower breastbone, fingers around the chest." [note: Push down about 4 cm (a third), 100 to 120 a minute. Let the chest rise.]. Breath phase: "Cover the baby's mouth and nose and give 2 one-second breaths.", breath caution "Remove an object only if you see it.". Stop rule (caution): "Keep going until help arrives, they recover, or you cannot continue.". Exits: "Breathing or crying" to `recovered`, "Help is here" to `emergency-services`. Cue after 60 s (no phone only): "If alone, do CPR for 1 minute, then take the baby to get help.". Old text: "Push 30 times with two thumbs on the lower breastbone, fingers around the chest." [note: Push down about 4 cm (a third), 100 to 120 a minute. Let the chest rise.]

Other changed nodes:

- `call-shout`: old "Shout for help and send someone to call 999." [note: Do not delay first aid.] (next `bb-position`); new "Shout for help and send someone to call 999." [note: Do not delay first aid.] (next `maneuver`)

Old entry `assess`, new entry `assess`.

##### UK child (`src/data/protocols/uk/child.en.json`, 0.2.1 -> 0.3.0)

Removed nodes (old wording):

- `bb-position`: "Stand or kneel behind, lean the child forward, support the chest."
- `back-blows`: "Give up to 5 firm blows between the shoulder blades with your palm heel." [note: Check the mouth after each blow. Never sweep blindly. Less force for a smaller child.]
- `back-check`: "Is the object out, or can the child cough, cry or breathe?"
- `at-position`: "Stand or kneel behind, arms round the belly, fist between navel and breastbone."
- `abdominal-thrusts`: "Give up to 5 sharp thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
- `abdominal-check`: "Is the object out, or can the child cough, cry or breathe?" [note: Remove an object only if you see it. Never sweep blindly with a finger.]
- `u-breaths2`: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths." [note: Remove an object only if you see it.]
- `u-check`: "Is the child breathing, moving or crying?" [note: Keep going until help arrives, they recover, or you cannot continue.]

New `maneuver`. Exits: "It came out" to `recovered`, "Not responding" to `u-lay`. Loop caution: "Remove an object only if you see it. Never sweep blindly with a finger."

- Action `back-blows` (5 repetitions): "Give up to 5 firm blows between the shoulder blades with your palm heel." [note: Check the mouth after each blow. Never sweep blindly. Less force for a smaller child.]
  - Setup: "Stand or kneel behind, lean the child forward, support the chest."
- Action `abdominal-thrusts` (5 repetitions): "Give up to 5 sharp thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
  - Setup: "Stand or kneel behind, arms round the belly, fist between navel and breastbone."

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Push 30 times, heel of one or two hands on the lower breastbone." [note: Push down about 5 cm (a third), 100 to 120 a minute. Let the chest rise.]. Breath phase: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths.", breath caution "Remove an object only if you see it.". Stop rule (caution): "Keep going until help arrives, they recover, or you cannot continue.". Exits: "Breathing or moving" to `recovered`, "Help is here" to `emergency-services`. Cue after 60 s (no phone only): "If alone, do CPR for 1 minute, then take the child to get help.". Old text: "Push 30 times, heel of one or two hands on the lower breastbone." [note: Push down about 5 cm (a third), 100 to 120 a minute. Let the chest rise.]

Other changed nodes:

- `call-shout`: old "Shout for help and send someone to call 999." [note: Do not delay first aid.] (next `bb-position`); new "Shout for help and send someone to call 999." [note: Do not delay first aid.] (next `maneuver`)

Old entry `assess`, new entry `assess`.

##### UK older (`src/data/protocols/uk/older.en.json`, 0.3.1 -> 0.4.0)

Removed nodes (old wording):

- `bb-position`: "Stand behind, lean the person forward and support the chest."
- `back-blows`: "Give up to 5 firm blows between the shoulder blades with your palm heel." [note: Check the mouth after each blow. Never sweep blindly with a finger.]
- `back-check`: "Is the object out, or can the person cough, speak or breathe?"
- `at-position`: "Stand behind, arms round the belly, fist between navel and breastbone."
- `abdominal-thrusts`: "Give up to 5 sharp thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
- `thrust-check`: "Is the object out, or can the person cough, speak or breathe?" [note: Remove an object only if you see it. Never sweep blindly with a finger.]
- `u-breaths`: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths." [note: Remove only a visible object. Unable or unwilling to give breaths? Keep pushing.]
- `u-check`: "Is the person breathing or moving?" [note: Keep going until help arrives, they recover, or you cannot continue.]

New `maneuver`. Exits: "It came out" to `recovered`, "Not responding" to `u-lay`. Loop caution: "Remove an object only if you see it. Never sweep blindly with a finger."

- Action `back-blows` (5 repetitions): "Give up to 5 firm blows between the shoulder blades with your palm heel." [note: Check the mouth after each blow. Never sweep blindly with a finger.]
  - Setup: "Stand behind, lean the person forward and support the chest."
- Action `abdominal-thrusts` (5 repetitions): "Give up to 5 sharp thrusts in and up, other hand over the fist." [note: Do not squeeze the rib cage.]
  - Setup: "Stand behind, arms round the belly, fist between navel and breastbone."

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Push 30 times in the centre of the chest, hands stacked, arms straight." [note: Push down 5 to 6 cm, 100 to 120 a minute. Let the chest rise.]. Breath phase: "Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths.", breath caution "Remove only a visible object. Unable or unwilling to give breaths? Keep pushing.". Stop rule (caution): "Keep going until help arrives, they recover, or you cannot continue.". Exits: "Breathing or moving" to `recovered`, "Help is here" to `emergency-services`. No cue. Old text: "Push 30 times in the centre of the chest, hands stacked, arms straight." [note: Push down 5 to 6 cm, 100 to 120 a minute. Let the chest rise.]

Other changed nodes:

- `call-shout`: old "Shout for help and send someone to call 999." [note: Do not delay first aid.] (next `bb-position`); new "Shout for help and send someone to call 999." [note: Do not delay first aid.] (next `maneuver`)

Old entry `assess`, new entry `assess`.

#### Spain (ES)

##### ES infant (`src/data/protocols/es/infant.es.json`, 0.3.1 -> 0.4.0)

Removed nodes (old wording):

- `bb-position`: "Pon al bebé boca abajo sobre tu antebrazo, con la cabeza más baja." [note: Sujeta bien la cabeza del bebé.]
- `back-blows`: "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano." [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
- `back-check`: "¿Ha salido el objeto, o el bebé llora, tose o respira?"
- `ct-turn`: "Ponlo boca arriba sobre tus rodillas, con la cabeza sujeta."
- `ct-hands`: "Rodea su pecho y pon los dos pulgares en la mitad inferior del esternón."
- `chest-thrusts`: "Da hasta 5 compresiones en el pecho, más secas que las de la RCP."
- `chest-check`: "¿Ha salido el objeto, o el bebé llora, tose o respira?" [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
- `u-breaths2`: "Cubre su boca y nariz con la tuya y da 2 insuflaciones." [note: Saca el objeto solo si lo ves con claridad.]
- `u-check`: "¿El bebé respira, se mueve o llora?" [note: Sigue hasta que llegue la ayuda, se recupere o no puedas continuar.]

New `maneuver`. Exits: "Ha salido" to `recovered`, "No responde" to `u-lay`. Loop caution: "Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas."

- Action `back-blows` (5 repetitions): "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano." [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
  - Setup: "Pon al bebé boca abajo sobre tu antebrazo, con la cabeza más baja." [note: Sujeta bien la cabeza del bebé.]
- Action `chest-thrusts` (5 repetitions): "Da hasta 5 compresiones en el pecho, más secas que las de la RCP."
  - Setup: "Ponlo boca arriba sobre tus rodillas, con la cabeza sujeta."
  - Setup: "Rodea su pecho y pon los dos pulgares en la mitad inferior del esternón."

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Haz 30 compresiones con los pulgares en la mitad inferior del esternón." [note: Hunde un tercio (unos 4 cm), 100 a 120 por minuto. Deja que el pecho suba.]. Breath phase: "Cubre su boca y nariz con la tuya y da 2 insuflaciones.", breath caution "Saca el objeto solo si lo ves con claridad.". Stop rule (caution): "Sigue hasta que llegue la ayuda, se recupere o no puedas continuar.". Exits: "Respira o llora" to `recovered`, "Ha llegado la ayuda" to `emergency-services`. Cue after 60 s (no phone only): "Si estás solo, haz RCP durante 1 minuto antes de ir a buscar ayuda.". Old text: "Haz 30 compresiones con los pulgares en la mitad inferior del esternón." [note: Hunde un tercio (unos 4 cm), 100 a 120 por minuto. Deja que el pecho suba.]

Other changed nodes:

- `call-shout`: old "Pide ayuda a gritos y que alguien llame al 112." [note: No retrases la maniobra.] (next `bb-position`); new "Pide ayuda a gritos y que alguien llame al 112." [note: No retrases la maniobra.] (next `maneuver`)

Old entry `assess`, new entry `assess`.

##### ES child (`src/data/protocols/es/child.es.json`, 0.3.1 -> 0.4.0)

Removed nodes (old wording):

- `bb-position`: "Colócate detrás, inclina al niño hacia delante y sujeta su pecho."
- `back-blows`: "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano." [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
- `back-check`: "¿Ha salido el objeto, o el niño tose, habla o respira?"
- `at-position`: "Colócate detrás, rodea su abdomen y pon el puño entre ombligo y esternón."
- `abdominal-thrusts`: "Da hasta 5 tirones hacia dentro y arriba, con la otra mano encima."
- `abdominal-check`: "¿Ha salido el objeto, o el niño tose, habla o respira?" [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
- `u-breaths2`: "Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones." [note: Saca el objeto solo si lo ves con claridad.]
- `u-check`: "¿El niño respira, se mueve o tose?" [note: Sigue hasta que llegue la ayuda, se recupere o no puedas continuar.]

New `maneuver`. Exits: "Ha salido" to `recovered`, "No responde" to `u-lay`. Loop caution: "Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas."

- Action `back-blows` (5 repetitions): "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano." [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
  - Setup: "Colócate detrás, inclina al niño hacia delante y sujeta su pecho."
- Action `abdominal-thrusts` (5 repetitions): "Da hasta 5 tirones hacia dentro y arriba, con la otra mano encima."
  - Setup: "Colócate detrás, rodea su abdomen y pon el puño entre ombligo y esternón."

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Haz 30 compresiones con una o dos manos en la mitad inferior del esternón." [note: Hunde un tercio (unos 5 cm), 100 a 120 por minuto. Deja que el pecho suba.]. Breath phase: "Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones.", breath caution "Saca el objeto solo si lo ves con claridad.". Stop rule (caution): "Sigue hasta que llegue la ayuda, se recupere o no puedas continuar.". Exits: "Respira o se mueve" to `recovered`, "Ha llegado la ayuda" to `emergency-services`. Cue after 60 s (no phone only): "Si estás solo, haz RCP durante 1 minuto antes de ir a buscar ayuda.". Old text: "Haz 30 compresiones con una o dos manos en la mitad inferior del esternón." [note: Hunde un tercio (unos 5 cm), 100 a 120 por minuto. Deja que el pecho suba.]

Other changed nodes:

- `call-shout`: old "Pide ayuda a gritos y que alguien llame al 112." [note: No retrases la maniobra.] (next `bb-position`); new "Pide ayuda a gritos y que alguien llame al 112." [note: No retrases la maniobra.] (next `maneuver`)

Old entry `assess`, new entry `assess`.

##### ES older (`src/data/protocols/es/older.es.json`, 0.3.1 -> 0.4.0)

Removed nodes (old wording):

- `bb-position`: "Colócate detrás, inclina a la persona hacia delante y sujeta su pecho."
- `back-blows`: "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano." [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
- `back-check`: "¿Ha salido el objeto, o la persona tose, habla o respira?"
- `at-position`: "Colócate detrás, rodea su abdomen y pon el puño entre ombligo y esternón."
- `abdominal-thrusts`: "Da hasta 5 tirones hacia dentro y arriba, con la otra mano encima."
- `ct-position`: "Colócate detrás, rodea su pecho, puño en el tercio inferior del tórax."
- `chest-thrusts`: "Cubre el puño con tu otra mano y comprime hacia ti, hasta 5 veces."
- `thrust-check`: "¿Ha salido el objeto, o la persona tose, habla o respira?" [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
- `u-breaths`: "Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones." [note: Saca solo un objeto visible. Si no puedes o no quieres dar insuflaciones, sigue comprimiendo.]
- `u-check`: "¿La persona respira, se mueve o tose?" [note: Sigue hasta que llegue la ayuda, se recupere o no puedas continuar.]

New `maneuver`. Exits: "Ha salido" to `recovered`, "No responde" to `u-lay`. Loop caution: "Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas."

- Action `back-blows` (5 repetitions): "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano." [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
  - Setup: "Colócate detrás, inclina a la persona hacia delante y sujeta su pecho."
- Action `abdominal-thrusts` (5 repetitions): "Da hasta 5 tirones hacia dentro y arriba, con la otra mano encima."
  - Setup: "Colócate detrás, rodea su abdomen y pon el puño entre ombligo y esternón."

New `maneuver-chest`. Exits: "Ha salido" to `recovered`, "No responde" to `u-lay`. Loop caution: "Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas."

- Action `back-blows` (5 repetitions): "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano." [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]
  - Setup: "Colócate detrás, inclina a la persona hacia delante y sujeta su pecho."
- Action `chest-thrusts` (5 repetitions): "Cubre el puño con tu otra mano y comprime hacia ti, hasta 5 veces."
  - Setup: "Colócate detrás, rodea su pecho, puño en el tercio inferior del tórax."

Changed `u-cpr` (cpr, automatic). Compressions 30, breaths 2, rate 100 to 120. Text "Haz 30 compresiones en el centro del pecho, manos superpuestas, brazos rectos." [note: Hunde el pecho de 5 a 6 cm, 100 a 120 por minuto. Deja que suba.]. Breath phase: "Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones.", breath caution "Saca solo un objeto visible. Si no puedes o no quieres dar insuflaciones, sigue comprimiendo.". Stop rule (caution): "Sigue hasta que llegue la ayuda, se recupere o no puedas continuar.". Exits: "Respira o se mueve" to `recovered`, "Ha llegado la ayuda" to `emergency-services`. No cue. Old text: "Haz 30 compresiones en el centro del pecho, manos superpuestas, brazos rectos." [note: Hunde el pecho de 5 a 6 cm, 100 a 120 por minuto. Deja que suba.]

Other changed nodes:

- `call-shout`: old "Pide ayuda a gritos y que alguien llame al 112." [note: No retrases la maniobra.] (next `bb-position`); new "Pide ayuda a gritos y que alguien llame al 112." [note: No retrases la maniobra.] (next `which-thrust`)
- `which-thrust`: old "¿Embarazo avanzado, obesidad o no puedes rodear su abdomen?" options "No, compresiones abdominales" to `at-position`, "Sí, compresiones en el pecho" to `ct-position`; new "¿Embarazo avanzado, obesidad o no puedes rodear su abdomen?" options "No, compresiones abdominales" to `maneuver`, "Sí, compresiones en el pecho" to `maneuver-chest`

Old entry `assess`, new entry `assess`.

## Lone rescuer time per country (owner decision, M26)

Owner answer of 2026-12-31: the US files use the US sources, the UK and ES files keep the ERC value. The cue time was already data (`cue.afterSeconds` of the `cpr` node), not code. Only the two US files changed.

| Country | Band   | contentVersion | Cue after | `u-alone` and cue text                                            | Source refs of `u-alone` and the cue                                                                                 |
| ------- | ------ | -------------- | --------- | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| US      | infant | 0.3.0 -> 0.3.1 | 60 -> 120 | "If alone, do CPR for 1 minute, then go for help." -> "2 minutes" | MedlinePlus CPR infant (US-09), Sacramento CPR infants (US-04, new source entry), MedlinePlus choking infant (US-07) |
| US      | child  | 0.3.0 -> 0.3.1 | 60 -> 120 | same change                                                       | MedlinePlus CPR child (US-10), Sacramento CPR children 1 to 8 (US-03, new source entry)                              |
| UK, ES  | all    | unchanged      | 60        | unchanged                                                         | unchanged (ERC, RCUK, SJA, NHS, BRC, CERCP)                                                                          |
| all     | older  | unchanged      | no cue    | unchanged                                                         | no adult source                                                                                                      |

US passages used (2 minutes, "5 cycles of 30:2" at about 21 seconds a cycle is about 105 to 125 seconds):

- Sacramento County, CPR infants (US-04): "If you are alone with the child, give two minutes of CPR before calling 911." and "After five cycles or about two minutes, call 911, and continue giving breaths and compressions as needed."
- Sacramento County, CPR children 1 to 8 (US-03): "If you are alone with the child give two minutes of CPR before calling 911."
- MedlinePlus, choking infant (US-07): "If you are alone, leave the infant to call 911 or the local emergency number, or carry the infant with you, only after you have performed 2 minutes of CPR."
- MedlinePlus, CPR infant (US-09) and child (US-10): "After doing CPR for about 2 minutes, if no help has arrived, call 911 or the local emergency number."
- American Red Cross, child and baby first aid (US-15): "You have performed approximately 2 minutes of CPR (5 sets of 30:2), you are alone and caring for baby, and you need to call 9-1-1".

Because the cue shows at the first phase change after the time, the US cue appears after the sixth set of compressions (about 2 minutes plus up to one cycle). The voice clip of the new US text is one new clip (shared by `u-alone` and the cue of both US files). Clinician: confirm 2 minutes for the US and 1 minute for the UK and ES, and whether a visible cue is the right action (M26).

## Other owner decisions on the loop screens

- **CPR no longer waits long for its opening voice clip** (M36): compressions start after at most 3 seconds (`CPR_START_MAX_MS`), with soft ticks while a late clip still plays. No text changed.
- **Back asks before leaving a loop or CPR screen** (M37): new UI text only, "Leave this step?", "Stay", "Leave" and in Spanish "¿Salir de este paso?", "Quedarme", "Salir". Not spoken. No protocol text changed.
- **Pace constants kept** (M38): `COUNT_INTERVAL_MS`, `SETUP_HOLD_MS`, `BREATH_PHASE_MS` unchanged, still unsourced.
- **Blind sweep advice shown once per loop**: the loop `caution` ("Remove an object only if you see it. Never sweep blindly with a finger.", Spanish "Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.") is now shown and voiced once per loop, on the first action screen, not on every action of every cycle. An action with a note of its own shows the note and then the caution (UK: every action has a note). The same sentence was removed from the back blows note and spoken text: ES infant, child and older (the note is gone, also on `maneuver-chest` in ES older) and UK infant, child and older (the note keeps "Check the mouth after each blow.", and UK child "Less force for a smaller child."). The caution is voiced after the back blows clip, so every country still hears the sentence once per loop, and the `u-look` note still says it before the breaths. The `caution` text is unchanged. contentVersion not changed.

## Size of the change

| Country | Band   | contentVersion | Nodes    | Words in text and note | Longest text (words) |
| ------- | ------ | -------------- | -------- | ---------------------- | -------------------- |
| US      | infant | 0.1.2 -> 0.2.1 | 18 -> 23 | 447 -> 353             | 48 -> 14             |
| US      | child  | 0.1.2 -> 0.2.1 | 18 -> 22 | 451 -> 353             | 54 -> 14             |
| US      | older  | 0.1.2 -> 0.2.1 | 18 -> 21 | 401 -> 316             | 53 -> 14             |
| UK      | infant | 0.1.2 -> 0.2.1 | 18 -> 23 | 495 -> 384             | 47 -> 14             |
| UK      | child  | 0.1.2 -> 0.2.1 | 18 -> 22 | 493 -> 366             | 52 -> 14             |
| UK      | older  | 0.2.1 -> 0.3.1 | 19 -> 22 | 483 -> 374             | 45 -> 14             |
| ES      | infant | 0.2.1 -> 0.3.1 | 18 -> 23 | 478 -> 377             | 50 -> 14             |
| ES      | child  | 0.2.1 -> 0.3.1 | 18 -> 22 | 460 -> 359             | 48 -> 14             |
| ES      | older  | 0.2.1 -> 0.3.1 | 21 -> 25 | 525 -> 410             | 48 -> 14             |

## Per file

### United States (US)

#### US infant (`src/data/protocols/us/infant.en.json`, 0.1.2 -> 0.2.1)

Removed or merged nodes:

- `look-mouth` ("Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Shout for help. If no one has called yet, call 911 now on speaker. Send someone to get an AED. If you are alone with no phone, start CPR and go for help after 1 minute."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Shout for help and send someone to call 911. [note: Do not delay first aid.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Lay the baby face down along your forearm, head lower than the body. [note: Support the baby's jaw.]". Split from `back-blows`: position first.
- `ct-turn`: "Turn the baby face up on your thigh, head supported and lower.". Split from `chest-thrusts`: turn the baby first.
- `ct-hands`: "Put two thumbs just below the nipple line, fingers around the chest.". Split from `chest-thrusts`: hand position.
- `u-alone` (`when: cannot-call`): "If alone, do CPR for 1 minute, then go for help.". Split from `u-call`: the sourced lone rescuer rule, now only for `when: cannot-call`.
- `u-airway`: "Tilt the baby's head to a neutral position. [note: If you cannot or will not give breaths, keep pushing without stopping.]". Split from `u-breaths`: open the airway first.

Changed wording (same node id):

| Node                     | Old                                                                                                                                                                                                                                                                                              | New                                                                                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`            | Let the baby cough. Do not give back blows or put fingers in the mouth. Stay close and watch.                                                                                                                                                                                                    | Let the baby cough and stay close. [note: Do not give back blows or put fingers in the mouth.]                                                                       |
| `call-help` (`can-call`) | Shout for help. Have someone call 911. If you are alone, call 911 on speaker. Do not delay first aid.                                                                                                                                                                                            | Call 911 and put it on speaker. [note: Do not delay first aid.]                                                                                                      |
| `back-blows`             | Lay the baby face down along your forearm, head lower than the body. Support the jaw. Give 5 firm blows between the shoulder blades with the palm of your hand.                                                                                                                                  | Give 5 firm blows between the shoulder blades with your palm.                                                                                                        |
| `back-check`             | Is the object out, or is the baby crying, coughing or breathing?                                                                                                                                                                                                                                 | Is the object out, or is the baby breathing or crying?                                                                                                               |
| `back-check` options     | Yes, breathing or crying / No, still choking / Baby is limp or not responding                                                                                                                                                                                                                    | Yes, breathing or crying / No, still choking / Limp, not responding                                                                                                  |
| `chest-thrusts`          | Turn the baby face up on your thigh, head supported and lower than the body. Put two thumbs side by side on the lower half of the breastbone, just below the nipple line. Wrap your fingers around the chest. Give 5 sharp chest thrusts. [note: Do not use abdominal thrusts on a baby.]        | Give 5 sharp chest thrusts. [note: Do not use abdominal thrusts on a baby.]                                                                                          |
| `chest-check`            | Is the object out, or is the baby crying, coughing or breathing?                                                                                                                                                                                                                                 | Is the object out, or is the baby breathing or crying? [note: Remove an object only if you see it. Never sweep blindly with a finger.]                               |
| `chest-check` options    | Yes, breathing or crying / No, still choking / Baby is limp or not responding                                                                                                                                                                                                                    | Yes, breathing or crying / No, still choking / Limp, not responding                                                                                                  |
| `u-lay`                  | Lay the baby on the back on a firm, flat surface.                                                                                                                                                                                                                                                | Lay the baby on the back on a firm, flat surface. [note: If someone else is there, send them for an AED.]                                                            |
| `u-look`                 | Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger.                                                                                                                                                                                                    | Look in the mouth and remove an object only if you see it. [note: Never sweep blindly with a finger.]                                                                |
| `u-breaths`              | Tilt the head to a neutral position. Cover the baby's mouth and nose with your mouth. Give 5 breaths, about 1 second each. Each breath should make the chest rise. If it does not, tilt the head again and retry. [note: If you cannot or will not give breaths, keep pushing without stopping.] | Cover the baby's mouth and nose and give 5 one-second breaths. [note: If the chest does not rise, reposition the head and try again.]                                |
| `u-cpr`                  | Push 30 times. Put two thumbs side by side on the lower half of the breastbone, just below the nipple line, with your fingers around the chest. Push down about 1.5 inches (4 cm), 100 to 120 times a minute. Let the chest come back up each time.                                              | Push 30 times with two thumbs on the lower breastbone, fingers around the chest. [note: Push down about 1.5 inches (4 cm), 100 to 120 a minute. Let the chest rise.] |
| `u-breaths2`             | Look in the mouth. Take out an object only if you can see it. Cover the baby's mouth and nose with your mouth and give 2 breaths, about 1 second each. [note: If you cannot or will not give breaths, keep pushing without stopping.]                                                            | Cover the baby's mouth and nose and give 2 one-second breaths. [note: Remove an object only if you see it.]                                                          |
| `u-check`                | Is the baby breathing, moving or crying? [note: Keep going until help arrives, the person recovers, or you cannot continue.]                                                                                                                                                                     | Is the baby breathing, moving or crying?                                                                                                                             |
| `u-check` options        | No, keep going / Yes / Help has arrived                                                                                                                                                                                                                                                          | No, keep going / Yes, breathing / Help is here                                                                                                                       |
| `emergency-services`     | Emergency help takes over. Follow their instructions.                                                                                                                                                                                                                                            | Let the emergency team take over and follow their instructions.                                                                                                      |

#### US child (`src/data/protocols/us/child.en.json`, 0.1.2 -> 0.2.1)

Removed or merged nodes:

- `look-mouth` ("Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Shout for help. If no one has called yet, call 911 now on speaker. Send someone to get an AED. If you are alone with no phone, start CPR and go for help after 1 minute."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Shout for help and send someone to call 911. [note: Do not delay first aid.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Kneel behind the child, lean them forward and support the chest.". Split from `back-blows`: position first.
- `at-position`: "Stand or kneel behind, arms round the belly, fist above the navel. [note: Keep the fist well below the breastbone.]". Split from `abdominal-thrusts`: body and fist position first.
- `u-alone` (`when: cannot-call`): "If alone, do CPR for 1 minute, then go for help.". Split from `u-call`: the sourced lone rescuer rule, now only for `when: cannot-call`.
- `u-airway`: "Tilt the head back a little past neutral. [note: If you cannot or will not give breaths, keep pushing without stopping.]". Split from `u-breaths`: open the airway first.

Changed wording (same node id):

| Node                      | Old                                                                                                                                                                                                                                                                                                              | New                                                                                                                                                |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`             | Let the child cough. Do not hit the back or put fingers in the mouth. Stay close and watch.                                                                                                                                                                                                                      | Let the child cough and stay close. [note: Do not hit the back or put fingers in the mouth.]                                                       |
| `call-help` (`can-call`)  | Shout for help. Have someone call 911. If you are alone, call 911 on speaker. Do not delay first aid.                                                                                                                                                                                                            | Call 911 and put it on speaker. [note: Do not delay first aid.]                                                                                    |
| `back-blows`              | Kneel or stand behind the child. Lean the child forward and support the chest with one arm. Give 5 firm blows between the shoulder blades with the heel of your other hand.                                                                                                                                      | Give 5 firm blows between the shoulder blades with the heel of your hand.                                                                          |
| `abdominal-thrusts`       | Stand or kneel behind the child and put your arms around the belly. Make a fist and put it just above the navel, well below the breastbone. Cover it with your other hand. Give 5 quick thrusts inward and upward. [note: Do not squeeze the rib cage.]                                                          | Give 5 quick thrusts in and up, other hand over the fist. [note: Do not squeeze the rib cage.]                                                     |
| `abdominal-check`         | Is the object out, or can the child cough, cry or breathe?                                                                                                                                                                                                                                                       | Is the object out, or can the child cough, cry or breathe? [note: Remove an object only if you see it. Never sweep blindly with a finger.]         |
| `abdominal-check` options | Yes, breathing or talking / No, still choking / Child is limp or not responding                                                                                                                                                                                                                                  | Yes, breathing or talking / No, still choking / Limp, not responding                                                                               |
| `u-lay`                   | Lay the child on the back on a firm, flat surface.                                                                                                                                                                                                                                                               | Lay the child on the back on a firm, flat surface. [note: If someone else is there, send them for an AED.]                                         |
| `u-look`                  | Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger.                                                                                                                                                                                                                    | Look in the mouth and remove an object only if you see it. [note: Never sweep blindly with a finger.]                                              |
| `u-breaths`               | Tilt the head back a little past neutral. Pinch the nose and cover the child's mouth with your mouth. Give 5 breaths, about 1 second each. Each breath should make the chest rise. If it does not, tilt the head again and retry. [note: If you cannot or will not give breaths, keep pushing without stopping.] | Pinch the nose, cover the mouth and give 5 one-second breaths. [note: If the chest does not rise, reposition the head and try again.]              |
| `u-cpr`                   | Push 30 times. Put the heel of one hand on the lower half of the breastbone, in the center of the chest. Use your other hand on top if the child is big. Push down about 2 inches (5 cm), 100 to 120 times a minute. Let the chest come back up each time.                                                       | Push 30 times, heel of one or two hands on the lower breastbone. [note: Push down about 2 inches (5 cm), 100 to 120 a minute. Let the chest rise.] |
| `u-breaths2`              | Look in the mouth. Take out an object only if you can see it. Pinch the nose, cover the mouth with yours and give 2 breaths, about 1 second each. [note: If you cannot or will not give breaths, keep pushing without stopping.]                                                                                 | Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths. [note: Remove an object only if you see it.]                              |
| `u-check`                 | Is the child breathing, moving or crying? [note: Keep going until help arrives, the person recovers, or you cannot continue.]                                                                                                                                                                                    | Is the child breathing, moving or crying?                                                                                                          |
| `u-check` options         | No, keep going / Yes / Help has arrived                                                                                                                                                                                                                                                                          | No, keep going / Yes, breathing / Help is here                                                                                                     |
| `emergency-services`      | Emergency help takes over. Follow their instructions.                                                                                                                                                                                                                                                            | Let the emergency team take over and follow their instructions.                                                                                    |

#### US older (`src/data/protocols/us/older.en.json`, 0.1.2 -> 0.2.1)

Removed or merged nodes:

- `look-mouth` ("Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Shout for help. If no one has called yet, call 911 now on speaker. Send someone to get an AED."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Shout for help and send someone to call 911. [note: Do not delay first aid.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Stand behind, lean the person forward and support the chest.". Split from `back-blows`: position first.
- `at-position`: "Stand behind, arms round the belly, fist above the navel. [note: Keep the fist well below the breastbone.]". Split from `abdominal-thrusts`: body and fist position first.
- `ct-position`: "Stand behind, arms round the chest, fist on the breastbone, between the nipples.". Split from `chest-thrusts`: body and fist position first.

Changed wording (same node id):

| Node                     | Old                                                                                                                                                                                                                                                     | New                                                                                                                                                               |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`            | Tell them to keep coughing. Do not hit the back or put fingers in the mouth. Stay close and watch.                                                                                                                                                      | Tell them to keep coughing and stay close. [note: Do not hit the back or put fingers in the mouth.]                                                               |
| `call-help` (`can-call`) | Shout for help. Have someone call 911. If you are alone, call 911 on speaker. Do not delay first aid.                                                                                                                                                   | Call 911 and put it on speaker. [note: Do not delay first aid.]                                                                                                   |
| `back-blows`             | Stand behind the person and lean them forward. Support the chest with one arm. Give 5 firm blows between the shoulder blades with the heel of your other hand.                                                                                          | Give 5 firm blows between the shoulder blades with the heel of your hand.                                                                                         |
| `which-thrust`           | Are they in late pregnancy, or can you not reach around their belly?                                                                                                                                                                                    | Late pregnancy, or can you not reach around the belly?                                                                                                            |
| `abdominal-thrusts`      | Stand behind them and put your arms around the belly. Make a fist and put it just above the navel, well below the breastbone. Cover it with your other hand. Give 5 quick thrusts inward and upward. [note: Do not squeeze the rib cage.]               | Give 5 quick thrusts in and up, other hand over the fist. [note: Do not squeeze the rib cage.]                                                                    |
| `chest-thrusts`          | Put your arms around the chest. Make a fist and put it on the middle of the breastbone, between the nipples. Cover it with your other hand. Give 5 firm thrusts straight back.                                                                          | Cover the fist with your other hand and thrust straight back 5 times.                                                                                             |
| `thrust-check`           | Is the object out, or can the person cough, speak or breathe?                                                                                                                                                                                           | Is the object out, or can the person cough, speak or breathe? [note: Remove an object only if you see it. Never sweep blindly with a finger.]                     |
| `thrust-check` options   | Yes, breathing or talking / No, still choking / Person is limp or not responding                                                                                                                                                                        | Yes, breathing or talking / No, still choking / Limp, not responding                                                                                              |
| `u-lay`                  | Lay the person on the back on a firm, flat surface.                                                                                                                                                                                                     | Lay the person on the back on a firm, flat surface. [note: If someone else is there, send them for an AED.]                                                       |
| `u-cpr`                  | Push 30 times. Put the heel of one hand in the center of the chest and your other hand on top, with arms straight. Push down at least 2 inches (5 cm), no more than 2.4 inches (6 cm), 100 to 120 times a minute. Let the chest come back up each time. | Push 30 times in the centre of the chest, hands stacked, arms straight. [note: Push down 2 to 2.4 inches, 100 to 120 a minute. Let the chest rise.]               |
| `u-breaths`              | Look in the mouth. Take out an object only if you can see it. Tilt the head back, lift the chin, pinch the nose and give 2 breaths, about 1 second each. [note: If you cannot or will not give breaths, keep pushing without stopping.]                 | Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths. [note: Remove only a visible object. Unable or unwilling to give breaths? Keep pushing.] |
| `u-check`                | Is the person breathing or moving? [note: Keep going until help arrives, the person recovers, or you cannot continue.]                                                                                                                                  | Is the person breathing or moving?                                                                                                                                |
| `u-check` options        | No, keep going / Yes / Help has arrived                                                                                                                                                                                                                 | No, keep going / Yes, breathing / Help is here                                                                                                                    |
| `emergency-services`     | Emergency help takes over. Follow their instructions.                                                                                                                                                                                                   | Let the emergency team take over and follow their instructions.                                                                                                   |

### United Kingdom (UK)

#### UK infant (`src/data/protocols/uk/infant.en.json`, 0.1.2 -> 0.2.1)

Removed or merged nodes:

- `look-mouth` ("Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Shout for help. If no one has called yet, call 999 now on speaker. Send someone to get an AED. If you are alone with no phone, do CPR for 1 minute, then take the baby with you to get help."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Shout for help and send someone to call 999. [note: Do not delay first aid.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Lay the baby face down along your forearm, head lower than the body. [note: Rest your arm on your thigh and support the head.]". Split from `back-blows`: position first.
- `ct-turn`: "Turn the baby face up on your thigh, head supported and lower.". Split from `chest-thrusts`: turn the baby first.
- `ct-hands`: "Put two thumbs a finger's width below the nipple line, fingers round the chest.". Split from `chest-thrusts`: hand position.
- `u-alone` (`when: cannot-call`): "If alone, do CPR for 1 minute, then take the baby to get help.". Split from `u-call`: the sourced lone rescuer rule, now only for `when: cannot-call`.
- `u-airway`: "Keep the baby's head neutral and lift the chin. [note: If you cannot or will not give breaths, keep pushing without stopping.]". Split from `u-breaths`: open the airway first.

Changed wording (same node id):

| Node                     | Old                                                                                                                                                                                                                                                                                                                                     | New                                                                                                                                                               |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`            | Let the baby cough. Do not give back blows or put fingers in the mouth. Stay close and watch.                                                                                                                                                                                                                                           | Let the baby cough and stay close. [note: Do not give back blows or put fingers in the mouth.]                                                                    |
| `call-help` (`can-call`) | Shout for help. Have someone call 999. If you are alone, take the baby with you and call 999 on speaker. Do not delay first aid. [note: The number 112 also reaches the emergency services.]                                                                                                                                            | Call 999, put it on speaker and keep the baby with you. [note: Do not delay first aid. 112 also reaches emergency services.]                                      |
| `back-blows`             | Lay the baby face down along your forearm, resting on your thigh. Keep the head lower than the body and support the head. Give up to 5 firm blows between the shoulder blades with the heel of your hand. [note: Look in the mouth after each blow. Take out an object only if you can see it. Never sweep blindly with a finger.]      | Give up to 5 firm blows between the shoulder blades with your palm heel. [note: Check the mouth after each blow. Never sweep blindly with a finger.]              |
| `back-check`             | Is the object out, or is the baby crying, coughing or breathing?                                                                                                                                                                                                                                                                        | Is the object out, or is the baby breathing or crying?                                                                                                            |
| `back-check` options     | Yes, breathing or crying / No, still choking / Baby is limp or not responding                                                                                                                                                                                                                                                           | Yes, breathing or crying / No, still choking / Limp, not responding                                                                                               |
| `chest-thrusts`          | Turn the baby face up along your thigh, head supported and lower than the body. Put two thumbs side by side on the breastbone, one finger's width below the nipple line. Wrap your fingers around the chest. Give up to 5 sharp thrusts downward. [note: Do not squeeze the baby's belly.]                                              | Give up to 5 sharp thrusts downward. [note: Do not squeeze the baby's belly.]                                                                                     |
| `chest-check`            | Is the object out, or is the baby crying, coughing or breathing?                                                                                                                                                                                                                                                                        | Is the object out, or is the baby breathing or crying? [note: Remove an object only if you see it. Never sweep blindly with a finger.]                            |
| `chest-check` options    | Yes, breathing or crying / No, still choking / Baby is limp or not responding                                                                                                                                                                                                                                                           | Yes, breathing or crying / No, still choking / Limp, not responding                                                                                               |
| `u-lay`                  | Lay the baby on the back on a firm, flat surface.                                                                                                                                                                                                                                                                                       | Lay the baby on the back on a firm, flat surface. [note: If someone else is there, send them for an AED.]                                                         |
| `u-look`                 | Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger.                                                                                                                                                                                                                                           | Look in the mouth and remove an object only if you see it. [note: Never sweep blindly with a finger.]                                                             |
| `u-breaths`              | Keep the head in a neutral position and lift the chin. Cover the baby's mouth and nose with your mouth. Give 5 breaths, about 1 second each. Each breath should make the chest rise. If it does not, check the mouth, reposition the head and try again. [note: If you cannot or will not give breaths, keep pushing without stopping.] | Cover the baby's mouth and nose and give 5 one-second breaths. [note: If the chest does not rise, reposition the head and try again.]                             |
| `u-cpr`                  | Push 30 times. Put two thumbs side by side on the lower half of the breastbone, with your fingers around the chest. Push down about 4 cm, a third of the chest, 100 to 120 times a minute. Let the chest come back up each time.                                                                                                        | Push 30 times with two thumbs on the lower breastbone, fingers around the chest. [note: Push down about 4 cm (a third), 100 to 120 a minute. Let the chest rise.] |
| `u-breaths2`             | Look in the mouth. Take out an object only if you can see it. Cover the baby's mouth and nose with your mouth and give 2 breaths, about 1 second each. [note: If you cannot or will not give breaths, keep pushing without stopping.]                                                                                                   | Cover the baby's mouth and nose and give 2 one-second breaths. [note: Remove an object only if you see it.]                                                       |
| `u-check`                | Is the baby breathing, moving or crying? [note: Keep going until help arrives, the person recovers, or you cannot continue.]                                                                                                                                                                                                            | Is the baby breathing, moving or crying?                                                                                                                          |
| `u-check` options        | No, keep going / Yes / Help has arrived                                                                                                                                                                                                                                                                                                 | No, keep going / Yes, breathing / Help is here                                                                                                                    |
| `emergency-services`     | Emergency help takes over. Follow their instructions.                                                                                                                                                                                                                                                                                   | Let the emergency team take over and follow their instructions.                                                                                                   |

#### UK child (`src/data/protocols/uk/child.en.json`, 0.1.2 -> 0.2.1)

Removed or merged nodes:

- `look-mouth` ("Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Shout for help. If no one has called yet, call 999 now on speaker. Send someone to get an AED. If you are alone with no phone, do CPR for 1 minute, then take the child with you to get help."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Shout for help and send someone to call 999. [note: Do not delay first aid.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Stand or kneel behind, lean the child forward, support the chest.". Split from `back-blows`: position first.
- `at-position`: "Stand or kneel behind, arms round the belly, fist between navel and breastbone.". Split from `abdominal-thrusts`: body and fist position first.
- `u-alone` (`when: cannot-call`): "If alone, do CPR for 1 minute, then take the child to get help.". Split from `u-call`: the sourced lone rescuer rule, now only for `when: cannot-call`.
- `u-airway`: "Tilt the head back and lift the chin. [note: If you cannot or will not give breaths, keep pushing without stopping.]". Split from `u-breaths`: open the airway first.

Changed wording (same node id):

| Node                      | Old                                                                                                                                                                                                                                                                                                                                            | New                                                                                                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`             | Let the child cough. Do not hit the back or put fingers in the mouth. Stay close and watch.                                                                                                                                                                                                                                                    | Let the child cough and stay close. [note: Do not hit the back or put fingers in the mouth.]                                                                           |
| `call-help` (`can-call`)  | Shout for help. Have someone call 999. If you are alone, call 999 on speaker. Do not delay first aid. [note: The number 112 also reaches the emergency services.]                                                                                                                                                                              | Call 999 and put it on speaker. [note: Do not delay first aid. 112 also reaches emergency services.]                                                                   |
| `back-blows`              | Stand or kneel behind the child. Lean the child forward and support the chest with one arm. Give up to 5 firm blows between the shoulder blades with the heel of your other hand. Use less force for a smaller child. [note: Look in the mouth after each blow. Take out an object only if you can see it. Never sweep blindly with a finger.] | Give up to 5 firm blows between the shoulder blades with your palm heel. [note: Check the mouth after each blow. Never sweep blindly. Less force for a smaller child.] |
| `abdominal-thrusts`       | Stand or kneel behind the child and put your arms around the belly. Make a fist and put it between the belly button and the breastbone. Cover it with your other hand. Give up to 5 sharp thrusts inward and upward. [note: Do not squeeze the rib cage.]                                                                                      | Give up to 5 sharp thrusts in and up, other hand over the fist. [note: Do not squeeze the rib cage.]                                                                   |
| `abdominal-check`         | Is the object out, or can the child cough, cry or breathe?                                                                                                                                                                                                                                                                                     | Is the object out, or can the child cough, cry or breathe? [note: Remove an object only if you see it. Never sweep blindly with a finger.]                             |
| `abdominal-check` options | Yes, breathing or talking / No, still choking / Child is limp or not responding                                                                                                                                                                                                                                                                | Yes, breathing or talking / No, still choking / Limp, not responding                                                                                                   |
| `u-lay`                   | Lay the child on the back on a firm, flat surface.                                                                                                                                                                                                                                                                                             | Lay the child on the back on a firm, flat surface. [note: If someone else is there, send them for an AED.]                                                             |
| `u-look`                  | Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger.                                                                                                                                                                                                                                                  | Look in the mouth and remove an object only if you see it. [note: Never sweep blindly with a finger.]                                                                  |
| `u-breaths`               | Tilt the head back and lift the chin. Pinch the nose and cover the child's mouth with your mouth. Give 5 breaths, about 1 second each. Each breath should make the chest rise. If it does not, check the mouth, tilt the head again and try again. [note: If you cannot or will not give breaths, keep pushing without stopping.]              | Pinch the nose, cover the mouth and give 5 one-second breaths. [note: If the chest does not rise, reposition the head and try again.]                                  |
| `u-cpr`                   | Push 30 times. Put the heel of one hand on the lower half of the breastbone. Use both hands if the child is big or you are small. Push down about 5 cm, a third of the chest, 100 to 120 times a minute. Let the chest come back up each time.                                                                                                 | Push 30 times, heel of one or two hands on the lower breastbone. [note: Push down about 5 cm (a third), 100 to 120 a minute. Let the chest rise.]                      |
| `u-breaths2`              | Look in the mouth. Take out an object only if you can see it. Pinch the nose, cover the mouth with yours and give 2 breaths, about 1 second each. [note: If you cannot or will not give breaths, keep pushing without stopping.]                                                                                                               | Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths. [note: Remove an object only if you see it.]                                                  |
| `u-check`                 | Is the child breathing, moving or crying? [note: Keep going until help arrives, the person recovers, or you cannot continue.]                                                                                                                                                                                                                  | Is the child breathing, moving or crying?                                                                                                                              |
| `u-check` options         | No, keep going / Yes / Help has arrived                                                                                                                                                                                                                                                                                                        | No, keep going / Yes, breathing / Help is here                                                                                                                         |
| `emergency-services`      | Emergency help takes over. Follow their instructions.                                                                                                                                                                                                                                                                                          | Let the emergency team take over and follow their instructions.                                                                                                        |

#### UK older (`src/data/protocols/uk/older.en.json`, 0.2.1 -> 0.3.1)

Removed or merged nodes:

- `look-mouth` ("Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Shout for help. If no one has called yet, call 999 now on speaker. If someone else can, send them for an AED. Do not leave the person to fetch one yourself."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Shout for help and send someone to call 999. [note: Do not delay first aid.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Stand behind, lean the person forward and support the chest.". Split from `back-blows`: position first.
- `at-position`: "Stand behind, arms round the belly, fist between navel and breastbone.". Split from `abdominal-thrusts`: body and fist position first.
- `u-airway5`: "Tilt the head back and lift the chin. [note: If you cannot or will not give breaths, keep pushing without stopping.]". Split from `u-breaths5`: open the airway first.

Changed wording (same node id):

| Node                     | Old                                                                                                                                                                                                                                                                                                                  | New                                                                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`            | Tell them to keep coughing. Do not hit the back or put fingers in the mouth. Stay close and watch.                                                                                                                                                                                                                   | Tell them to keep coughing and stay close. [note: Do not hit the back or put fingers in the mouth.]                                                               |
| `call-help` (`can-call`) | Shout for help. Have someone call 999. If you are alone, call 999 on speaker. Do not delay first aid. [note: The number 112 also reaches the emergency services.]                                                                                                                                                    | Call 999 and put it on speaker. [note: Do not delay first aid. 112 also reaches emergency services.]                                                              |
| `back-blows`             | Stand behind the person and lean them forward. Support the chest with one arm. Give up to 5 firm blows between the shoulder blades with the heel of your other hand. [note: Look in the mouth after each blow. Take out an object only if you can see it. Never sweep blindly with a finger.]                        | Give up to 5 firm blows between the shoulder blades with your palm heel. [note: Check the mouth after each blow. Never sweep blindly with a finger.]              |
| `abdominal-thrusts`      | Stand behind them and put your arms around the belly. Make a fist and put it between the belly button and the breastbone. Cover it with your other hand. Give up to 5 sharp thrusts inward and upward. [note: Do not squeeze the rib cage.]                                                                          | Give up to 5 sharp thrusts in and up, other hand over the fist. [note: Do not squeeze the rib cage.]                                                              |
| `thrust-check`           | Is the object out, or can the person cough, speak or breathe?                                                                                                                                                                                                                                                        | Is the object out, or can the person cough, speak or breathe? [note: Remove an object only if you see it. Never sweep blindly with a finger.]                     |
| `thrust-check` options   | Yes, breathing or talking / No, still choking / Person is limp or not responding                                                                                                                                                                                                                                     | Yes, breathing or talking / No, still choking / Limp, not responding                                                                                              |
| `u-lay`                  | Lower the person gently to the ground, on their back.                                                                                                                                                                                                                                                                | Lower the person gently to the ground, on their back. [note: If someone else can, send them for an AED. Do not fetch it yourself.]                                |
| `u-look`                 | Look in the mouth. If you can see the object, take it out. Never sweep blindly with a finger.                                                                                                                                                                                                                        | Look in the mouth and remove an object only if you see it. [note: Never sweep blindly with a finger.]                                                             |
| `u-breaths5`             | Tilt the head back and lift the chin. Pinch the nose, cover the mouth with yours and give 5 breaths, about 1 second each. Each breath should make the chest rise. If it does not, check the mouth, tilt the head again and try again. [note: If you cannot or will not give breaths, keep pushing without stopping.] | Pinch the nose, cover the mouth and give 5 one-second breaths. [note: If the chest does not rise, reposition the head and try again.]                             |
| `u-cpr`                  | Push 30 times. Put the heel of one hand in the centre of the chest and your other hand on top, with arms straight. Push down 5 to 6 cm, 100 to 120 times a minute. Let the chest come back up each time.                                                                                                             | Push 30 times in the centre of the chest, hands stacked, arms straight. [note: Push down 5 to 6 cm, 100 to 120 a minute. Let the chest rise.]                     |
| `u-breaths`              | Look in the mouth. Take out an object only if you can see it. Tilt the head back, lift the chin, pinch the nose and give 2 breaths, about 1 second each. [note: If you cannot or will not give breaths, keep pushing without stopping.]                                                                              | Tilt the head, lift the chin, pinch the nose, give 2 one-second breaths. [note: Remove only a visible object. Unable or unwilling to give breaths? Keep pushing.] |
| `u-check`                | Is the person breathing or moving? [note: Keep going until help arrives, the person recovers, or you cannot continue.]                                                                                                                                                                                               | Is the person breathing or moving?                                                                                                                                |
| `u-check` options        | No, keep going / Yes / Help has arrived                                                                                                                                                                                                                                                                              | No, keep going / Yes, breathing / Help is here                                                                                                                    |
| `emergency-services`     | Emergency help takes over. Follow their instructions.                                                                                                                                                                                                                                                                | Let the emergency team take over and follow their instructions.                                                                                                   |

### Spain (ES)

#### ES infant (`src/data/protocols/es/infant.es.json`, 0.2.1 -> 0.3.1)

Removed or merged nodes:

- `look-mouth` ("Mira en la boca. Si ves el objeto con claridad, sácalo. No metas los dedos a ciegas."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Pide ayuda en voz alta. Si nadie ha llamado todavía, llama ya al 112 con el manos libres. Si hay alguien más, envíalo a buscar un DEA (desfibrilador). Si estás solo y sin teléfono, haz RCP durante 1 minuto antes de ir a buscar ayuda."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Pide ayuda a gritos y que alguien llame al 112. [note: No retrases la maniobra.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Pon al bebé boca abajo sobre tu antebrazo, con la cabeza más baja. [note: Sujeta bien la cabeza del bebé.]". Split from `back-blows`: position first.
- `ct-turn`: "Ponlo boca arriba sobre tus rodillas, con la cabeza sujeta.". Split from `chest-thrusts`: turn the baby first.
- `ct-hands`: "Rodea su pecho con las manos y pon los dos pulgares sobre el esternón.". Split from `chest-thrusts`: hand position.
- `u-alone` (`when: cannot-call`): "Si estás solo, haz RCP durante 1 minuto antes de ir a buscar ayuda.". Split from `u-call`: the sourced lone rescuer rule, now only for `when: cannot-call`.
- `u-airway`: "Mantén la cabeza neutra y levanta la barbilla. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.]". Split from `u-breaths`: open the airway first.

Changed wording (same node id):

| Node                     | Old                                                                                                                                                                                                                                                                                                                                                        | New                                                                                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`            | Deja que siga tosiendo. No le des golpes en la espalda ni le metas los dedos en la boca. Quédate a su lado y vigílalo.                                                                                                                                                                                                                                     | Deja que siga tosiendo y quédate a su lado. [note: No le des golpes en la espalda ni le metas los dedos en la boca.]                                       |
| `call-help` (`can-call`) | Pide ayuda en voz alta. Que alguien llame al 112. Si estás solo, llama al 112 con el manos libres. No retrases la maniobra.                                                                                                                                                                                                                                | Llama al 112 y ponlo en manos libres. [note: No retrases la maniobra.]                                                                                     |
| `back-blows`             | Pon al bebé boca abajo sobre tu antebrazo, con la cabeza sujeta y más baja que el pecho. Da hasta 5 golpes secos y firmes entre los omóplatos con el talón de tu otra mano. [note: Si ves el objeto con claridad en la boca, sácalo. No metas los dedos a ciegas.]                                                                                         | Da hasta 5 golpes secos entre los omóplatos con el talón de la mano. [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]      |
| `chest-thrusts`          | Dale la vuelta y ponlo boca arriba sobre tus rodillas, con la cabeza sujeta. Rodea su pecho con las manos y pon los dos pulgares sobre el esternón. Da hasta 5 compresiones, más secas que las de la RCP.                                                                                                                                                  | Da hasta 5 compresiones en el pecho, más secas que las de la RCP.                                                                                          |
| `chest-check`            | ¿Ha salido el objeto, o el bebé llora, tose o respira?                                                                                                                                                                                                                                                                                                     | ¿Ha salido el objeto, o el bebé llora, tose o respira? [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]                    |
| `chest-check` options    | Sí, respira o llora / No, sigue atragantado / Está flácido o no responde                                                                                                                                                                                                                                                                                   | Sí, respira o llora / No, sigue atragantado / Flácido, no responde                                                                                         |
| `u-lay`                  | Pon al bebé boca arriba.                                                                                                                                                                                                                                                                                                                                   | Pon al bebé boca arriba. [note: Si hay alguien más, que busque un DEA (desfibrilador).]                                                                    |
| `u-look`                 | Mira en la boca. Si ves el objeto con claridad, sácalo. No metas los dedos a ciegas.                                                                                                                                                                                                                                                                       | Mira en la boca y saca el objeto solo si lo ves con claridad. [note: No metas los dedos a ciegas.]                                                         |
| `u-breaths`              | Mantén la cabeza en posición neutra y levanta la barbilla. Cubre con tu boca la boca y la nariz del bebé. Da 5 insuflaciones de 1 segundo cada una. El pecho debe elevarse con cada una. Si no se eleva, mira la boca, recoloca la cabeza e inténtalo de nuevo. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.] | Da 5 insuflaciones de 1 segundo, tu boca sobre su boca y nariz. [note: Si el pecho no sube, recoloca la cabeza e inténtalo de nuevo.]                      |
| `u-cpr`                  | Haz 30 compresiones. Pon los dos pulgares juntos en la mitad inferior del esternón y rodea el pecho con las manos. Hunde el pecho al menos un tercio de su grosor (unos 4 cm), entre 100 y 120 veces por minuto. Deja que el pecho suba del todo cada vez.                                                                                                 | Haz 30 compresiones con los pulgares en la mitad inferior del esternón. [note: Hunde un tercio (unos 4 cm), 100 a 120 por minuto. Deja que el pecho suba.] |
| `u-breaths2`             | Mira en la boca y saca el objeto solo si lo ves con claridad. Cubre con tu boca la boca y la nariz del bebé y da 2 insuflaciones de 1 segundo cada una. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.]                                                                                                         | Cubre su boca y nariz con la tuya y da 2 insuflaciones. [note: Saca el objeto solo si lo ves con claridad.]                                                |
| `u-check`                | ¿El bebé respira, se mueve o llora? [note: Sigue hasta que llegue la ayuda, la persona se recupere o no puedas continuar.]                                                                                                                                                                                                                                 | ¿El bebé respira, se mueve o llora?                                                                                                                        |
| `u-check` options        | No, sigue / Sí / Ha llegado la ayuda                                                                                                                                                                                                                                                                                                                       | No, sigue / Sí, respira / Ha llegado la ayuda                                                                                                              |
| `emergency-services`     | Los servicios de emergencia se hacen cargo. Sigue sus instrucciones.                                                                                                                                                                                                                                                                                       | Deja que los servicios de emergencia se hagan cargo y sigue sus instrucciones.                                                                             |

#### ES child (`src/data/protocols/es/child.es.json`, 0.2.1 -> 0.3.1)

Removed or merged nodes:

- `look-mouth` ("Mira en la boca. Si ves el objeto con claridad, sácalo. No metas los dedos a ciegas."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Pide ayuda en voz alta. Si nadie ha llamado todavía, llama ya al 112 con el manos libres. Si hay alguien más, envíalo a buscar un DEA (desfibrilador). Si estás solo y sin teléfono, haz RCP durante 1 minuto antes de ir a buscar ayuda."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Pide ayuda a gritos y que alguien llame al 112. [note: No retrases la maniobra.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Colócate detrás, inclina al niño hacia delante y sujeta su pecho.". Split from `back-blows`: position first.
- `at-position`: "Colócate detrás, rodea su abdomen y pon el puño entre ombligo y esternón.". Split from `abdominal-thrusts`: body and fist position first.
- `u-alone` (`when: cannot-call`): "Si estás solo, haz RCP durante 1 minuto antes de ir a buscar ayuda.". Split from `u-call`: the sourced lone rescuer rule, now only for `when: cannot-call`.
- `u-airway`: "Inclina la cabeza hacia atrás y levanta la barbilla. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.]". Split from `u-breaths`: open the airway first.

Changed wording (same node id):

| Node                      | Old                                                                                                                                                                                                                                                                                                                                                    | New                                                                                                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`             | Deja que siga tosiendo y anímalo a toser. No le des golpes en la espalda ni le metas los dedos en la boca. Quédate a su lado y vigílalo.                                                                                                                                                                                                               | Deja que siga tosiendo y quédate a su lado. [note: No le des golpes en la espalda ni le metas los dedos en la boca.]                                          |
| `call-help` (`can-call`)  | Pide ayuda en voz alta. Que alguien llame al 112. Si estás solo, llama al 112 con el manos libres. No retrases la maniobra.                                                                                                                                                                                                                            | Llama al 112 y ponlo en manos libres. [note: No retrases la maniobra.]                                                                                        |
| `back-blows`              | Inclina al niño hacia delante. Da hasta 5 golpes secos y firmes entre los omóplatos con el talón de la mano. [note: Si ves el objeto con claridad en la boca, sácalo. No metas los dedos a ciegas.]                                                                                                                                                    | Da hasta 5 golpes secos entre los omóplatos con el talón de la mano. [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]         |
| `abdominal-thrusts`       | Colócate detrás del niño y rodea su abdomen con los brazos. Cierra el puño y ponlo entre el ombligo y el final del esternón. Cúbrelo con tu otra mano. Tira con fuerza hacia dentro y hacia arriba, hasta 5 veces.                                                                                                                                     | Da hasta 5 tirones hacia dentro y arriba, con la otra mano encima.                                                                                            |
| `abdominal-check`         | ¿Ha salido el objeto, o el niño tose, habla o respira?                                                                                                                                                                                                                                                                                                 | ¿Ha salido el objeto, o el niño tose, habla o respira? [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]                       |
| `abdominal-check` options | Sí, respira o habla / No, sigue atragantado / Está flácido o no responde                                                                                                                                                                                                                                                                               | Sí, respira o habla / No, sigue atragantado / Flácido, no responde                                                                                            |
| `u-lay`                   | Pon al niño boca arriba.                                                                                                                                                                                                                                                                                                                               | Pon al niño boca arriba. [note: Si hay alguien más, que busque un DEA (desfibrilador).]                                                                       |
| `u-look`                  | Mira en la boca. Si ves el objeto con claridad, sácalo. No metas los dedos a ciegas.                                                                                                                                                                                                                                                                   | Mira en la boca y saca el objeto solo si lo ves con claridad. [note: No metas los dedos a ciegas.]                                                            |
| `u-breaths`               | Inclina la cabeza hacia atrás y levanta la barbilla. Pellízcale la nariz y cubre su boca con la tuya. Da 5 insuflaciones de 1 segundo cada una. El pecho debe elevarse con cada una. Si no se eleva, mira la boca, recoloca la cabeza e inténtalo de nuevo. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.] | Pellízcale la nariz y da 5 insuflaciones de 1 segundo, boca con boca. [note: Si el pecho no sube, recoloca la cabeza e inténtalo de nuevo.]                   |
| `u-cpr`                   | Haz 30 compresiones. Pon una mano, o las dos si hace falta, en la mitad inferior del esternón. Hunde el pecho al menos un tercio de su grosor (unos 5 cm), entre 100 y 120 veces por minuto. Deja que el pecho suba del todo cada vez.                                                                                                                 | Haz 30 compresiones con una o dos manos en la mitad inferior del esternón. [note: Hunde un tercio (unos 5 cm), 100 a 120 por minuto. Deja que el pecho suba.] |
| `u-breaths2`              | Mira en la boca y saca el objeto solo si lo ves con claridad. Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones de 1 segundo cada una. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.]                                                                                       | Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones. [note: Saca el objeto solo si lo ves con claridad.]                         |
| `u-check`                 | ¿El niño respira, se mueve o tose? [note: Sigue hasta que llegue la ayuda, la persona se recupere o no puedas continuar.]                                                                                                                                                                                                                              | ¿El niño respira, se mueve o tose?                                                                                                                            |
| `u-check` options         | No, sigue / Sí / Ha llegado la ayuda                                                                                                                                                                                                                                                                                                                   | No, sigue / Sí, respira / Ha llegado la ayuda                                                                                                                 |
| `emergency-services`      | Los servicios de emergencia se hacen cargo. Sigue sus instrucciones.                                                                                                                                                                                                                                                                                   | Deja que los servicios de emergencia se hagan cargo y sigue sus instrucciones.                                                                                |

#### ES older (`src/data/protocols/es/older.es.json`, 0.2.1 -> 0.3.1)

Removed or merged nodes:

- `look-mouth` ("Mira en la boca. Si ves el objeto con claridad, sácalo. No metas los dedos a ciegas."): Folded into the note of the check decision that follows the thrusts.
- `u-call` ("Pide ayuda en voz alta. Si nadie ha llamado todavía, llama ya al 112 con el manos libres. Si hay alguien más, envíalo a buscar un DEA (desfibrilador). No dejes a la persona para ir a buscarlo tú."): Removed. The call already happened in `call-help` on every route, so the repeated call is gone. The AED instruction moved to its own step `u-aed` and the lone rescuer rule to `u-alone`.

New nodes:

- `call-shout` (`when: cannot-call`): "Pide ayuda a gritos y que alguien llame al 112. [note: No retrases la maniobra.]". New. The no-phone variant of `call-help` (`when: cannot-call`).
- `bb-position`: "Colócate detrás, inclina a la persona hacia delante y sujeta su pecho.". Split from `back-blows`: position first.
- `at-position`: "Colócate detrás, rodea su abdomen y pon el puño entre ombligo y esternón.". Split from `abdominal-thrusts`: body and fist position first.
- `ct-position`: "Colócate detrás, rodea su pecho, puño en el tercio inferior del tórax.". Split from `chest-thrusts`: body and fist position first.
- `u-airway5`: "Inclina la cabeza hacia atrás y levanta la barbilla. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.]". Split from `u-breaths5`: open the airway first.

Changed wording (same node id):

| Node                     | Old                                                                                                                                                                                                                                                                                                                                                    | New                                                                                                                                                                                     |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `cough-watch`            | Dile que siga tosiendo. No le des golpes en la espalda ni le metas los dedos en la boca. Quédate a su lado y vigílala.                                                                                                                                                                                                                                 | Dile que siga tosiendo y quédate a su lado. [note: No le des golpes en la espalda ni le metas los dedos en la boca.]                                                                    |
| `call-help` (`can-call`) | Pide ayuda en voz alta. Que alguien llame al 112. Si estás solo, llama al 112 con el manos libres. No retrases la maniobra.                                                                                                                                                                                                                            | Llama al 112 y ponlo en manos libres. [note: No retrases la maniobra.]                                                                                                                  |
| `back-blows`             | Colócate detrás de la persona e inclínala hacia delante. Da hasta 5 golpes secos y firmes entre los omóplatos con el talón de la mano. [note: Si ves el objeto con claridad en la boca, sácalo. No metas los dedos a ciegas.]                                                                                                                          | Da hasta 5 golpes secos entre los omóplatos con el talón de la mano. [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]                                   |
| `which-thrust`           | ¿Está en las últimas fases del embarazo, es muy obesa o no puedes rodear su abdomen?                                                                                                                                                                                                                                                                   | ¿Embarazo avanzado, obesidad o no puedes rodear su abdomen?                                                                                                                             |
| `which-thrust` options   | No, haz compresiones abdominales / Sí, haz compresiones en el pecho                                                                                                                                                                                                                                                                                    | No, compresiones abdominales / Sí, compresiones en el pecho                                                                                                                             |
| `abdominal-thrusts`      | Colócate detrás y rodea su abdomen con los brazos. Cierra el puño y ponlo entre el ombligo y el final del esternón. Cúbrelo con tu otra mano. Tira con fuerza hacia dentro y hacia arriba, hasta 5 veces.                                                                                                                                              | Da hasta 5 tirones hacia dentro y arriba, con la otra mano encima.                                                                                                                      |
| `chest-thrusts`          | Rodea su pecho con los brazos. Cierra el puño y ponlo en el tercio inferior del tórax. Cúbrelo con tu otra mano. Comprime con fuerza hacia ti, hasta 5 veces.                                                                                                                                                                                          | Cubre el puño con tu otra mano y comprime hacia ti, hasta 5 veces.                                                                                                                      |
| `thrust-check`           | ¿Ha salido el objeto, o la persona tose, habla o respira?                                                                                                                                                                                                                                                                                              | ¿Ha salido el objeto, o la persona tose, habla o respira? [note: Saca el objeto solo si lo ves con claridad. No metas los dedos a ciegas.]                                              |
| `thrust-check` options   | Sí, respira o habla / No, sigue atragantada / Está flácida o no responde                                                                                                                                                                                                                                                                               | Sí, respira o habla / No, sigue atragantada / Flácida, no responde                                                                                                                      |
| `u-lay`                  | Túmbala con cuidado en el suelo, boca arriba.                                                                                                                                                                                                                                                                                                          | Túmbala con cuidado en el suelo, boca arriba. [note: Si hay alguien más, que busque un DEA. No lo busques tú.]                                                                          |
| `u-look`                 | Mira en la boca. Si ves el objeto con claridad, sácalo. No metas los dedos a ciegas.                                                                                                                                                                                                                                                                   | Mira en la boca y saca el objeto solo si lo ves con claridad. [note: No metas los dedos a ciegas.]                                                                                      |
| `u-breaths5`             | Inclina la cabeza hacia atrás y levanta la barbilla. Pellízcale la nariz y cubre su boca con la tuya. Da 5 insuflaciones de 1 segundo cada una. El pecho debe elevarse con cada una. Si no se eleva, mira la boca, recoloca la cabeza e inténtalo de nuevo. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.] | Pellízcale la nariz y da 5 insuflaciones de 1 segundo, boca con boca. [note: Si el pecho no sube, recoloca la cabeza e inténtalo de nuevo.]                                             |
| `u-cpr`                  | Haz 30 compresiones. Pon el talón de una mano en el centro del pecho y la otra mano encima, con los brazos rectos. Hunde el pecho de 5 a 6 cm, entre 100 y 120 veces por minuto. Deja que el pecho suba del todo cada vez.                                                                                                                             | Haz 30 compresiones en el centro del pecho, manos superpuestas, brazos rectos. [note: Hunde el pecho de 5 a 6 cm, 100 a 120 por minuto. Deja que suba.]                                 |
| `u-breaths`              | Mira en la boca y saca el objeto solo si lo ves con claridad. Inclina la cabeza hacia atrás, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones de 1 segundo cada una. [note: Si no puedes o no quieres dar insuflaciones, sigue con las compresiones sin parar.]                                                                           | Inclina la cabeza, levanta la barbilla, pellízcale la nariz y da 2 insuflaciones. [note: Saca solo un objeto visible. Si no puedes o no quieres dar insuflaciones, sigue comprimiendo.] |
| `u-check`                | ¿La persona respira, se mueve o tose? [note: Sigue hasta que llegue la ayuda, la persona se recupere o no puedas continuar.]                                                                                                                                                                                                                           | ¿La persona respira, se mueve o tose?                                                                                                                                                   |
| `u-check` options        | No, sigue / Sí / Ha llegado la ayuda                                                                                                                                                                                                                                                                                                                   | No, sigue / Sí, respira / Ha llegado la ayuda                                                                                                                                           |
| `recovered`              | Haz que un profesional sanitario la vea, aunque parezca estar bien. [note: Quien haya recibido compresiones abdominales o en el pecho debe ser valorado por un profesional sanitario.]                                                                                                                                                                 | Haz que un profesional sanitario la vea, aunque parezca estar bien. [note: Tras compresiones abdominales o en el pecho, debe valorarla un profesional sanitario.]                       |
| `emergency-services`     | Los servicios de emergencia se hacen cargo. Sigue sus instrucciones.                                                                                                                                                                                                                                                                                   | Deja que los servicios de emergencia se hagan cargo y sigue sus instrucciones.                                                                                                          |
