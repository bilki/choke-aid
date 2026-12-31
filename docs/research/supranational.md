# Research notes: supranational (ERC, ILCOR, WHO)

Part A of FEAT-002 (phase 2). Scope: choking (conscious and unconscious) and CPR for ages 0 to 18, lay rescuers.

All sources were fetched for real on **2026-12-31** (the sandbox date, used as "accessed" for every source). Nothing here comes from memory. Unreadable sources are listed at the end with the reason.

Pending clinician review: this file is research input only. It is not medical advice and has not been reviewed by a clinician.

## How sources were fetched

- The ERC 2025 and 2021 guideline articles on `resuscitationjournal.com` and `sciencedirect.com` return HTTP 403 (Cloudflare bot check) to `curl` and to a headless browser. The same published PDFs were read from open access institutional repository copies found through Unpaywall and OpenAlex: KU Leuven Lirias (ERC 2025 First Aid, ERC 2021 First Aid), Utrecht University repository (ERC 2025 Paediatric Life Support), ULB DI-fusion (ERC 2021 Paediatric Life Support) and Zenodo (ERC 2021 Basic Life Support). These are the publisher versions.
- The ERC "Guidelines 2025 on Resuscitation for Everyone" booklet was downloaded from `erc.edu`. The text of the PDF was extracted. The choking figure inside it is an image, so only the surrounding text could be read.
- ILCOR 2025 CoSTR articles are in Circulation and Resuscitation, both blocked. Only Europe PMC abstracts could be read. A repository PDF that was expected to be the ILCOR BLS chapter turned out to be the "Education, Implementation, and Teams" chapter and was not used.
- WHO pages were fetched with `curl`.

## Age band definitions

| Source                  | Infant                               | Child                                                                              | Adolescent / adult                                                                                                                                                    |
| ----------------------- | ------------------------------------ | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ERC 2025 Paediatric LS  | "neonates and children up to 1 year" | "children aged 1 to 12 years"                                                      | "adolescents" 13 to 18. "If the rescuer considers a person to be an adult, they should use the adult algorithm". Guideline covers ages 0 to 18, not newborns at birth |
| ERC 2025 lay booklet    | "a baby ... up to 1 year old"        | "a child aged 1 to 12 years"                                                       | "Adolescent" 13 to 18: "when in doubt, use directions for adults"                                                                                                     |
| ERC 2021 Paediatric LS  | "infants (up to one year of age)"    | "children (from the age of 1 to 18 years)"                                         | "adult guidelines can be used for anyone who appears to be an adult"                                                                                                  |
| ERC 2025 PLS, AED       | under 25 kg (about 8 years)          | paediatric mode under 25 kg                                                        | 25 kg and over: standard adult mode                                                                                                                                   |
| ERC 2025 PLS, technique | two thumb encircling                 | one or two hands, "children aged 1 to 8 years"; two hands necessary in adolescents | adolescents: same as adult (5 to 6 cm)                                                                                                                                |

Gap flagged: ERC defines "child" as 1 to 12 in its text, but the compression technique rationale and AED mode use 8 years as a size proxy. ERC says adolescents (13 to 18) follow adult technique and depth and that a rescuer who thinks the person looks like an adult should use adult guidance.

---

## Sources

### SUP-01 ERC Guidelines 2025: Paediatric Life Support (full text)

- URL: https://doi.org/10.1016/j.resuscitation.2025.110767 (publisher, HTTP 403). Read at https://dspace.library.uu.nl/handle/1874/468123 (Utrecht University repository PDF, 68 pages, HTTP 200)
- Issuer: European Resuscitation Council (authors Djakow, Turner, Skellett et al.). Resuscitation vol. 215, 110767, published October 2025
- Country: supranational (Europe). English. Type: professional (guideline)
- Accessed: 2026-12-31. Age bands: infant under 1, child 1 to 12, adolescent 13 to 18

Untrained rescuer and dispatcher assisted CPR (lay rescuers):

