# Decisions: Spain protocols (FEAT-003 part C)

Input for [CONFLICTS.md](../CONFLICTS.md) and [DIFFERENCES.md](../DIFFERENCES.md) (FEAT-004). Source ids refer to [es.md](es.md) and [supranational.md](supranational.md). Files affected: `src/data/protocols/es/{infant,child,older}.es.json`. The text is written in Spanish (Spain), second person singular ("tú"), imperative, and uses the number 112.

The consolidated, numbered versions are in [CONFLICTS.md](../CONFLICTS.md) (C-001 to C-023) and [DIFFERENCES.md](../DIFFERENCES.md) (D-001 and following). Where the data and this file differ, the data and those two files are right (see "Discrepancies found while consolidating" in [METHODOLOGY.md](../METHODOLOGY.md)).

Rule applied (user directive, [METHODOLOGY.md](../METHODOLOGY.md)): Spanish sources (AEPED, Comunidad de Madrid and SUMMA 112, Canal Salut, semFYC, OCU) are read first. When a Spanish source and ERC/ILCOR/WHO disagree on a step, the supranational position wins. The CERCP document (ES-04) is the official Spanish translation of the ERC 2025 guidelines, so it counts as the supranational position written in Spanish. Where the translation extract did not give a detail (for example head position for breaths, lower half of the sternum, speaker phone for infants), the English ERC text (SUP-01, SUP-02, SUP-03) was read and is cited next to ES-04. ILCOR and WHO pages contain no step text.

**Everything here is pending clinician review.** Entries marked "clinician: check" are the places where the supranational rule changes what a Spanish source says.

## Source handling

- semFYC (ES-02): generic page, one protocol for a "niño" and an adult, no infant steps. It is cited for the child and older flows (back blows, abdominal thrusts, chest thrusts in pregnancy or obesity, 5 breaths then 30:2 for a child, about 100 compressions per minute) and for the infant CPR numbers only where it states the child sequence. It is never cited for an infant choking step.
- Canal Salut (ES-06, ES-07): the pages exist only in Catalan. They are cited in `sources` (title says "en catalán") and every node text is Spanish. Their content was used for: no back blows while the person can still cough, no blind finger, call 112, aftercare, back, CPR rate about 100.
- YouTube video (ES-03): not cited by any node. The transcript could not be read, only the title and a description snippet.
- OCU (ES-10, dated 2018): cited only for child and older steps, always together with a newer source.
- SUMMA 112 (ES-09): cited only for the older compression technique (hands in the centre of the chest). Its depth is not used (see below).
- AHA 2025 Spanish highlights (ES-05): cited only for the chest thrust branch in late pregnancy (older file). The AHA infant technique is not used.
- Sources read but not cited: ES-11 (infographics), ES-12, ES-13, ES-14 (no step text).

## Conflicts

### When to call 112 during choking ("call first when the cough is ineffective" or "always call")

- Sources: Canal Salut ES-06: call 112 immediately when the obstruction is total, before back blows. AEPED ES-01: "Llamar al 112 lo antes posible". Madrid ES-08: call 112 when the cough stops being effective. ERC ES (ES-04, SUP-01): call the emergency service as soon as possible, speaker on, at the latest when the child loses consciousness. semFYC ES-02: act at once, send someone to ask for help, and if alone follow the steps first.
- Resolution: a person who coughs strongly is not a call case, so the flow does not call 112 in the "strong cough" branch and watches instead. As soon as the cough is weak or silent, or the person cannot cough, speak or breathe, the flow calls 112 on speaker before the first back blow (ERC, AEPED, Madrid, Gencat). semFYC's "act first when alone" is dropped (supranational wins). This is the same rule as the UK and US files.
- Clinician: check. Whether every mild episode should also be reported to 112 is not addressed by any source.

### Back blows while the person can still cough

- Sources: Gencat ES-06 and OCU ES-10: do not hit the back while the person coughs. AEPED, Madrid, ERC: encourage coughing, start back blows only when coughing fails.
- Resolution: no conflict in practice. The `cough-watch` node says do not hit the back and do not put fingers in the mouth. Back blows start only after the call node (cough ineffective or none).

### Back blows count: "5" or "hasta 5"

