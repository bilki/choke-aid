# Conflict log

Every real disagreement found between sources during Phase 2, how it was resolved under the hierarchy in [METHODOLOGY.md](METHODOLOGY.md), and which data files carry the result. Source ids (US-nn, UK-nn, ES-nn, SUP-nn) refer to [SOURCES.md](SOURCES.md) and the notes in [research/](research/README.md). The longer reasoning per country is in [decisions-us.md](research/decisions-us.md), [decisions-uk.md](research/decisions-uk.md) and [decisions-es.md](research/decisions-es.md). Differences that are not a clash of sources are in [DIFFERENCES.md](DIFFERENCES.md).

**All resolutions are pending clinician review.** Entries marked "clinician: check" are the places where the rule changes what a national source says in a clinically important way. The matching questions (M1 to M31) and their status are in [METHODOLOGY.md](METHODOLOGY.md), section "Medical questions for the owner and the clinician".

Date and reviewer on every entry: 2026-12-31 (sandbox clock, see the limitations in METHODOLOGY.md), written by the implementing agent, not yet reviewed by a clinician.

**Node ids after the protocol UX rework.** The entries below were written before the rework (content 0.1.x and 0.2.x) and use the old node ids. They map to the current files as follows: `back-blows` is now `bb-position` plus `back-blows`; `chest-thrusts` (infant) is `ct-turn`, `ct-hands` and `chest-thrusts`; `abdominal-thrusts` is `at-position` plus `abdominal-thrusts`; `chest-thrusts` (older) is `ct-position` plus `chest-thrusts`; `look-mouth` is the note of the check decision after the thrusts; `u-call` is the step `u-aed` (AED), the step `u-alone` (1 minute rule, only when the user cannot call) and nothing else (the call itself is `call-help`); `u-breaths` and `u-breaths5` are `u-airway` or `u-airway5` plus `u-breaths` or `u-breaths5`. The old rows are kept as they are. See [CONTENT-CHANGES.md](CONTENT-CHANGES.md) and [AUDIT-protocol-ux.md](AUDIT-protocol-ux.md).

## Rules used

- **R1** Supranational wins. When a national source (government or professional body) disagrees with ERC (ILCOR and WHO have no step text), ERC wins. The RCUK 2025 paediatric page and the CERCP translation count as ERC.
- **R2** Newest wins. When sources of the same level disagree, the newest text (AHA 2025, RCUK 2025, MedlinePlus 2026) wins over older pages.
- **R3** No borrowing. A detail that no source of the country (or ERC) gives is left out, not copied from another country.
- **R4** One source is not enough. A step that only one source gives, and that other sources do not support, is not used.
- **R5** Agreement. Where all the sources that matter agree, there is no conflict, only a note.

## Technique

### C-001 Child and adult choking: abdominal thrusts only, or back blows first

- Source A: Sacramento County US-01 (no date): child 1 to 8 "Perform an abdominal thrust (Heimlich maneuver) repeatedly until the foreign body is expelled." No back blows. KidsHealth US-24 (2023) also teaches abdominal thrusts only.
- Source B: AHA 2025 Highlights US-18: "repeated cycles of 5 back blows alternated with 5 abdominal thrusts should be performed until the object is expelled or the child becomes unresponsive". MedlinePlus US-06 (2026), ERC 2025 SUP-01 and SUP-02, UK sources agree.
- Resolution: 5 back blows then 5 abdominal thrusts, alternate (R2, and R1 agrees). The old Sacramento and KidsHealth text is superseded.
- Files: `us/child.en.json`, `us/older.en.json` (the UK and ES files already follow this).

### C-002 Infant chest thrusts and compressions: heel of one hand, two fingers or two thumbs