1. Ensure safety. "Check if the child reacts to a non-painful stimulus." "Call the EMS immediately if the child does not react and follow the dispatcher's advice." Start CPR following the dispatcher.
2. "Dispatchers should use a 30:2 ratio for CPR instructions with 5 initial rescue breaths for untrained bystanders or bystanders trained only in adult BLS."
3. "If the bystanders are not willing or able to perform rescue breathing, dispatchers should encourage compression-only CPR in all children."

PBLS trained rescuers:

1. Verbal and tactile stimulation, no painful stimuli. "Call, or have someone call, the EMS immediately, using the speaker function of your mobile phone with video when possible."
2. Head tilt chin lift, "assess breathing and look for signs of life for no longer than 10 s". Infant: neutral position, older children more tilt, adolescents full extension.
3. "Give five initial rescue breaths". Blow "for about 1 s, sufficient to make the chest visibly rise." Infant mouth to mouth and nose.
4. "Immediately proceed with chest compressions." "Use a compression-to-ventilation ratio of 15:2 if you are specifically trained in PBLS to the level of the ERC PBLS-course or equivalent, otherwise use a ratio of 30:2."
5. Compression quality: "Rate of 100 to 120 per minute". "Depress the chest by at least one third of the antero-posterior dimension. Use the adult depth recommendation of 5 to 6 cm in adolescents and do not exceed a depth of 6 cm at any age." Complete recoil. Lower half of the sternum in all ages.
6. Infant: "Use the two-thumb encircling method". Children over 1 year, or if the thumb technique cannot give good compressions: one hand or two hand technique.
7. Second rescuer calls EMS then brings the AED. "If there is only a single rescuer, calling the EMS and starting CPR should be prioritised over fetching and attaching an AED."
8. "A single rescuer without a mobile phone, should perform CPR for 1 min before going to seek help." Rationale text: "Only a lone rescuer without a readily available phone, should perform CPR for one minute before going to seek help. There is no new evidence to justify changing this historical recommendation and this situation is becoming much less common."
9. Pauses: the ERC recommends "to minimise pauses in chest compressions (<5 s) during resuscitation".

Foreign body airway obstruction (FBAO):

1. Suspect choking "if the child is unable to speak (children and adolescents) or cry aloud (infants or smaller children), especially during feeding, eating, or playing unsupervised."
2. "Call or have someone call the EMS as soon as possible." Encourage an older child to cough.
3. "Give up to 5 back blows if coughing is not possible or becoming ineffective." Infant: face down on the forearm, forearm resting on the leg, head supported and below the thorax, "a sharp blow between the shoulder blades", up to five. Child and adolescent: lean forward, blows between the shoulder blades, up to five.
4. "Give up to five chest/abdominal thrusts if back blows are not effective." Infant: on the back on the knees, "two-thumbs encircling technique to perform chest thrusts as advised for chest compressions but compressing the sternum more sharply", up to five. Child and adolescent: stand behind, arms around the upper abdomen, lean forward, fist "between the navel (umbilicus) and the end of the breastbone (xiphoid)", other hand over it, "pull sharply inwards and upwards", up to five.
5. "If the child is still conscious, repeat the back blows up to five times alternating these with up to five chest/abdominal thrusts." "Stop ... immediately if at any time there are signs of relief of the obstruction (coughing, loud breathing or crying)."
6. "Do not use blind sweeps to clear the obstruction from the mouth but use a single sweep to remove a clearly visible obstruction."
7. Unconscious: "Call for help and the EMS as soon as practical (if not already done so), at the latest when the child loses consciousness. Start CPR immediately with five rescue breaths as soon as the child becomes unconscious."
8. Rationale: "Abdominal and chest thrusts or compressions are less effective as a first intervention than back blows ... However, abdominal thrusts might be more effective in children than in adults. Therefore, the ERC continues to recommend starting with back blows and alternating these with abdominal thrusts (in older children) or chest thrusts/compressions (in infants)." Two thumb technique replaces two fingers for infant chest thrusts.
9. Suction devices: "unable to make a recommendation for or against".
10. Aftercare for the child: not stated in the paediatric FBAO text read. Aftercare is in SUP-02 (first aid chapter).

### SUP-02 ERC Guidelines 2025: First Aid (full text)