- Sources: AEPED, Gencat, Madrid, semFYC: 5. ERC ES and SUP-01: "hasta 5".
- Resolution: "hasta 5" for blows and thrusts (supranational wins). The mouth check after each cycle lets the rescuer stop early. Same wording as the UK file ("up to 5").

### Infant chest thrusts and CPR: dos pulgares

- Sources: Gencat, Madrid, ERC ES: two thumbs on the breastbone with the hands around the chest. AEPED: "compresiones torácicas" with no technique. No Spanish source teaches two fingers or the AHA heel of the hand. semFYC: no infant text.
- Resolution: two thumbs, hands around the chest (Gencat, Madrid, ERC). Choking thrusts are "más secas" than CPR compressions (Madrid "presión más firme", ERC "más brusca"). CPR compressions use the lower half of the breastbone (SUP-01; ES-04 says two thumbs). No conflict inside Spain.

### Unresponsive: breaths first or compressions first

- Sources: semFYC: for an adult start with compressions at about 100 per minute, for a child 5 breaths first, then 30:2. ERC ES: 5 initial breaths in every child. AHA ES (ES-05): compressions first and check the mouth. SUMMA 112 and Gencat CPR: compressions, no breaths described.
- Resolution: infant and child: look in the mouth, 5 breaths, then 30:2 (semFYC and ERC agree). Older: look in the mouth, then ask "child or teenager, not yet an adult" (see below): under 18 gets 5 breaths, adults start with compressions. Same structure as the UK older file.

### Where "niño" ends and "adulto" begins (older file)

- Sources: no Spanish source gives an upper age for "niño". ERC ES uses "niños y adolescentes" and applies the paediatric steps (5 initial breaths) up to 18, but says to use adult guidance for anyone who appears adult and "si hay duda, adulto" (SUP-01, SUP-03). semFYC: "si es un niño", no age.
- Resolution: shared age bands (see below). The older file asks "¿Es un niño o un adolescente, todavía no un adulto?". Under 18: 5 breaths first. If unsure, treat as an adult (ERC). Clinician: check.

### Compression depth

- Sources: SUMMA 112 ES-09: "entre 4 y 5 centímetros" (adult). ERC ES: at least one third of the chest, and for adolescents the adult 5 to 6 cm, never more than 6 cm. ERC lay booklet SUP-03: adult 5 to 6 cm. No Spanish source gives centimetres for an infant or a child.
- Resolution: older 5 to 6 cm (supranational wins over SUMMA 112). Infant and child: "al menos un tercio del grosor (unos 4 cm)" and "(unos 5 cm)". Updated after the owner's answer of 2026-12-31 (M13): the ERC English 2025 paediatric text names 4 cm and 5 cm as ILCOR approximations ("can only be approximations"), so the fraction stays first and the cm figure is approximate. The CERCP translation gives the fraction only. Same figures as the UK files. Clinician: check.

### Compression rate and ratio

- Sources: semFYC and Gencat: about 100 per minute. ERC ES and SUMMA 112: 100 to 120. ERC: 15:2 only for rescuers specifically trained in PBLS, otherwise 30:2. semFYC: 30:2.
- Resolution: 100 to 120 per minute, 30:2 for all bands. 15:2 is not taught to lay users, same as US and UK.

### Compression hand position

- Sources: ERC: lower half of the sternum (infants and children), one or two hands over 1 year. SUMMA 112: centre of the chest, hands interlaced, heel of the hand. Gencat CPR: roughly the line between the nipples. semFYC: arms straight, crossed hands on the chest.
- Resolution: infant and child: mitad inferior del esternón (ERC). Older: centro del pecho, talón de una mano con la otra encima (SUMMA 112, semFYC, ERC lay). Interlaced fingers (SUMMA) are not used.

### Assessing response

- Sources: SUMMA 112 mentions "estímulos dolorosos". ERC ES: "estímulos no dolorosos" for children.
- Resolution: the flow has no response check. The unconscious branch is entered only from choking, so neither wording is used.

### Breathing check before CPR

- Sources: ERC ES: check response, call, start CPR with 5 breaths. SUMMA 112: listen and look for a rising chest.
- Resolution: the unconscious branch comes only from choking, so there is no breathing check (as in the US and UK files). Choking that turns unconscious starts CPR with 5 breaths (infant, child) at once (ERC ES).

