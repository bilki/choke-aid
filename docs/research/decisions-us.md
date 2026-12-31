# Decisions: United States protocols (FEAT-003 part A)

Input for [CONFLICTS.md](../CONFLICTS.md) and [DIFFERENCES.md](../DIFFERENCES.md) (FEAT-004). Source ids refer to [us.md](us.md) and [supranational.md](supranational.md). Files affected: `src/data/protocols/us/{infant,child,older}.en.json`.

The consolidated, numbered versions are in [CONFLICTS.md](../CONFLICTS.md) (C-001 to C-023) and [DIFFERENCES.md](../DIFFERENCES.md) (D-001 and following). Where the data and this file differ, the data and those two files are right (see "Discrepancies found while consolidating" in [METHODOLOGY.md](../METHODOLOGY.md)).

Rule applied (user directive, [METHODOLOGY.md](../METHODOLOGY.md)): US government and national bodies (MedlinePlus, Sacramento County, AHA, Red Cross) are the base. When a US source and ERC/ILCOR/WHO disagree on a step, the supranational source wins. When US sources disagree with each other, the newest and the AHA 2025 text wins. ILCOR and WHO pages read contain no step text (SUP-08, SUP-10), so ERC is the supranational source in practice.

**Everything here is pending clinician review.** The entries marked "clinician: check" are the places where the supranational rule changes what the AHA or US pages say.

## Conflicts

### Child (1 to 8) and adult choking technique: abdominal thrusts only, or back blows first

- Sources: Sacramento US-01 (undated) and KidsHealth US-24 (2023) say abdominal thrusts only. MedlinePlus US-06 (2026), Cleveland Clinic US-23, AHA 2025 US-18, US-20, US-21 and ERC 2025 SUP-01, SUP-02 say 5 back blows then 5 abdominal thrusts, repeat.
- Resolution: back blows then abdominal thrusts, alternate. Newest US sources and ERC agree. Old Sacramento and KidsHealth text is superseded.

### Infant chest thrust technique: heel of one hand or two thumbs

- Sources: AHA 2025 US-18, US-21 and MedlinePlus US-07: heel of one hand, "below the nipples". ERC 2025 SUP-01: two thumbs encircling, "compressing the sternum more sharply". Cleveland Clinic US-23: heel of hand or "a couple of fingers". Sacramento US-04 (CPR): two or three fingers.
- Resolution: two thumbs encircling, lower half of the breastbone, just below the nipple line (ERC wins, supranational rule). Two fingers are dropped by both AHA and ERC.
- Clinician: check. AHA 2025 explicitly recommends the heel of one hand for infant FBAO. This is the strongest departure from the US source in the files.

### Initial rescue breaths for an unresponsive infant or child (ages 0 to 7)

- Sources: ERC 2025 SUP-01 and ERC 2021 SUP-04: 5 initial rescue breaths, then compressions. MedlinePlus US-09, US-10 and Red Cross US-13: compressions first, then 2 breaths per 30. Sacramento US-03, US-04: 2 breaths first. AHA 2025 (adult FBAO algorithm): "Start with compressions". The AHA pediatric text was unreadable.
- Resolution: 5 breaths first for infants and children (ERC wins), after looking for a visible object. Then 30 compressions and 2 breaths.
- Clinician: check. For a lay rescuer in the US this differs from MedlinePlus and Red Cross.

### Initial rescue breaths for ages 8 to 17 and adults ("older" band)

- Sources: ERC says children up to 18 get 5 initial breaths (SUP-01), but also "if the rescuer considers a person to be an adult, they should use the adult algorithm" and adult lay CPR is compressions first (SUP-03, SUP-02). MedlinePlus US-08 and US-11, Red Cross US-14, AHA 2025 (adult): compressions first, with a visible object check before breaths.
- Resolution: compressions first, then look in the mouth, then 2 breaths. The older band shares the adult flow, so this follows ERC adult and the US sources, which agree. No conflict is resolved against a source.
- Owner decision (M5, 2026-12-31): the bands stay, ages 8 to 12 follow the older flow (compressions first) in the US. Clinician: check.

### When to call for help

- Sources: ERC SUP-01: call EMS immediately, speaker on. With no phone, 1 minute of CPR, then go for help. MedlinePlus US-07, US-09, US-10 and Sacramento US-03, US-04: a lone rescuer does about 2 minutes of CPR (5 cycles of 30:2) before calling. Red Cross US-13: call first for a child, 2 minutes first for a baby alone. MedlinePlus US-06: have someone call, and if alone, shout for help and begin first aid. Cleveland Clinic US-23: call yourself on speaker if alone, without delaying first aid.
- Resolution: call 911 on speaker as soon as the person cannot cough, speak or breathe (before the first technique), and at the latest when they become unresponsive. A lone rescuer without a phone does CPR for 1 minute, then goes for help (ERC wins over the 2 minute rule). Infant and child files only: the older file has no such rule after review, because the ERC text is paediatric.

### Compression depth