- URL: https://doi.org/10.1016/j.resuscitation.2025.110752 (HTTP 403). Read at the Lirias KU Leuven repository PDF https://lirias.kuleuven.be/retrieve/f38482b2-c212-4a30-88fe-f999cc5f5516 (29 pages, HTTP 200)
- Issuer: ERC (Djarv, Rogers, Semeraro et al.). Resuscitation vol. 215, 110752, 2025. Supranational, English, professional. Ages: mostly adult. Children are referred to SUP-01.

Adult choking steps (box in the chapter):

1. "Suspect choking if a person is suddenly unable to speak or cough, particularly if eating. Ask the person: Are you choking? Encourage the person to cough."
2. "If the person is unable to cough or the cough becomes ineffective, give up to 5 back blows." Heel of the hand between the shoulder blades, lean the person forward, stand behind.
3. "If back blows are ineffective, give up to 5 abdominal thrusts": stand behind, both arms around the upper abdomen, fist between navel and ribcage, "pull sharply inwards and upwards".
4. "continue alternating 5 back blows with 5 abdominal thrusts until choking is relieved, or the person becomes unresponsive."
5. "Call your emergency number (112)." (listed after the alternating step in the box)
6. "Do NOT use blind finger sweeps to try and remove a foreign body from the mouth or airway." Rationale text: "Only attempt a finger sweep when an obstruction can be clearly seen in the mouth."
7. "If the person becomes unresponsive, start CPR." Rationale: "chest compressions must be initiated in accordance with standard BLS and CPR continued until the person recovers or emergency services arrive ... chest compressions generate higher airway pressures than abdominal thrusts".
8. Aftercare: "Any person successfully treated for choking with abdominal thrusts or chest compressions should be evaluated by a healthcare practitioner since complications and injuries may occur." Also reports of injury after back blows and suction devices.
9. Evidence quotes: "Compared with back blows, abdominal thrusts and chest thrusts or chest compressions as a first intervention are associated with decreased odds of FBAO relief and more reports of intervention-associated injuries". "In a 2024 cohort study, only 16 % of responders reported alternating techniques". "We have not identified any studies on a person being alone when choking and therefore lack data". Suction devices: no recommendation either way.
10. The chapter states that choking in children is described in the ERC 2025 Paediatric Life Support guideline (SUP-01).

### SUP-03 ERC Guidelines 2025 on Resuscitation for Everyone (lay booklet)

- URL: https://www.erc.edu/media/p5ymaeej/gl2025_layperson_book_ipdf-v11-e.pdf (HTTP 200 at `www.erc.edu`; the same path on `cprguidelines.eu` returns an HTML shell). 66 pages.
- Issuer: ERC. Supranational, English. Type: professional (lay summary of the 2025 guidelines). Published 2025.

Adult BLS ("Check, Call, CPR"):

- Unresponsive and not breathing normally. "Agonal breathing" (gasping, snorting) "is not breathing". Call 112 "quickly immediately, then turn on the speaker". Compressions "100 to 120 chest compressions per minute ... each compression must push the chest down 5 to 6 cm". "30 compressions followed by 2 breaths". If unwilling to give breaths, "chest compressions alone at a rate of at least 100 per minute is an acceptable approach".

Paediatric (ages 0 to 18):

- Triage with Behaviour, Breathing, Body colour. "CALL (in Europe 112 ...)": "If you are alone, make the call, put in speaker mode and place the phone near to you."
- "When rescuing a child, the operator will direct the rescuer to start by immediately performing five rescue breaths. (This is different from CPR on adults.) The untrained rescuer should then begin performing CPR with a ratio of 30 compressions to two rescue breaths."
- Infant: "two-thumb encircling technique". Child 1 to 12: "one- or two-handed compressions, depending on body size". Adolescent 13 to 18: two hands, "when in doubt, use directions for adults". Lower half of the sternum.
- No depth is given in the lay booklet for children.
- AED: paediatric mode for under 25 kg (about 8 years).

First aid, choking: "If suspected choking, encourage coughing, give back blows and abdominal thrusts as shown in the figure below. If at any point ... they become unresponsive with no or abnormal breathing, start CPR immediately. These chest compressions can create high levels of airway pressures that may dislodge the obstruction." The step figure is an image and was not readable. No infant choking text. Drowning: "promptly deliver 5 rescue breaths and then start standard CPR".

