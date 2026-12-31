# Decisions: United Kingdom protocols (FEAT-003 part B)

Input for [CONFLICTS.md](../CONFLICTS.md) and [DIFFERENCES.md](../DIFFERENCES.md) (FEAT-004). Source ids refer to [uk.md](uk.md) and [supranational.md](supranational.md). Files affected: `src/data/protocols/uk/{infant,child,older}.en.json`.

The consolidated, numbered versions are in [CONFLICTS.md](../CONFLICTS.md) (C-001 to C-023) and [DIFFERENCES.md](../DIFFERENCES.md) (D-001 and following). Where the data and this file differ, the data and those two files are right (see "Discrepancies found while consolidating" in [METHODOLOGY.md](../METHODOLOGY.md)).

Rule applied (user directive, [METHODOLOGY.md](../METHODOLOGY.md)): UK sources (British Red Cross, NHS, St John Ambulance, Resuscitation Council UK 2025, British Heart Foundation) are the base. When a UK source and ERC/ILCOR/WHO disagree on a step, the supranational source wins. When UK sources disagree with each other, the newest and the RCUK 2025 text wins. The RCUK 2025 paediatric page reproduces the ERC 2025 text (UK-16), so RCUK 2025 and ERC 2025 agree and count together as the supranational position. ILCOR and WHO pages contain no step text.

**Everything here is pending clinician review.** Entries marked "clinician: check" are the places where the supranational rule changes what BRC, NHS or SJA say.

## Conflicts

### Infant chest thrusts (choking) and compressions (CPR): two fingers or two thumbs

