# Differences log

Differences between the US, UK and Spain protocols as they are in the final data (`src/data/protocols/<country>/<band>.<lang>.json`, nine files). Each entry was checked against the JSON. A difference here may come from a clash between sources (then it also has a C-id in [CONFLICTS.md](CONFLICTS.md)), from a different national source set, or from a detail only one country's sources give. Rules (R1 to R5) are defined in CONFLICTS.md. The reasoning per country is in [decisions-us.md](research/decisions-us.md), [decisions-uk.md](research/decisions-uk.md) and [decisions-es.md](research/decisions-es.md). Diagrams are in [flows/](flows/README.md).

**All content is pending clinician review.** Date and reviewer on every entry: 2026-12-31, written by the implementing agent, not yet reviewed by a clinician.

**Node ids after the protocol UX rework.** The entries below were written before the rework (content 0.1.x and 0.2.x) and use the old node ids. They map to the current files as follows: `back-blows` is now `bb-position` plus `back-blows`; `chest-thrusts` (infant) is `ct-turn`, `ct-hands` and `chest-thrusts`; `abdominal-thrusts` is `at-position` plus `abdominal-thrusts`; `chest-thrusts` (older) is `ct-position` plus `chest-thrusts`; `look-mouth` is the note of the check decision after the thrusts; `u-call` is the step `u-aed` (AED), the step `u-alone` (1 minute rule, only when the user cannot call) and nothing else (the call itself is `call-help`); `u-breaths` and `u-breaths5` are `u-airway` or `u-airway5` plus `u-breaths` or `u-breaths5`. The old rows are kept as they are. See [CONTENT-CHANGES.md](CONTENT-CHANGES.md) and [AUDIT-protocol-ux.md](AUDIT-protocol-ux.md).

What is the same in all three countries: the sequence (cough or cry check, watch, call, back blows, thrusts, look in the mouth, repeat, CPR when limp), 30 compressions and 2 breaths, 100 to 120 compressions per minute, two thumbs for infants, no blind finger sweep, no abdominal thrusts for babies, only a visible object is removed, and the same three age bands (0 to under 12 months, 12 to under 96 months, 96 to under 216 months with adults).

## Differences

### D-001 Emergency number

- Countries and sources: US 911. UK 999, with a note that 112 also reaches the emergency services (SJA, RCUK, NHS). Spain 112 only (the 061 note from semFYC was removed, M12).
- How the app handles it: the number is in the `call-help` and `u-call` text of each file and in the always visible emergency bar, driven by the country (see `src/domain/countries.ts`).
- Files: all nine. Related: C-007, C-022.

### D-002 Language and register

- What differs: US and UK English. Spanish files use the "tú" imperative and "insuflaciones" for rescue breaths, "compresiones abdominales" for abdominal thrusts, "manos libres" for speakerphone.
- How the app handles it: the language follows the country and cannot be changed. The Spanish protocol steps use the "tú" imperative because they are short urgent commands copied from the register of the Spanish first aid sources (AEPED, Madrid, Gencat, semFYC). The Spanish UI chrome (banner, settings, onboarding) also uses "tú" since the owner decision of 2026-12-31 (M18), so the app is consistent. No file is a translation of another, each follows its own country's sources.
- Files: all nine.

### D-003 Spelling and units

- What differs: US uses inches with centimetres in brackets ("about 1.5 inches (4 cm)"), "center", "navel". UK uses centimetres only, "centre", "belly button". ES uses centimetres only. The 2.4 inch figure in the US older file is 6 cm converted.
- How the app handles it: each file uses its country's units.
- Files: all nine.

### D-004 Count of blows and thrusts

- What differs: US files "5 firm blows", "5 quick thrusts", "5 sharp chest thrusts". UK files "up to 5". ES files "hasta 5". ERC, BRC, RCUK say "up to 5", AHA 2025, AEPED, Gencat, Madrid, semFYC say 5.
- How the app handles it: each country's text follows its sources (and ERC where it applies, C-013).
- Files: `back-blows`, `chest-thrusts`, `abdominal-thrusts` in all nine files.

### D-005 Infant back blow position and hand

- What differs: US infant "along your forearm, head lower than the body. Support the jaw", blows with "the palm of your hand" (MedlinePlus). UK infant "along your forearm, resting on your thigh", "support the head", "the heel of your hand" (BRC, SJA, ERC). ES infant "boca abajo sobre tu antebrazo, con la cabeza sujeta y más baja que el pecho", "el talón de tu otra mano" (AEPED, Gencat, Madrid).
- How the app handles it: each country keeps its own wording. Related: C-020.
- Files: `back-blows` in `us/infant`, `uk/infant`, `es/infant`.