### SUP-04 ERC Guidelines 2021: Paediatric Life Support (full text)

- URL: https://doi.org/10.1016/j.resuscitation.2021.02.015 (HTTP 403 for scripted clients). Read at https://dipot.ulb.ac.be/dspace/bitstream/2013/322521/1/elsevier_306165.pdf (ULB repository, 62 pages, HTTP 200)
- Issuer: ERC (Van de Voorde, Turner, Djakow et al.). Resuscitation 161 (2021) 327 to 387. Supranational, English, professional. Ages 0 to 18 (newborn at birth excluded).

Steps read:

1. Unresponsive and absent or abnormal breathing: "give five initial rescue breaths". Infant neutral head, older child head tilt. 1 second breath. "Do not perform a blind finger sweep". Up to five attempts to get effective breaths, then compressions.
2. "If there is only one rescuer, with a mobile phone, he or she should call help first (and activate the speaker function) immediately after the initial rescue breaths ... If no phone is readily available perform 1 min of CPR before leaving the child."
3. "Immediately proceed with 15 chest compressions" (2021 wording). Rate "100 to 120 per minute for both infants and children". Depth "at least one third of the anterior-posterior dimension ... never be deeper than the adult 6 cm limit". Infants: "Preferably use a two-thumb encircling technique ... Single rescuers might alternatively use a two-finger technique." Children over 1: one or two hands.
4. "After 15 compressions, 2 rescue breaths should follow and then alternating (15:2 duty cycle)." Lay people: "Rescuers only trained in adult BLS ... should follow the adult CPR algorithm ... they should consider giving 5 initial rescue breaths". Dispatcher assisted: "To decrease the number of switches, a 30:2 duty cycle might be preferable. If bystanders cannot provide rescue breaths, they should proceed with chest compressions only."
5. FBAO: effective cough, no manoeuvre. Ineffective cough: "A second rescuer should call EMS ... A single trained rescuer should first proceed with rescue manoeuvres". Conscious but ineffective cough: "give back blows. If back blows do not relieve the FBAO, give chest thrusts to infants or abdominal thrusts to children." Continue the sequence. "The aim is to relieve the obstruction with each thrust rather than to give many of them." Aftercare: "If there is any doubt or if the victim was treated with abdominal thrusts, urgent medical follow up is mandatory." Becomes unconscious: continue per paediatric BLS (5 breaths first).
6. AED: use a paediatric attenuator below 8 years if available, else standard AED.

### SUP-05 ERC Guidelines 2021: Basic Life Support (full text, adult)

- URL: https://doi.org/10.1016/j.resuscitation.2021.02.009. Read at https://zenodo.org/records/14475279 (fulltext.pdf, HTTP 200). Issuer ERC (Olasveengen, Semeraro et al.). Resuscitation 161 (2021) 98 to 114. Supranational, English, professional. Age: adult.
- Compressions "at least 5 cm but not more than 6 cm", "100 to 120 per minute", "Alternate between providing 30 compressions and 2 rescue breaths", compressions only if unable to ventilate. A lone bystander with a mobile phone "should dial the EMS number, activate the speaker ... and immediately start CPR assisted by the dispatcher."
- FBAO: "If the cough becomes ineffective, give up to 5 back blows ... If back blows are ineffective, give up to 5 abdominal thrusts ... continue alternating 5 back blows with 5 abdominal thrusts until it is relieved, or the victim becomes unconscious. If the victim becomes unconscious, start CPR." "Attempt a finger sweep only when an obstruction can be clearly seen in the mouth." Aftercare: persistent cough, difficulty swallowing or a foreign body sensation need a medical opinion. "Approximately 50% of episodes of FBAO are not relieved by a single technique."

### SUP-06 ERC Guidelines 2021: First Aid (full text)

- URL: https://doi.org/10.1016/j.resuscitation.2021.02.013. Read at https://lirias.kuleuven.be/retrieve/497d2454-30cf-4c7f-8bf7-078181148ab9 (21 pages). Issuer ERC. English, professional.
- The 2021 First Aid chapter does not contain choking or foreign body airway obstruction text (the string search returned nothing). Choking was added to the first aid chapter in 2025 (SUP-02 lists choking as "Not included" in 2021 in its change table). Recorded as reference only.