- Sources: BRC UK-03 and UK-04, NHS UK-07 and UK-08: two fingers (nipple line for thrusts, one finger's width above the lowest ribs for compressions). BHF UK-22 allows both. SJA UK-11 and UK-14, RCUK UK-16 and UK-18, ERC SUP-01: two thumbs encircling the chest. The RCUK 2026 book update lists this as a 2025 change (UK-18).
- Resolution: two thumbs encircling, lower half of the breastbone, one finger's width below the nipple line for choking thrusts (SJA wording). Two fingers are dropped.
- Clinician: check. BRC and NHS still teach two fingers.

### When to call 999 during choking

- Sources: BRC UK-01 to UK-03, SJA UK-10 to UK-12, RCUK adult page UK-17: call after the first back blow and thrust cycle fails. NHS UK-07: shout for help at once, call 999 if the blockage stays after back blows and thrusts. RCUK paediatric UK-16 and ERC SUP-01: call as soon as possible, speaker on, at the latest when the child loses consciousness.
- Resolution: call 999 on speaker as soon as the person cannot cough, speak or breathe, before the first technique (supranational wins). A lone rescuer with a baby takes the baby with them to make the call (SJA UK-11). The number 112 is noted as also valid (SJA, RCUK, NHS).
- Clinician: check. All the UK charity pages say to call after the first cycle.

### When to call 999 for unresponsive CPR (lone rescuer)

- Sources: BRC UK-04, UK-05, NHS UK-08: tell someone to call, or if alone give about 1 minute of CPR then call. BRC adult UK-06 and BHF UK-21, UK-22: call before starting. SJA UK-14, UK-15: call first, 1 minute of CPR only if there is no phone. RCUK UK-16, UK-18, UK-20 and ERC: call immediately, before checking breathing (2025 change), speaker on. 1 minute of CPR only for a lone rescuer without a phone.
- Resolution: if no one has called yet, call 999 now on speaker. A lone rescuer with no phone does CPR for 1 minute, then takes the baby or child with them to get help (SJA, RCUK). Applies to infant and child files. No UK source gives a no-phone rule for adults, so the older file only says not to leave the person to fetch an AED (SJA UK-13).

### Breathing check before CPR

- Sources: BRC, NHS, SJA, BHF check breathing for up to 10 seconds before starting. RCUK 2025 (UK-18, UK-20): call 999 for any unresponsive person before assessing breathing. For choking, RCUK UK-16: "Start CPR immediately with five rescue breaths".
- Resolution: the unconscious branch of every file is only entered from choking, so it does not include a breathing check. It goes to look in the mouth, then CPR (supranational and RCUK wins).

### Initial rescue breaths (infant and child)

- No UK conflict: BRC, NHS, SJA, RCUK, BHF all give 5 initial breaths, then 30 compressions and 2 breaths. Used as written.

### Unconscious choking: compressions first or breaths first

- Sources: all UK sources for children say 5 breaths first. BRC adult UK-06, SJA adult UK-13 say compressions first (breaths optional). RCUK UK-17: "start CPR".
- Resolution: infant and child: look in the mouth, 5 breaths, then 30:2. Adult: look in the mouth, then compressions (see the next entry for where 18 falls).

### Where "child" ends and "adult" begins for CPR (older file)

- Sources: RCUK UK-16, UK-18 and BHF UK-22: paediatric means 0 to 18, with 5 initial breaths. BRC and NHS: child is 1 year to puberty. SJA: no upper age. BHF and ERC: "if in doubt between a child and an adult, use the adult steps".
- Resolution: the shared age bands are kept (see below). The older file asks "Is this a child or teenager, not yet an adult?" before CPR. Under 18: 5 breaths, then compressions at 5 to 6 cm. Adult, or not sure: compressions first. This is the only structural difference from the US older file, which has no such question. It follows the UK and ERC statement that children up to 18 get 5 initial breaths.
- Owner decision (M5, 2026-12-31): the question is answered automatically from the age in months when the flow runs from a stored profile (under 216 months gives the 5 breaths), and asked when there is no profile. Clinician: check. The question relies on the rescuer judging age, which ERC and BHF allow.

### Compression depth

- Sources: BRC gives no cm. NHS UK-08, SJA, BHF, RCUK: about 4 cm (infant) and about 5 cm (child), a third of the chest. Adult: SJA "about five to six cm", BHF "5 to 6 cm", RCUK UK-20 "at least 5 cm, not more than 6 cm".
- Resolution: infant "one third of the chest, about 4 cm". Child "one third of the chest, about 5 cm". Older "at least 5 cm, no more than 6 cm". Sources agree.

### Compression rate

- Sources: BRC and BHF "2 per second". NHS, SJA, RCUK: 100 to 120 per minute.
- Resolution: 100 to 120 per minute. Two per second is 120 per minute, so they do not contradict.

### Child compression hand position

- Sources: NHS UK-08 "lower third of the breastbone". RCUK, ERC, SJA: lower half of the breastbone or the centre of the chest. BRC: middle of the chest.
- Resolution: lower half of the breastbone for infant and child (ERC), centre of the chest for the older file (RCUK, SJA, BHF).

### Ratio

- Sources: SJA and RCUK: 30:2, or 15:2 for rescuers trained in paediatric BLS (SJA adds: or told by the call handler). BRC, NHS, BHF: 30:2.
- Resolution: 30:2 for every band. 15:2 is not taught to lay users. If a call handler gives other instructions, the emergency-services node says to follow them.

### Back blows: "up to 5" or "5", and checking the mouth

- Sources: BRC and RCUK: up to 5. SJA: 5 with a mouth check after each blow and thrust. NHS: check between blows, you may not need all 5.
- Resolution: "up to 5" blows or thrusts, with a note to look in the mouth after each blow and a separate look-in-the-mouth step after thrusts. Only an object you can see is removed (all sources agree; SJA says explicitly not to sweep).

### Order of back blows and thrusts

- Sources: NHS UK-07 says order does not matter and you may switch method. BRC, SJA, RCUK: back blows first, then thrusts, alternate.
- Resolution: back blows first, then thrusts, alternate (three sources and ERC).

### Small child over the lap

- Sources: NHS UK-07: a small child can be laid face down over the lap like a baby. BRC, SJA, RCUK: lean forward.
- Resolution: leaning forward only (ERC and the majority). The lap method is not used.

### Aftercare

- Sources: SJA: every baby after chest thrusts and every child after abdominal thrusts should be seen in hospital. NHS UK-07: get medical help even if the object came out. RCUK UK-17: anyone treated with abdominal thrusts or chest compressions should be evaluated by a healthcare practitioner. BRC: nothing.
- Resolution: every recovered end says to get medical help even if they seem fine (NHS). The note adds SJA's hospital rule for infants and children and RCUK's rule for older people. Applying "see a doctor" to all outcomes is safer than only after thrusts, but it is the app's choice. See open question 6 in [uk.md](uk.md).

## Age bands

No UK source demands a different threshold. `COUNTRY_AGE_BAND_THRESHOLDS_MONTHS` in `src/domain/age.ts` stays empty and UK uses the shared bands (infant under 12 months, child 12 to under 96 months, older 96 to 216 months, adults included).

- Infant under 1: BRC ("1 year and under" in some wording), NHS, SJA, RCUK, BHF agree on under 1.
- 8 years: SJA and BRC use about 8 years (25 kg) only for AED pads.
- Puberty (BRC, NHS) is not used. RCUK and BHF say child means 1 to 18, but the choking technique is the same from 1 year up, and CPR differs by one or two hands and depth. The older file includes an under 18 question (above) instead of a new band.

## Cross-country differences recorded

Differences between the UK and US files as actually written (vocabulary aside: centre, metres, "belly button" and the number 999 or 112):

- Emergency number: 999 (112 also works) in UK, 911 in US.
- Units: UK files use centimetres only. US files use inches with centimetres.
- Back blows count: UK "up to 5". US "5".
- Child compression depth and infant technique: UK and US files both use two thumbs for infants (ERC). Depths are the same in cm (about 4 cm infant, about 5 cm child). US older says "at least 2 inches (5 cm), no more than 2.4 inches (6 cm)", UK says "at least 5 cm, no more than 6 cm".
- Infant technique in the national sources: UK charities (BRC, NHS) teach two fingers, US AHA teaches the heel of one hand. Both files use ERC two thumbs.
- Call timing: after the first cycle fails in most UK charity pages, as soon as possible (speaker) in the files. The US pages (MedlinePlus, Red Cross) also vary. Both files use the ERC rule.
- Older band, unconscious: UK file asks whether the person is under 18 and gives 5 initial breaths if so. The US older file always starts with compressions.
- Pregnancy or hard to reach the belly: the US older file has a chest thrust branch (AHA). No UK source read mentions it, so the UK older file has none.
- Compressions pause number is not stated in either file.
- Infant back blow position: UK files say along the forearm resting on the thigh (BRC thigh, NHS thigh or forearm, ERC forearm on leg). US file says along the forearm.
- No-phone adult rule: the US older file had "1 minute then go for help" but it was removed after review (only paediatric sources). UK older file says not to leave the person to fetch an AED (SJA).
- Aftercare: UK adds SJA's hospital rule for infants after chest thrusts and children after abdominal thrusts. US notes list warning signs (cough, fever, wheezing) from US sources.

## Not used, with reason

- Suction-based anti-choking devices: RCUK makes no recommendation (UK-19).
- Recovery position, AED pad placement and paediatric mode: sources describe them, but the flow only says to send someone for an AED.
- Pregnant or very large adult chest thrusts: no UK source.
- St Andrew's First Aid, ROSPA, NHS inform, NICE: no readable steps (UK-23, UK-24, unreachable table in [uk.md](uk.md)). Not in `sources`.
- Choking small child over the lap (NHS): see above.
- Drowning and 15:2: out of scope.

## Open medical questions

Status after the owner's answers of 2026-12-31 (full list and reasons in the "Medical questions" section of [METHODOLOGY.md](../METHODOLOGY.md)): 1 is M1 (owner decision, two thumbs kept), 2 is M3 (default kept), 3 is M5 (auto answer from a profile age, asked otherwise), 4 is M4 (default kept), 5 is M9 (default kept), 6 is M10 (searched again, ERC and RCUK have no text, UK file stays without), 7 is M6 (default kept), 8 is M7 (default kept), 9 is M1 (NHS baby pages still to be re-checked before release). The original questions are kept below.

1. Is it acceptable that UK infants get two-thumb chest thrusts and compressions (ERC, SJA, RCUK 2025) when BRC and NHS still teach two fingers?
2. Is calling 999 before the first back blow (ERC, RCUK paediatric) acceptable when BRC, SJA and the RCUK adult page say to call after the first cycle?
3. Should the older file ask "child or teenager, not yet an adult?" and give 5 initial breaths under 18, or always start with compressions as the US older flow does?
4. Is 1 minute of CPR before leaving for help (no phone) right for children, and what should a lone adult rescuer without a phone do? No UK source says.
5. Is "get medical help even if they seem fine" correct after every choking episode (including cough only), or only after thrusts (SJA)?
6. Should chest thrusts for late pregnancy or a person the rescuer cannot reach around be taught in the UK? No UK source read mentions them.
7. Is the infant back blow position (face down along the forearm, resting on the thigh, head lower, support the head) worded well enough for a lay user?
8. Is "5 breaths, check the mouth, reposition and retry" adequate when the airway is blocked? NHS says up to 5 attempts.
9. The NHS baby pages (reviewed 2024 and 2026) still show two fingers while SJA and RCUK use thumbs. Should NHS wording be checked again before release?