- Source A: AHA 2025 US-18 and MedlinePlus US-07: "The heel-of-1-hand technique for chest thrusts is now recommended for infants with severe FBAO." Place it "on the middle of the breastbone just below the nipples". British Red Cross UK-03 and UK-04 and NHS UK-07 and UK-08: two fingers, "just below the nipples". Sacramento US-04: "two or three fingers".
- Source B: ERC 2025 SUP-01: "two-thumbs encircling technique to perform chest thrusts ... compressing the sternum more sharply". St John Ambulance UK-11 and UK-14 and RCUK UK-16 and UK-18 agree.
- Resolution: two thumbs side by side, fingers around the chest, lower half of the breastbone (R1). Two fingers are dropped. The AHA 2025 text also says "The long-used 2-finger technique for infant CPR is no longer recommended".
- Owner decision (M1, 2026-12-31): keep two thumbs, because supranational sources (ERC, ILCOR) win over national ones. Not a clinician sign off.
- Clinician: check. This is the strongest departure from AHA, BRC and NHS in the files. In Spain no national conflict exists: Canal Salut ES-06 and Comunidad de Madrid ES-08 already teach two thumbs.
- Files: `us/infant.en.json` (`chest-thrusts`, `u-cpr`), `uk/infant.en.json` (same nodes), `es/infant.es.json` (same nodes).

### C-003 Initial rescue breaths for an unresponsive infant or child (0 to 7 years)

- Source A: MedlinePlus US-09 and US-10 and the American Red Cross US-13: compressions first, then 2 breaths per 30. Sacramento US-03 and US-04: "give two breaths" first. AHA 2025 (adult algorithm): "Start with compressions."
- Source B: ERC 2025 SUP-01: "Give five initial rescue breaths", then "Immediately proceed with chest compressions". BRC, NHS, SJA, RCUK, BHF, semFYC (for a "niño") and the CERCP translation agree.
- Resolution: 5 initial breaths after looking in the mouth, then 30 compressions and 2 breaths (R1). No conflict in the UK and ES files.
- Clinician: check, for the US only. For a US lay rescuer this differs from MedlinePlus and the American Red Cross.
- Files: `us/infant.en.json` (`u-breaths`), `us/child.en.json` (`u-breaths`).

### C-004 Unconscious choking in the older band: what to do first

- Source A: MedlinePlus US-08: 2 breaths first, then compressions.
- Source B: AHA 2025 US-18: "Start with compressions. Check for visible object in mouth before giving breaths." ERC adult SUP-02, SUP-03: start CPR with compressions. Red Cross US-14 and BRC UK-06, SJA UK-13 agree.
- Resolution: look in the mouth and remove an object only if visible, then compressions, then 2 breaths (R2 and R1 agree).
- Files: `us/older.en.json` (`u-cpr`, `u-breaths`), `uk/older.en.json` and `es/older.es.json` (`u-look`, `u-cpr`, `u-breaths`).

### C-005 Where "child" ends and "adult" begins for CPR (initial breaths in the older band)

- Source A: BRC and NHS: child is 1 year to puberty. AHA and MedlinePlus US-10, US-11: puberty. semFYC ES-02: "Si es un niño, primero realice 5 insuflaciones". No Spanish source gives an upper age.
- Source B: RCUK UK-16: "Paediatric patients are defined as persons aged 0-18 years of age." ERC SUP-01: children 1 to 12, adolescents 13 to 18, 5 initial breaths up to 18, but "if the rescuer considers a person to be an adult, they should use the adult algorithm". BHF UK-22: "If in doubt between a child or an adult, refer to the adult CPR steps."
- Resolution: UK and ES older files ask "Is this a child or teenager, not yet an adult?" (UK) or "¿Es un niño o un adolescente, todavía no un adulto?" (ES). Under 18 gets 5 initial breaths, an adult or "not sure" starts with compressions (R1). The US older file has no such question and always starts with compressions, because every US source read does (R5 for the US, see D-011).
- Owner decision (M5, 2026-12-31): when the Protocol screen runs from a stored profile, the question is answered automatically from the profile's age in months (under 216 months gives the 5 breaths, 216 or more starts compressions). With no profile, or an age group button, it is still asked, because the older band includes adults. The `u-age` node carries `autoAnswer` in both files.
- Clinician: check. The question relies on the rescuer judging age.
- Files: `uk/older.en.json` (`u-age`, `u-breaths5`), `es/older.es.json` (same nodes), `us/older.en.json` (no question).

### C-006 Age cut-offs: 8 years, puberty, 12 or 18