- Sources: US pages give fixed values: infant about 1.5 in (4 cm), child about 2 in (5 cm), adult at least 2 in (US-02, US-09, US-10, US-11, US-13). ERC gives "at least one third of the chest" and never more than 6 cm, adolescents 5 to 6 cm (SUP-01).
- Resolution: use both. Infant "one third of the chest, about 1.5 inches (4 cm)". Child "one third of the chest, about 2 inches (5 cm)". Older: at least 2 inches (5 cm), no more than 2.4 inches (6 cm). The 2.4 inch figure is 6 cm converted. No source states it in inches.

### Compression rate

- Sources: Sacramento US-02 to US-04: "at least 100 per minute". MedlinePlus, Red Cross, ERC: 100 to 120.
- Resolution: 100 to 120 per minute (the newer US sources and ERC agree).

### Pause length in compressions

- Sources: US sources: under 10 seconds. ERC 2025 SUP-01: under 5 seconds.
- Resolution: the app text says "keep going" and does not state a pause number. Not shown in the flow. Recorded for FEAT-004.

### Ratio

- Sources: MedlinePlus US-09 gives 15:2 for two rescuers. Red Cross, Sacramento, AHA (adult chapter): 30:2. ERC: 15:2 only after ERC PLS course training, otherwise 30:2.
- Resolution: 30:2 for every band. 15:2 is not taught to lay users.

### Unconscious choking: order of the first actions

- Sources: AHA 2025: start with compressions, check for a visible object before breaths. MedlinePlus US-08: 2 breaths first, then compressions. ERC SUP-02 (adult): start CPR. ERC SUP-01 (child): CPR with 5 breaths at once.
- Resolution: look in the mouth first and take out a visible object only (all sources agree on this), then the band specific sequence above. Compressions can dislodge the object (MedlinePlus, ERC SUP-02, SUP-03).

### Finger sweep

- No conflict. Every source says no blind finger sweep, and to remove an object only when it is visible (US-01, US-06, US-07, US-23, SUP-01, SUP-02). MedlinePlus US-06 adds: do not try to grasp a lodged object. This is not in a node, as it is covered by "if you can see the object".

### Age cutoff between "child" and "older"

- Sources: Sacramento US-02, US-03 and the ERC AED and technique text (SUP-01): 8 years. MedlinePlus US-10: until puberty. ERC "child" is 1 to 12 and adolescents 13 to 18 get adult technique. AHA education text mentions 12 for learning CPR (US-20).
- Resolution: keep the threshold at 8 years. See [METHODOLOGY.md](../METHODOLOGY.md), age bands.

## Cross-country differences recorded

- Emergency number: 911 (US). Other countries are handled in their own files.
- Back blows for children: US sources before 2025 (Sacramento, KidsHealth) teach abdominal thrusts only. The US files follow the 2025 sources. Other countries may differ. FEAT-004 should compare with UK and ES.
- Initial 5 rescue breaths: ERC style, now used in the US child and infant flows because of the supranational rule. UK and ES guidance (parts B and C) will likely be the same.
- US sources describe "chest thrusts" for late pregnancy and when the rescuer cannot reach around the belly (AHA, MedlinePlus). ERC adult text lists no such alternative in the text read. The older US flow keeps it as an option (AHA).

## Not used, with reason

- Suction anti choking devices: Cleveland Clinic US-23, ERC SUP-01, SUP-02 give no recommendation.
- Recovery position: MedlinePlus US-10 mentions it but the description was not recorded in the research notes. Not in the flow.
- AED use: sources only say to get an AED (US-02, US-09). The flow tells the rescuer to send someone to get one and gives no instructions on using it.
- Opioid and naloxone, drowning, hands-only CPR for untrained adults: out of scope.

## Open medical questions

Status after the owner's answers of 2026-12-31 (full list and reasons in the "Medical questions" section of [METHODOLOGY.md](../METHODOLOGY.md)): 1 is M1 (owner decision: two thumbs kept, ERC wins), 2 is M2 (still open, clinician), 3 is M5 (owner decision: bands kept), 4 is M4 and C-008 (default kept), 5 is M6 (default kept), 6 is M7 (default kept), 7 is M8 (default kept, second attempt to read AHA failed, see METHODOLOGY for an open secondary review). The original questions are kept below.

1. Is it acceptable that the US infant chest thrust technique follows ERC (two thumbs) rather than AHA 2025 (heel of one hand)?
2. Is it acceptable that US infants and children (under 8) get 5 initial breaths, where MedlinePlus and Red Cross start with compressions?
3. Should 8 to 12 year olds follow the "older" flow (compressions first, adult technique), or the child flow with 5 initial breaths (ERC calls them children up to 12)?
4. Is 1 minute of CPR before leaving for help (no phone) appropriate for US users, given the 2 minute teaching in MedlinePlus and Red Cross?
5. Is the infant back blow position (face down along the forearm, head lower than the body, support the jaw) sufficiently worded? ERC also rests the forearm on the leg.
6. Is "5 breaths, each should make the chest rise, if not tilt the head again and retry" adequate for lay users when the airway is blocked? ERC 2021 allows up to 5 attempts.
7. The pediatric AHA 2025 body text (Parts 6 and 7) was not readable. Does it change any number used here?