### Checking the mouth and removing an object

- Sources: AEPED: no fingers blindly. semFYC: remove if the finger reaches it, if not do not insist. Gencat and Madrid: a hooked finger only when the object is visible. ERC: no blind sweep, one sweep only for a clearly visible object.
- Resolution: "Si ves el objeto con claridad, sácalo. No metas los dedos a ciegas." semFYC's "if the finger reaches it" is dropped (supranational and AEPED win). Hooked finger technique is not described in the node text.

### Pregnancy or hard to reach the belly (older file)

- Sources: semFYC: chest compressions "en el tercio inferior del tórax" for very obese or pregnant. OCU: fist "en mitad del esternón". AHA ES: late pregnancy or cannot reach around the abdomen. ERC adult text read: no such alternative.
- Resolution: the older file has a decision with chest thrusts at the lower third of the chest (semFYC, the Spanish source that gives the position). OCU's middle of the sternum is not used. Same structure as the US older file. Clinician: check.

### Aftercare

- Sources: Gencat: medical attention after choking even if the person seems fine. ERC ES (adult section, SUP-02): evaluation by a healthcare practitioner after abdominal thrusts or chest compressions. AEPED, semFYC, Madrid: nothing.
- Resolution: every recovered end says to see a doctor or healthcare professional even if the person seems fine (Gencat), with a note on thrusts (ERC). Same choice as the UK file.

### Recovery position