- Source A: Sacramento US-02, US-03: 8 years separates "child" from "adults and children 8 or older". ERC SUP-01 uses 8 years (25 kg) for AED mode and for one or two hands.
- Source B: MedlinePlus US-10, BRC, NHS: until puberty. ERC SUP-01 and AHA education text US-20: child 1 to 12, adolescent 13 to 18. RCUK, BHF: child 1 to 18.
- Resolution: the shared bands are kept, 0 to under 12 months, 12 to under 96 months (8 years), 96 to under 216 months, adults included. The choking technique is the same from 1 year up and CPR differs only by hands and depth. No country override is needed. See the age band section of [METHODOLOGY.md](METHODOLOGY.md).
- Owner decision (M5, 2026-12-31): keep the 8 year line for the US (AHA, American Red Cross and Sacramento use 8). The UK and ES older files already give 5 initial breaths to anyone under 18 (ERC).
- Files: `src/domain/age.ts` (thresholds), `ageCoverage` in all nine files.

### C-007 When to call for help during choking

- Source A: British Red Cross UK-03: "If they are still choking call 999." (after the first cycle). SJA UK-10 to UK-12 and the RCUK adult page UK-17 also say to call after the first cycle. NHS UK-07: "Call 999 if the blockage doesn't come out after trying back blows and either chest or abdominal thrusts." semFYC ES-02: "Si está solo, primero ha de seguir las instrucciones arriba mencionadas." MedlinePlus: have someone call, and if alone shout and begin first aid.
- Source B: ERC 2025 SUP-01: "Call or have someone call the EMS as soon as possible", speaker on, "at the latest when the child loses consciousness". Gencat ES-06: "Truqueu immediatament al 112" before back blows. AEPED ES-01: "Llamar al 112 lo antes posible".
- Resolution: call on speaker as soon as the person cannot cough, speak or breathe, before the first technique, and do not delay first aid (R1). A person who coughs strongly is not a call case, so the `cough-watch` branch only watches. A lone rescuer with a baby in the UK takes the baby with them to call (SJA, `uk/infant.en.json`). The UK files note that 112 also works.
- Clinician: check. All the UK charity pages say to call after the first cycle.
- Files: `call-help` node in all nine files.

### C-008 When to call for unresponsive CPR (lone rescuer)

- Source A: Sacramento US-03, US-04: "If you are alone with the child give two minutes of CPR before calling 911." MedlinePlus US-07, US-09, US-10 and the American Red Cross US-13 (baby alone): about 2 minutes. BRC UK-04, UK-05: "call 999 after you've spent one minute giving them rescue breaths and chest compressions". NHS UK-08: "continue resuscitation for about 1 minute before trying to get help".
- Source B: ERC 2025 SUP-01: "A single rescuer without a mobile phone, should perform CPR for 1 min before going to seek help." Call at once on speaker if a phone is available. RCUK UK-16, UK-18 and SJA UK-14: call first, 1 minute only without a phone.
- Resolution: if no one has called yet, call now on speaker. A lone rescuer without a phone does CPR, then goes for help. **Owner decision (2026-12-31): each country follows its own sources.** UK and ES infant and child files keep 1 minute (ERC, RCUK, SJA, NHS, BRC). US infant and child files use about 2 minutes (120 seconds in the cue timer): Sacramento "If you are alone with the child give two minutes of CPR before calling 911.", MedlinePlus "After doing CPR for about 2 minutes, if no help has arrived, call 911", American Red Cross "approximately 2 minutes of CPR (5 sets of 30:2)" (R1, R3). No UK, ES or US adult source gives a no-phone rule for adults (the only source behind it is the ERC paediatric text), so the three older files say only to send someone for an AED and, in the UK and ES older files, not to leave the person to fetch it. Review finding: the US older file used to carry the rule and it was removed.
- Clinician: check the 1 minute (UK, ES) and 2 minute (US) values. The difference is now deliberate and listed as D-010.
- Time limits research (2026-12-31, [research/time-limits.md](research/time-limits.md)): re-read. The 1 minute rule is sourced for infants and children (ERC 2025 paediatric text, RCUK, SJA, NHS, BRC, CERCP translation). The US sources say about 2 minutes, which the US files now use. No adult source in any country gives a time. Question M26 (resolved by the owner).
- Files: `u-call` in `us/infant`, `us/child`, `uk/infant`, `uk/child`, `es/infant`, `es/child`. `us/older`, `uk/older` and `es/older` have no no-phone rule.