### SUP-07 ERC Guidelines 2025: Adult Basic Life Support (abstract only)

- URL: https://doi.org/10.1016/j.resuscitation.2025.110771 (HTTP 403); abstract read via Europe PMC (PMID 41117574). Issuer ERC. English. Topics listed: recognition, alerting emergency services, compressions, rescue breaths, AED, safety.
- Full text unreadable. The lay booklet (SUP-03) was used for the adult numbers (5 to 6 cm, 100 to 120 per minute, 30:2). Open question below.

### SUP-08 ILCOR 2025 CoSTR: First Aid, Pediatric Life Support, Basic Life Support (abstracts only)

- URLs (DOIs): https://doi.org/10.1161/cir.0000000000001358 (First Aid), https://doi.org/10.1161/cir.0000000000001362 (Pediatric Life Support), https://doi.org/10.1161/cir.0000000000001364 (Basic Life Support), https://doi.org/10.1016/j.resuscitation.2025.110813 (Pediatric LS in Resuscitation). Publisher pages HTTP 403. `costr.ilcor.org` returns HTTP 503. Abstracts read via Europe PMC.
- Issuer: International Liaison Committee on Resuscitation (with AHA and ERC). English. Type: professional (consensus). October 2025.
- From the abstracts: the Pediatric Life Support chapter has "39 questions". The Basic Life Support chapter reviewed "chest compression and ventilation ratios", "starting cardiopulmonary resuscitation with compressions or airway and breathing", "chest compression-only cardiopulmonary resuscitation", and "durations of cardiopulmonary resuscitation cycles". The First Aid chapter lists new reviews (postpartum haemorrhage, injury from compressions in non cardiac arrest, jellyfish). The abstracts contain no recommendation text.
- ILCOR positions as restated in the ERC 2025 texts read (SUP-01, SUP-02): the ERC guidelines are "informed by the 2020 ILCOR systematic review and ILCOR 2025 evidence update". ILCOR made no recommendation for or against suction devices. The ILCOR CoSTR on compression to ventilation ratios "addressed adult resuscitation and did not make any recommendation for children" (ERC 2025 PLS, rationale text). ILCOR age related absolute compression depths "of 4 cm and 5 cm" are described by the ERC as approximations.

### SUP-09 MOCHI registry (back blows and abdominal thrusts, adults)

- URL: https://doi.org/10.1016/j.resplu.2025.101016 (PMC12270737, open access). Abstract read via Europe PMC. Resuscitation Plus 2025. Observational study at 25 hospitals in Japan, 407 patients aged 18 or older, median age 81.
- Result quoted: "Back blows were also associated with higher survival (adjusted HR 0.52 ...), while abdominal thrusts were not". Supporting evidence only, adults. No children.

### SUP-10 WHO fact sheets and emergency care pages

- URLs: https://www.who.int/news-room/fact-sheets/detail/injuries-and-violence (HTTP 200, page dated 19 June 2024), https://www.who.int/news-room/fact-sheets/detail/drowning (HTTP 200), https://www.who.int/health-topics/emergency-care (HTTP 200).
- Issuer: World Health Organization. Supranational. English. Type: government/intergovernmental.
- Findings: no choking first aid steps, no back blow or thrust guidance, and no CPR numbers in any of these three pages (string search for choking, CPR and resuscitation steps found only a reference to "resuscitation training" in the drowning guidance title and general emergency care text). WHO "child-injury-and-violence" fact sheet URL returned HTTP 404. A WHO page search for "choking" returned an empty page.
- Not usable for steps. Reference only. WHO "Basic Emergency Care" course material was not found at the URL tried (HTTP 404).

---

## Unreachable or incomplete