- Sources: semFYC says to place a recovering person on the right side. Other Spanish sources give no instruction.
- Resolution: not in the flow (one source, not consistent with the other countries' files). The `u-check` decision sends the user to "recovered", whose text is "see a doctor".

### 061

- Source: semFYC lists "112 o 061". No other source read mentions 061.
- Resolution: the number 112 is the only call number in the text. The note "También puedes llamar al 061" was removed from the three `call-help` nodes on 2026-12-31 (M12): one source only (R4), and the app should show one emergency number.

## Age bands

No Spanish source demands a different threshold. `COUNTRY_AGE_BAND_THRESHOLDS_MONTHS` in `src/domain/age.ts` stays empty and ES uses the shared bands (infant under 12 months, child 12 to under 96 months, older 96 to 216 months, adults included).

- Under 1 year: AEPED, Gencat, Madrid, FEC, ERC ES all split at 1 year.
- Over 1 year: no Spanish source gives an upper age for "niño". The 8 years line comes from ERC (AED mode, one or two hands). The older file handles the 8 to 17 range with the under 18 question.

## Cross-country differences

Differences between the Spanish files and the US and UK files as actually written in `src/data/protocols/`:

- Emergency number: 112 (ES), 999 with a note on 112 (UK), 911 (US). Spain has 112 only (the 061 note was removed).
- Language and voice: ES uses "tú" imperatives and "insuflaciones" for breaths. US and UK use English imperatives.
- Back blows: ES "hasta 5", UK "up to 5", US "5" (US child and older use 5).
- Depth: ES infant and child say "al menos un tercio del grosor (unos 4 cm)" and "(unos 5 cm)". UK says about 4 cm (infant) and about 5 cm (child). US says about 1.5 inches or 4 cm and 2 inches or 5 cm (see `us/*.en.json`). ES older "de 5 a 6 cm". UK older "at least 5 cm, no more than 6 cm". US older "at least 2 inches (5 cm), no more than 2.4 inches (6 cm)".
- Infant technique: ES, UK and US all use two thumbs encircling (ERC). Spanish sources (Gencat, Madrid, ERC ES) already teach two thumbs, so unlike the UK and US there is no national conflict on this step.
- Infant back blow position: ES "boca abajo sobre tu antebrazo, cabeza sujeta y más baja que el pecho". UK adds "resting on your thigh". ES says nothing about the thigh (AEPED, Gencat, Madrid do not).
- Chest thrusts position: ES says "sobre el esternón", no nipple line. UK says "one finger's width below the nipple line" (SJA). No Spanish source gives that.
- AED: no file gives AED steps. The UK, US and (since 2026-12-31, M14) ES files tell the rescuer to send someone for a DEA. The ES text follows the ERC paediatric 2025 text (second rescuer fetches the AED; a lone rescuer prioritises calling and CPR).
- Pinching the nose for breaths: UK, US and (since 2026-12-31, M14) ES child and older files say to pinch the nose. ERC does not state it, so the ES text cites the NHS child resuscitation page ("Close the soft part of their nose using the index finger and thumb").
- Older band, unconscious: ES and UK ask "child or teenager, not yet an adult" and give 5 breaths if so. US older always starts with compressions.
- Pregnancy or hard to reach the belly: ES and US older files have a chest thrust branch (semFYC, OCU, AHA). The UK older file has none.
- Call timing: all three use the ERC rule (call at once on speaker when severe). Spanish pages differ among themselves, like the UK and US pages.
- Lone rescuer without phone: ES, UK and US infant and child files say 1 minute of CPR before going for help. The ES, UK and US older files have no such rule (no source gives it for adults).
- Aftercare: ES and UK recovered ends say to get medical help even if fine. US says "checked by a doctor" and adds warning signs from US sources.
- Mouth check wording: all files remove only a visible object. ES wording follows AEPED ("No metas los dedos a ciegas").
- Source language: ES cites two Catalan pages (Canal Salut), the English ERC originals and, in the child and older files, one English NHS page alongside the Spanish ones. UK and US cite English only. Catalan citations were dropped from nodes that AEPED, CERCP or Madrid already support (M15).

## Not used, with reason

- Suction anti-choking devices: no Spanish source.
- Recovery position: see above.
- Drowning, adult-only CPR variants, 15:2: out of scope.
- Prevention advice (no whole nuts before 4 to 5 years, cut food): AEPED, Gencat. Belongs to the guide mode, not protocol mode.
- FEC infographics, SEUP, AEPap, SEMES and others (ES-11 to ES-14): no readable steps.
- Cruz Roja, SAMUR, Murcia Salud and other blocked pages (ES-X1 to ES-X10): unreachable, not bypassed.
- YouTube video (ES-03): no transcript, not cited.
- Chest thrusts in infants "sobre las rodillas" vs "en el regazo": the infant file says "sobre tus rodillas" (ERC ES, Gencat).

## Open medical questions

Status after the owner's answers of 2026-12-31 (full list and reasons in the "Medical questions" section of [METHODOLOGY.md](../METHODOLOGY.md), where these are ES-n): 1 is M3 (default kept), 2 is M12 (061 removed), 3 is M11 (default kept), 4 is M13 (cm added), 5 is M5 (answered automatically from a profile age), 6 is M10 (landmark kept), 7 and 8 are M14 (added), 9 is M9 (default kept), 10 is M15 (Catalan dropped where Spanish sources support the step), 11 is M16 (semFYC dropped from infant CPR numbers). The original questions are kept below.

1. Is calling 112 before the first back blow (ERC, AEPED, Madrid, Gencat) acceptable when semFYC says act first when alone?
2. Should the app mention 061 at all? Only semFYC lists it.
3. Is "hasta 5 golpes" with a mouth check right, when AEPED, Gencat, Madrid and semFYC say exactly 5?
4. Which compression depth should infants and children get in Spain? No ES source gives a figure and ERC says "at least one third". The UK files print about 4 cm and about 5 cm.
5. Should the older file ask "niño o adolescente, todavía no un adulto" and give 5 breaths under 18 (ERC, semFYC), or start with compressions as AHA ES does?
6. Is the chest thrust position "tercio inferior del tórax" (semFYC) right, compared with OCU "mitad del esternón"?
7. Mouth to mouth for children and adults: should the text say to pinch the nose? No Spanish source read says so.
8. Should the flow tell the rescuer to send someone for a defibrillator (DEA)? The Spanish pages read give no AED text. The FEC AED page was not read.
9. Is "Lleva al niño a un médico, aunque parezca estar bien" correct after every choking episode, or only after thrusts?
10. The Gencat pages are in Catalan and were translated by meaning into the Spanish node text. Does a Spanish government page exist that can replace them? Cruz Roja and SAMUR were unreachable.
11. The ES infant file uses the semFYC child sequence (5 breaths, 30:2) as one of several sources for infant CPR numbers, though semFYC has no infant text. Is that acceptable, given that ERC states the same numbers?