### C-019 Breathing check or response check before CPR

- Source A: BRC UK-04 to UK-06, NHS UK-08, SJA, BHF: check breathing for up to 10 seconds before CPR. SUMMA 112 ES-09: "se le debe escuchar si respira". ERC ES: check response with a non painful stimulus, "estímulos no dolorosos"; SUMMA 112 mentions "estímulos dolorosos".
- Source B: RCUK 2025 UK-18, UK-20: call 999 for any unresponsive person before assessing breathing. ERC FBAO: "Start CPR immediately with five rescue breaths as soon as the child becomes unconscious."
- Resolution: the unconscious branch is entered only from choking, so the files have no breathing or response check. They go to: lay the person down, call, look in the mouth, then CPR (R1, supranational and RCUK 2025).
- Files: `u-lay`, `u-call` and following nodes in all nine files.

## Rhythm and numbers

### C-009 Compression depth

- Source A: US pages give fixed values, infant about 1.5 inches (4 cm), child about 2 inches (5 cm), adult at least 2 inches (US-02, US-04, US-09, US-10, US-11, US-13). SUMMA 112 ES-09 for adults: "entre 4 y 5 centímetros". BRC gives no centimetres.
- Source B: ERC 2025 SUP-01: "Depress the chest by at least one third of the antero-posterior dimension. Use the adult depth recommendation of 5 to 6 cm in adolescents and do not exceed a depth of 6 cm at any age." NHS UK-08: "Push down 4cm (for a baby or infant) or 5cm (a child), which is approximately one-third of the chest depth."
- Resolution: use both the fraction and the number where a source gives one. Infant "one third of the chest, about 1.5 inches (4 cm)" (US) or "about 4 cm" (UK). Child about 2 inches (5 cm) (US) or about 5 cm (UK). Older at least 2 inches (5 cm), no more than 2.4 inches (6 cm) (US) or at least 5 cm, no more than 6 cm (UK), "de 5 a 6 cm" (ES). The 2.4 inch figure is 6 cm converted, no source states it in inches. SUMMA 112 "4 to 5 cm" is not used (R1). The ES infant and child files say "al menos un tercio del grosor (unos 4 cm)" and "(unos 5 cm)" since the owner decision of 2026-12-31 (M13): ERC 2025 SUP-01 states "The ERC recognises that the ILCOR CoSTR recommended age-related absolute compression depths of 4 cm and 5 cm can only be approximations, as the anteroposterior diameter of the thorax increases continuously during growth." and then "Therefore, the ERC recommends depressing the lower half of the sternum by at least one third of the anteroposterior diameter of the chest." ERC 2021 (SUP-04) gave the 2015 values as "(infant 4 cm, child 5 cm)" and said "Visually determining depth in cm is near impossible". The fraction therefore stays first and the cm figure is given as approximate. The CERCP translation of ERC has the fraction only.
- Clinician: check, for Spain.
- Files: `u-cpr` node in all nine files.

### C-010 Compression rate

- Source A: Sacramento US-02 to US-04, semFYC ES-02, Canal Salut ES-07: "at least 100" or "100" per minute. BRC and BHF: "2 per second".
- Source B: MedlinePlus, American Red Cross, NHS, SJA, RCUK, ERC, SUMMA 112: 100 to 120 per minute.
- Resolution: 100 to 120 per minute (R2 and R1 agree). Two per second equals 120 per minute, so it does not contradict.
- Files: `u-cpr` node in all nine files.

### C-011 Ratio 15:2 or 30:2