### D-006 Infant chest thrust position

- What differs: US "lower half of the breastbone, just below the nipple line". UK "on the breastbone, one finger's width below the nipple line" (SJA). ES "sobre el esternón" (no lower-half landmark; ERC gives one for CPR only, so it was not added, see METHODOLOGY M19), with "más secas que las de la RCP". No Spanish source gives a nipple line. The infant is placed face up "on your thigh" (US), "along your thigh" (UK), "sobre tus rodillas" (ES).
- How the app handles it: each file keeps its country's wording (R3 for Spain). Related: C-002.
- Files: `chest-thrusts` in `us/infant`, `uk/infant`, `es/infant`.

### D-007 CPR depth, infant and child

- What differs: US "one third of the chest, about 1.5 inches (4 cm)" for infants and "about 2 inches (5 cm)" for children. UK about 4 cm and about 5 cm. ES "al menos un tercio del grosor (unos 4 cm)" for infants and "(unos 5 cm)" for children, from the ERC 2025 approximations (M13). The remaining difference is units and wording only.
- How the app handles it: each country shows the fraction and the approximate figure in its units. Related: C-009.
- Files: `u-cpr` in the infant and child files of all three countries.

### D-008 CPR depth, older band

- What differs: US "at least 2 inches (5 cm), no more than 2.4 inches (6 cm)". UK "5 to 6 cm" in the text and "at least 5 cm, no more than 6 cm" in the data field. ES "de 5 a 6 cm". SUMMA 112 says 4 to 5 cm and is not used.
- How the app handles it: all three give the same range in different units. Related: C-009.
- Files: `u-cpr` in `us/older`, `uk/older`, `es/older`.

### D-009 Abdominal thrust fist position

- What differs: US "just above the navel, well below the breastbone". UK "between the belly button and the breastbone". ES "entre el ombligo y el final del esternón" (ERC wording). US text also says "inward and upward", ES "hacia dentro y hacia arriba".
- How the app handles it: each country keeps its own wording. The position is the same area.
- Files: `abdominal-thrusts` in `us/child`, `us/older`, `uk/child`, `uk/older`, `es/child`, `es/older`.

### D-010 Lone rescuer without a phone

- What differs: US infant and child files say "If alone, do CPR for 2 minutes, then go for help." and show the same cue after 120 seconds of CPR (Sacramento, MedlinePlus, American Red Cross). UK and ES infant and child files say CPR for 1 minute (cue after 60 seconds), then take the baby or child with you (UK) or go for help (ES). The three older files have no such rule, because no adult source gives one (the ERC text for it is paediatric).
- How the app handles it: each country follows its own sources (owner decision, M26): ERC based UK and ES use 1 minute, US sources 2 minutes. The time is the `afterSeconds` value of the `cpr` node's `cue`, and the step text states the same number. Nothing where no source gives a rule (R3). Related: C-008.
- Files: `u-call` in all nine files, rule absent in `us/older`, `uk/older` and `es/older`.

### D-011 Under 18 question in the older band

- What differs: UK and ES older files ask "Is this a child or teenager, not yet an adult?" and give 5 initial breaths if so, then compressions. When the flow runs from a stored profile the app answers it from the profile's age (under 216 months is a child or teenager) and does not show it; with no profile it is asked. The US older file always starts with compressions.
- How the app handles it: UK and ES follow ERC, RCUK, BHF and semFYC. The US sources read all start with compressions for the older band. "If you are not sure, treat the person as an adult" in both. Related: C-005.
- Files: `uk/older.en.json` and `es/older.es.json` (`u-age`, `u-breaths5`), `us/older.en.json` (none).

### D-012 Pinching the nose for rescue breaths

- What differs: US, UK and ES child and older files say to pinch the nose (ES: "Pellízcale la nariz"). The ES infant file does not, as in the UK and US infant files (mouth over mouth and nose).
- How the app handles it: the ES text was added on the owner's instruction (M14). ERC does not state it, so the NHS child resuscitation page (English, cited as "original en inglés") is the source. Related: METHODOLOGY M14.
- Files: `u-breaths`, `u-breaths2` in the child and older files.

### D-013 Defibrillator (AED)