| Source                                                                   | Result                                                                                                                            |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| resuscitationjournal.com, sciencedirect.com (ERC 2021 and 2025 articles) | HTTP 403 Cloudflare bot check, also in a headless browser. Full text obtained from repositories instead (SUP-01 to SUP-06).       |
| ERC Guidelines 2025 Adult Basic Life Support full text                   | Not found in an open repository. Only abstract and the lay booklet (SUP-03) read.                                                 |
| ERC Guidelines 2025 Executive Summary, Special Circumstances             | Not read (abstract only). Not needed for this scope.                                                                              |
| cprguidelines.eu (www host)                                              | HTTP 526 (certificate error). The bare host works but serves a JavaScript shell that links to the same booklet and journal pages. |
| ILCOR CoSTR full text (Circulation, Resuscitation) and costr.ilcor.org   | HTTP 403 and 503. Abstract level only (SUP-08).                                                                                   |
| AHA 2025 Parts 6 and 7 (Circulation), AHA 2020 Part 4                    | HTTP 403. See us.md for the AHA Highlights PDFs and newsroom pages that could be read.                                            |
| WHO choking or CPR guidance                                              | None exists on the pages checked.                                                                                                 |

---

## Side by side: ERC 2021 versus ERC 2025 versus AHA 2025 (as read)

| Topic                        | ERC 2021 (PLS)                                                     | ERC 2025 (PLS and lay booklet)                                                                                    | AHA 2025 (Highlights, see us.md)                           |
| ---------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Conscious infant choking     | back blows then chest thrusts                                      | up to 5 back blows then up to 5 chest thrusts (two thumb encircling), alternate                                   | 5 back blows then 5 chest thrusts (heel of 1 hand)         |
| Conscious child choking      | back blows then abdominal thrusts (children)                       | up to 5 back blows then up to 5 abdominal thrusts, alternate                                                      | 5 back blows then 5 abdominal thrusts, alternate           |
| Adolescent and adult choking | up to 5 back blows, up to 5 abdominal thrusts, alternate (BLS)     | same (first aid chapter)                                                                                          | same, chest thrusts if pregnant or cannot encircle abdomen |
| Finger sweep                 | not blind; only if visible                                         | not blind; "a single sweep" if clearly visible                                                                    | check for visible object before breaths                    |
| Unconscious choking          | PBLS algorithm (5 breaths first)                                   | "five rescue breaths as soon as the child becomes unconscious" (children). Adult: start CPR                       | start with compressions, check mouth before breaths        |
| Initial rescue breaths       | 5                                                                  | 5 (children, untrained and trained). Adult lay: none, compressions                                                | not stated in Highlights                                   |
| Ratio, untrained lay         | 30:2 might be preferable when dispatcher guides                    | 30:2 with 5 initial breaths (dispatcher assisted); 30:2 otherwise                                                 | 30:2 (adult chapter)                                       |
| Ratio, trained PBLS          | 15:2                                                               | 15:2 if ERC PBLS course trained, otherwise 30:2                                                                   | not stated in Highlights                                   |
| Compression depth, child     | at least 1/3 AP dimension, max 6 cm                                | at least 1/3 AP dimension, max 6 cm, adolescent 5 to 6 cm                                                         | not stated in Highlights                                   |
| Rate                         | 100 to 120 per minute                                              | 100 to 120 per minute                                                                                             | not stated in Highlights                                   |
| Infant technique             | two thumb preferred, two fingers allowed for single rescuer        | two thumb encircling only                                                                                         | two thumbs or heel of 1 hand; two fingers dropped          |
| Call timing                  | lone rescuer with phone: call after 5 breaths; no phone: 1 min CPR | EMS first, speaker on; no phone: 1 min CPR; choking: call "as soon as possible", "at the latest" when unconscious | not stated in Highlights ("early activation")              |

---

## Agreements