- Source A: MedlinePlus US-09: 15:2 for two rescuers. SJA UK-14: "If you are trained in paediatric BLS or the ambulance call handler tells you to, use the 15:2 ratio."
- Source B: ERC SUP-01: "Use a compression-to-ventilation ratio of 15:2 if you are specifically trained in PBLS to the level of the ERC PBLS-course or equivalent, otherwise use a ratio of 30:2." Sacramento, the American Red Cross, BRC, NHS, BHF, semFYC: 30:2.
- Resolution: 30:2 for every band. 15:2 is not taught to lay users. The `emergency-services` node tells the rescuer to follow the call handler (R1).
- Files: `u-cpr` node (compressions 30, breaths 2) in all nine files.

### C-014 Pause length in compressions

- Source A: US sources (Sacramento, MedlinePlus, AHA 2025): pauses "less than 10 seconds".
- Source B: ERC 2025 SUP-01: "minimise pauses in chest compressions (<5 s)".
- Resolution: no file states a number. The text says "Let the chest come back up each time" and to keep going. Recorded as an open question, not a resolution (R3).
- Time limits research (2026-12-31): the ERC lay text read (paediatric 2025 PBLS section and the lay booklet) says "Minimise chest compression pauses." and "Do not interrupt chest compressions except when giving ventilations, or if you are instructed to do so by the AED." with no number. The "(<5 s)" in the ERC paediatric text belongs to rhythm checks and shocks in advanced life support ("Reassess the cardiac rhythm every 2 min (<5 s)."), not to lay rescuers, so Source B above should not be read as an ERC lay rule. The US "less than 10 seconds" is confirmed (Sacramento, MedlinePlus, American Red Cross, AHA 2025 for infants and children). Question M27.
- Files: none (not in the data).

### C-017 Compression hand position

- Source A: NHS UK-08: child "heel of 1 hand over the lower third of the breastbone". Sacramento US-03: "right between the nipples". BRC: middle of the chest. SUMMA 112 ES-09: centre of the chest, "con los dedos entrelazados". Canal Salut CPR ES-07: roughly the line between the nipples.
- Source B: ERC 2025 SUP-01: lower half of the sternum in all ages, one or two hands over 1 year. SUMMA 112, semFYC, RCUK, SJA, BHF and the ERC lay booklet (SUP-03): centre of the chest, heel of one hand with the other on top, for older people.
- Resolution: infant and child, lower half of the breastbone (R1). Older, the centre of the chest, heel of one hand and the other hand on top, arms straight. Interlaced fingers (SUMMA) are not used.
- Files: `u-cpr` node in all nine files.

## Technique details

### C-012 Finger sweeps and removing an object

- Source A: semFYC ES-02: "Si hay algún objeto al que usted llegue con el dedo, intente sacarlo. Si no llega, no insista." MedlinePlus US-07: "try to remove it with your finger" only if you can see it. Canal Salut ES-06: a hooked finger, only if visible.
- Source B: ERC SUP-01: "Do not use blind sweeps to clear the obstruction from the mouth but use a single sweep to remove a clearly visible obstruction." AEPED ES-01: "No introducir los dedos en la boca a ciegas." Sacramento US-01: "Do not perform a blind finger sweep". NHS, SJA, RCUK say the same.
- Resolution: look in the mouth and remove an object only if you can see it. Never sweep blindly. semFYC's "if the finger reaches it" is dropped (R1). The hooked finger technique is not described in any node.
- Files: `look-mouth` and the CPR breath nodes in all nine files, `u-look` where it exists (all files except `us/older.en.json`), and the `back-blows` note in the UK and ES files.

### C-013 "Up to 5" or exactly 5 blows and thrusts, and mouth checks between them

- Source A: AEPED ES-01, Gencat, Madrid ES-08, semFYC, AHA 2025, Sacramento (infant): "5". SJA: 5 with a mouth check after each blow and thrust. NHS UK-07: check between blows, you may not need all 5.
- Source B: ERC 2025 SUP-01: "up to 5 back blows", "up to five chest/abdominal thrusts". BRC and RCUK: up to 5. ERC ES: "hasta 5".
- Resolution: UK and ES files say "up to 5" (R1). The US files say "5" (AHA 2025 cycle of 5, Sacramento), although MedlinePlus US-07 and ERC say "up to 5". This is a leftover difference, see D-004. The UK back blow node adds "look in the mouth after each blow". All files have a separate look in the mouth after the thrusts.
- Clinician: check, whether the US files should also say "up to 5".
- Files: `back-blows`, `chest-thrusts`, `abdominal-thrusts` in all nine files.