- What differs: US and UK files say "Send someone to get an AED" in `u-call` (UK older: "If someone else can, send them for an AED. Do not leave the person to fetch one yourself"). ES files now say "Si hay alguien más, envíalo a buscar un DEA (desfibrilador)" (older: "No dejes a la persona para ir a buscarlo tú"), from ERC paediatric 2025 (M14). The files give no AED operating steps in any country.
- How the app handles it: same rule in all three countries. Related: METHODOLOGY M14.
- Files: `u-call` in all nine files.

### D-014 Chest thrusts for late pregnancy or when the belly cannot be reached

- What differs: US and ES older files have a decision and chest thrusts (US: middle of the breastbone between the nipples. ES: lower third of the chest, "hacia ti"). The UK older file has none. Infant and child files have none.
- How the app handles it: only where a national source gives it. The owner's question of whether the UK file should have it (M10) was answered by searching ERC and RCUK again: neither has it, so the UK file stays without. The Spanish landmark stays as semFYC states it. Related: C-016.
- Files: `us/older.en.json`, `es/older.es.json` (`which-thrust`, `chest-thrusts`).

### D-015 Aftercare

- What differs: US recovered ends say "Get the baby, child or person checked by a doctor, even if they seem fine" and add warning signs (cough that does not go away, fever, trouble swallowing or breathing, wheezing). UK says "Get medical help ... even if they seem fine" with an SJA or RCUK note about hospital after chest or abdominal thrusts. ES says "Lleva al ... a un médico, aunque parezca estar bien" with a note that a health professional should see anyone who had thrusts.
- How the app handles it: every outcome gets the advice to see a professional. Related: C-018.
- Files: `recovered` in all nine files.

### D-016 Mouth checks and force notes in back blow steps

- What differs: UK back blow nodes carry the note "Look in the mouth after each blow" (SJA), and the UK child file adds "Use less force for a smaller child". ES back blow nodes carry the note "Si ves el objeto con claridad en la boca, sácalo" without saying after each blow. The US back blow nodes have no mouth note. All files have a separate "look in the mouth" step after the thrusts.
- How the app handles it: each country follows its sources.
- Files: `back-blows` in all nine files, `uk/child.en.json`.

### D-017 Taking the baby with you to call

- What differs: the UK infant file says "take the baby with you and call 999 on speaker" when alone. The US and ES infant files say "call on speaker" without taking the baby. The UK child file does not add it.
- How the app handles it: follows SJA (UK-11). Related: C-007.
- Files: `call-help` in `uk/infant.en.json`.

### D-018 Source languages and origin

- What differs: US and UK files cite English sources only. ES files cite Spanish sources plus two Catalan pages (Canal Salut, "en catalán"), the English ERC originals beside the CERCP translation, and in the child and older files one NHS page in English. The Spanish text of the node was written from them.
- How the app handles it: the title of each Catalan or English source says so. Catalan citations were dropped from every node that a Spanish source (AEPED, CERCP, Madrid) already supports (M15). Related: METHODOLOGY M15.
- Files: `sources` of all three `es/*.es.json`.

### D-019 Child CPR hands and head position

- What differs: US child "heel of one hand on the lower half of the breastbone, in the center of the chest. Use your other hand on top if the child is big". UK "heel of one hand ... Use both hands if the child is big or you are small". ES "Pon una mano, o las dos si hace falta". Head position for child breaths: US "tilt the head back a little past neutral", UK "tilt the head back and lift the chin", ES "inclina la cabeza hacia atrás y levanta la barbilla". Infant breaths: US "tilt the head to a neutral position", UK and ES "neutral position and lift the chin".
- How the app handles it: wording follows each country's sources. The meaning is the same.
- Files: `u-cpr`, `u-breaths` in the child and infant files.

### D-020 Note that babies get no abdominal thrusts

- What differs: US infant has the note "Do not use abdominal thrusts on a baby." UK infant has "Do not squeeze the baby's belly." The ES infant file has no such note. All sources agree there are no abdominal thrusts for babies.
- How the app handles it: wording differs only because of the sources cited. No clinical difference.
- Files: `chest-thrusts` in `us/infant`, `uk/infant`.

### D-021 Age band labels

- What differs: nothing in the thresholds. The home screen labels are "Baby (under 1)", "Child (1 to 7)" and "Older child or adult (8+)" in English and the Spanish equivalents. No country overrides the shared bands.
- How the app handles it: `AGE_BAND_THRESHOLDS_MONTHS` in `src/domain/age.ts`, with an empty `COUNTRY_AGE_BAND_THRESHOLDS_MONTHS`. Related: C-006.
- Files: `src/domain/age.ts`, `ageCoverage` in all nine files.