1. Coughing effectively: encourage coughing and do not intervene (ERC 2021 and 2025, AHA text read, US sources in us.md).
2. Severe choking, all ages: start with back blows. ERC 2025 and AHA 2025 now agree on alternating back blows with abdominal thrusts (children, adolescents, adults) and with chest thrusts (infants). Abdominal thrusts are not used in infants.
3. Up to or exactly five blows and five thrusts per round, alternating until relief or unresponsive (ERC says "up to 5", AHA says "5").
4. No blind finger sweep. Remove only a clearly visible object (ERC 2021 and 2025, AHA, MedlinePlus).
5. Unconscious choking: CPR with compressions that may relieve the obstruction (ERC adult text, AHA).
6. Compression rate 100 to 120 per minute and complete recoil (ERC 2021 and 2025, MedlinePlus, Red Cross).
7. Compression depth is about one third of chest depth. ERC gives "at least one third" with a 6 cm maximum. US sources give about 1.5 in for infants and 2 in for children.
8. Infant compression: two thumb encircling hands. ERC 2025 and AHA 2025 both moved away from two fingers.
9. Dispatcher assisted CPR: call first, speaker on, follow the dispatcher (ERC 2021 and 2025, AHA 2025 "early activation", Red Cross).
10. Any person treated with first aid for choking should see a healthcare practitioner (ERC 2025 First Aid, ERC 2021 PLS, MedlinePlus, Cleveland Clinic).
11. Adolescents who look like adults get adult technique (ERC 2025 and 2021). US sources say "adult" from 8 (Sacramento) or puberty (MedlinePlus).

## Discrepancies

1. Initial rescue breaths for children: ERC says 5 initial breaths in every pediatric algorithm and for dispatcher assisted lay CPR. US sources read (Sacramento, MedlinePlus, Red Cross) start with compressions, or 2 breaths (Sacramento).
2. Ratio for lay rescuers: ERC 2025 says 30:2 for untrained or adult-BLS-trained, 15:2 only for ERC PBLS-trained. MedlinePlus (US) says 15:2 for two rescuers regardless of training. Red Cross and Sacramento: 30:2 only.
3. Call timing: ERC says call EMS immediately, speaker on, and CPR for 1 minute only if there is no phone. US sources read give about 2 minutes of CPR before calling when alone with an infant or child (Sacramento, MedlinePlus) while the Red Cross says call first for children.
4. Depth for children: ERC "at least one third AP dimension, max 6 cm" versus fixed "about 2 inches" (US). Infants: 1.5 in (US) versus "at least one third" (ERC). ERC says fixed 4 cm and 5 cm values "can only be approximations".
5. Child age cutoffs: ERC child 1 to 12, adolescent 13 to 18; US sources cut at 8 or at puberty.
6. First aid unconscious choking breath order: MedlinePlus 000051 gives 2 breaths first. ERC adult text says start compressions; paediatric text says 5 breaths first, as in any unresponsive child.
7. Compression pause limit: ERC 2025 PLS recommends minimising pauses "(<5 s)"; US sources say "less than 10 seconds".
8. Infant chest thrusts: ERC says "compressing the sternum more sharply" using thumbs encircling; AHA 2025 says heel of 1 hand. No source read gives a depth.
9. Alternating versus single technique: ERC cites a 2024 cohort in which "only 16 %" of responders alternated; both ERC and AHA still teach alternating.
10. Compressions in the lay booklet adult: "at least 100 per minute" for compression only, versus 100 to 120 elsewhere.
11. ERC 2021 allowed a lone PBLS rescuer to use two fingers for infants. ERC 2025 recommends two thumbs.

## Open medical questions

1. ERC 2025 adult BLS full text was not read. Confirm depth, rate, and call timing in the adult chapter (the lay booklet gives 5 to 6 cm, 100 to 120 per minute, 30:2).
2. ILCOR 2025 CoSTR statements on FBAO and paediatric BLS were not read. Confirm treatment recommendations, certainty ratings and justification.
3. Should a lay app teach 5 initial breaths for children (ERC) or compressions first (US)? What is best for an untrained parent on a phone?
4. Should the app use 30:2 only for lay users, with 15:2 left out (ERC says 15:2 only after PBLS training)?
5. How should the app word "call first" for a lone rescuer: speaker phone while starting CPR, with 1 minute of CPR only when no phone is available (ERC)?
6. Age cutoffs for the app: infant under 1, child 1 to 12, adolescent 13 to 18 (ERC), or adult from 8 or puberty (US)? What do we show for 8 to 18?
7. The ERC lay booklet choking figure (image) could not be read. Confirm any infant and child choking details shown in it.
8. Pending clinician review of any step taken from these sources.