### C-015 Order of back blows and thrusts, and the lap method for a small child

- Source A: NHS UK-07: "It doesn't matter which order you do them in", and a small child may be laid face down over the lap like a baby.
- Source B: BRC, SJA, RCUK, ERC and all other sources: back blows first, then thrusts, alternate. A child leans forward.
- Resolution: back blows first, then thrusts, alternate (R1 and majority). The lap method is not used.
- Files: the back blow and thrust nodes of every child and older file (the order is the same in all six).

### C-016 Chest thrusts for late pregnancy or when the rescuer cannot reach around the belly

- Source A: AHA 2025 US-18 (figure footnote), MedlinePlus US-06, Sacramento US-01 ("markedly obese persons or in late stages of pregnancy"), AHA Spanish highlights ES-05: use 5 chest thrusts instead. semFYC ES-02: "realice las compresiones en el tercio inferior del tórax". OCU ES-10: fist "en mitad del esternón".
- Source B: ERC adult first aid text SUP-02, as read: no such alternative. No UK source mentions it.
- Decision (M10, 2026-12-31): the UK older file stays without it. ERC First Aid 2025, ERC paediatric 2025, the ERC lay booklet and the RCUK pages were searched again and none describes chest thrusts for pregnancy or obesity (the only mention is general: "Back blows, abdominal and chest thrusts are reserved for persons who have signs of severe complete airway obstruction, such as inability to cough or speak."). The Spanish landmark stays as semFYC states it.
- Resolution: the US and ES older files keep a decision "late pregnancy or cannot reach around the belly?" with chest thrusts. The US position is the middle of the breastbone between the nipples. The ES position is the lower third of the chest (semFYC, the Spanish source that gives the place), and OCU is not used (R4). The UK older file has none (R3). Not conflicting with ERC, which is silent.
- Clinician: check.
- Files: `us/older.en.json` (`which-thrust`, `chest-thrusts`), `es/older.es.json` (same nodes).

### C-020 Infant back blow position

- Source A: BRC UK-03: "face-down along your thigh". NHS UK-07: "face down along thigh or forearm". MedlinePlus US-07: along the forearm, thigh or lap. AEPED ES-01: "boca abajo sobre el antebrazo".
- Source B: ERC SUP-01: "face down on the forearm, forearm resting on the leg, head supported and below the thorax". SJA UK-11: along the thigh.
- Resolution: US and ES files, face down along the forearm with the head lower (US adds "support the jaw", ES "cabeza sujeta y más baja que el pecho"). UK files, face down along the forearm resting on the thigh, head lower, support the head (R1).
- Files: `back-blows` in `us/infant`, `uk/infant`, `es/infant`.

### C-021 Back blows while the person can still cough

- Source A: Canal Salut ES-06 and OCU ES-10: do not hit the back while the person coughs ("donar-li cops a l'esquena" is to be avoided if breathing).
- Source B: AEPED, Madrid, ERC: encourage coughing, begin back blows only when coughing fails.
- Resolution: no conflict in practice (R5). The `cough-watch` node says do not hit the back and do not put fingers in the mouth. Back blows start only after the call node.
- Files: `cough-watch` in all nine files.

### C-024 How long to check for breathing

- Source A: ERC 2025 paediatric (SUP-01): "assess breathing and look for signs of life for no longer than 10 s". ERC lay booklet (SUP-03): "for a maximum of 10 seconds". NHS UK-08, SJA UK-13 to UK-15, BRC UK-05, American Red Cross US-13, US-14, US-15: no more than 10 seconds.
- Source B: MedlinePlus US-08 (unconscious choking): "Look, listen, and feel for breathing for 5 seconds". The Spanish national sources (AEPED, semFYC, Canal Salut) give no duration. The CERCP translation gives 10 seconds for children and none for adults.
- Resolution: 10 seconds is the only limit with a supranational source (R1). The unresponsive branch has no breathing check step (see C-019), so no timer is shown. Any later check step says "no more than 10 seconds".
- Clinician: check, question M30.
- Files: none (not in the data). Source text in [research/time-limits.md](research/time-limits.md), rule e.

### C-025 Mouth check after each blow and thrust, after each set, or not stated

- Source A: SJA UK-10, UK-12: "After each back blow, check" the mouth and again "after every thrust". NHS UK-07: "check if the object has come out between each blow" and "between each thrust (you may not need to use all 5 thrusts)".
- Source B: MedlinePlus US-06: "Check if the object is dislodged." after each set of blows and each set of thrusts. semFYC ES-02: "observe si expulsa el objeto o respira" after the blows, "Revise la boca." ERC 2025 (SUP-01, SUP-02), AHA 2025, BRC and AEPED: no check wording. ERC says to stop immediately at signs of relief and not to sweep blindly.
- Resolution: unchanged (this repeats C-013). No source gives a pace for blows or thrusts, so no pace is stated anywhere. The loop screens need no tap for the check, because the two exit buttons stay visible.
- Clinician: check, question M30.
- Files: UK `back-blows` notes only (current data). Source text in [research/time-limits.md](research/time-limits.md), rule f.

### C-026 CERCP translation after the 5 initial breaths

- Source A: ERC 2025 paediatric (SUP-01, English, PDF page 13): "Give five initial rescue breaths" then "Immediately proceed with chest compressions". The ratio follows in the next sentence: "Use a compression-to-ventilation ratio of 15:2 if you are specifically trained in PBLS ... otherwise use a ratio of 30:2."
- Source B: CERCP translation of the ERC 2025 executive summary (ES-04, PDF page 128): "Proceda inmediatamente con 15 compresiones torácicas." The next sentence gives 15:2 or 30:2.
- Resolution: the Spanish files keep 30 compressions per cycle for lay rescuers (as C-011). The "15 compresiones" in the translation is not used. It may reflect the 15:2 ratio of rescuers trained in paediatric BLS, but it is not in the English text that was read.
- Clinician: check.
- Files: none.

## Other

### C-018 Aftercare: who should be seen by a health professional

- Source A: BRC UK-01 to UK-03, AEPED, semFYC, Madrid: nothing stated. Sacramento: not stated.
- Source B: NHS UK-07: "Even if the object has come out, get medical help." Canal Salut ES-06: "la persona afectada hauria de rebre atenció mèdica, encara que sembli estar bé". MedlinePlus US-07: "Always call your child's health care provider after a child has been choking". SJA: every baby after chest thrusts and every child after abdominal thrusts should be seen in hospital. RCUK UK-17: anyone treated with abdominal thrusts or chest compressions should be evaluated.
- Resolution: every recovered end tells the rescuer to get medical help or have a doctor check, even if they seem fine. The notes add the SJA or RCUK rule after thrusts (UK, ES), and warning signs of aspiration (US). Applying the advice to every outcome is safer than only after thrusts, but it is the app's choice (R1 where ERC and RCUK say it, the rest follows NHS, MedlinePlus and Gencat).
- Clinician: check.
- Files: `recovered` in all nine files.

### C-022 The number 061 in Spain

- Source A: semFYC ES-02: "112 o 061".
- Source B: AEPED, Canal Salut, Madrid, ERC ES: 112 only.
- Resolution (M12, 2026-12-31): 112 is the only number in the text. The note "También puedes llamar al 061" (semFYC only) was removed from the three ES `call-help` nodes: it rested on one source (R4), and the owner wants only the emergency number visible. An earlier version kept it as an exception to R4.
- Files: `es/infant.es.json`, `es/child.es.json`, `es/older.es.json` (`call-help`).

### C-023 Recovery position

- Source A: semFYC ES-02: "debe colocarla acostada sobre su lado derecho" when the person recovers. MedlinePlus US-10 mentions it.
- Source B: No other source read describes it for choking in a way that the files could cite consistently.
- Resolution: not in any flow (R4). The `u-check` decision sends the user to `recovered`, which says to get medical help.
- Files: none.
