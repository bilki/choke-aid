# Research notes: United Kingdom

Part B of FEAT-002 (phase 2). Scope: choking (conscious and unconscious) and CPR for ages 0 to 18, lay rescuers.

All pages below were fetched for real on **2026-12-31** (the sandbox date, the same "accessed" convention as the US and supranational notes). Nothing here comes from memory. Pages that could not be read are listed in "Unreachable or empty sources" with the reason.

Pending clinician review: this file is research input only. It is not medical advice and has not been reviewed by a clinician.

## How sources were fetched

- `curl` with a browser user agent, HTML to text, for British Red Cross (BRC), NHS, St John Ambulance (SJA), Resuscitation Council UK (RCUK), British Heart Foundation (BHF), ROSPA.
- A headless browser (Playwright) was used only to read pages that render client side (NHS inform, St Andrew's First Aid, NICE). No bot check was bypassed. Where a site returned a bot or access block (NICE CKS 403), the source is recorded as unreachable.
- Several user supplied or expected URLs return the wrong thing today. The three BRC choking URLs supplied by the project owner resolve (HTTP 200). `nhs.uk/conditions/first-aid/*` pages (CPR, choking) now return HTTP 301 to St John Ambulance, so the NHS adult choking and CPR content is SJA content. The NHS baby and child pages live under `nhs.uk/baby/first-aid-and-safety/first-aid/`.
- The RCUK 2021 guideline URLs, and the older `resus.org.uk/public-resource/how-we-save-lives/...` paths, return 404 or 403. The 2025 guideline pages (`/professional-library/2025-resuscitation-guidelines/...`) and `/public-resource/how-do-cpr` are live. The RCUK 2025 paediatric guideline page reproduces the ERC 2025 text (see supranational.md).
- The BRC pages guessed as `baby-cpr`, `child-cpr` and `learn-first-aid/cpr` return 404. The BRC CPR equivalents are the "unresponsive and not breathing" pages (UK-04 to UK-06).

## Age band definitions used in UK sources

| Source               | Baby / infant                                                              | Child                                                                                         | Adult / older                                                                                |
| -------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| BRC choking          | "baby (one year and under)"; "Babies under one year old" in the adult page | "child (1 year to puberty)"                                                                   | "adult" (no age); adult page: "Help children more than a year old in the same way as adults" |
| BRC unresponsive     | "baby (1 year and under)"                                                  | "child (1 year to puberty)"; AED pads: "one to eight years old" paediatric pads               | adult (no age)                                                                               |
| NHS (baby section)   | "babies under 1 year old"                                                  | "children over 1 year"; "aged from 1 to 5" are the main choking group                         | not covered on those pages                                                                   |
| SJA                  | "under one year old"                                                       | child (no upper age); AED: larger child "more than 25kg in weight (about eight years of age)" | adult                                                                                        |
| RCUK 2025 / ERC 2025 | "infants"; "a baby (aged 0-12 months)"                                     | "a child (aged 1-18)"; "Paediatric patients are defined as persons aged 0-18"                 | adult; "adolescents" use the adult depth                                                     |
| BHF                  | "a baby is under 1 year old"                                               | "A child is 1 to 18 years old"                                                                | adult. "If in doubt between a child or an adult, refer to the adult CPR steps."              |
| ROSPA                | "first year of life" (prevention only)                                     | no bands                                                                                      | n/a                                                                                          |

Coverage: UK sources give a full 0 to 18 split only in the RCUK and BHF CPR pages (baby 0 to 12 months, child 1 to 18). BRC and NHS define "child" as 1 year to puberty and do not say which age counts as puberty. SJA gives no upper age for "child" but uses about 8 years or 25 kg for AED pad choice. Gap flagged: the choking steps for "child" and "adult" are identical in BRC, SJA and RCUK, so an 8 to 18 band needs no separate technique in UK sources, but only the RCUK/ERC text says "children and adolescents" explicitly for choking.

---

## Sources

### UK-01 British Red Cross: First aid for a child who is choking (user supplied)

- URL: https://www.redcross.org.uk/first-aid/learn-first-aid-for-babies-and-children/choking-child (HTTP 200)
- Issuer: British Red Cross (charity, UK)
- Country: UK. Language: English. Type: NGO
- Accessed: 2026-12-31. Age band: child "1 year to puberty". No review date on the page.

Conscious child choking:

1. Signs: "A child who is choking may be clutching at their chest or neck and won't be able to speak, breathe or cough."
2. "Give up to five back blows." "Hit them firmly on their back between the shoulder blades."
3. "Give up to five abdominal thrusts": "hold the child around the waist and pull inwards and upwards above their belly button."
4. "Call 999 if the blockage does not dislodge." "Continue with cycles of back blows and abdominal thrusts until the blockage dislodges, help arrives or the child becomes unresponsive. If you can't call 999, get someone else to do it."

Details from the FAQ:

- Force: "change the force of the back blows depending on the size of the child. Be much gentler with a smaller child".
- Finger sweep: "Do not put your fingers into their mouth if you cannot see an object." If an object is clearly visible and can be plucked out safely with fingertips, "you could do so".
- No water or food. Do not hold the child upside down.
- Blockage that goes into the lung: "can be dealt with in hospital."
- Unresponsive: link to the unresponsive and not breathing page (UK-05).
- Aftercare: no explicit "see a doctor" statement on this page.

Call timing: after the first back blow and thrust cycle fails (step 3). Not before.

### UK-02 British Red Cross: Adult first aid for someone who is choking (user supplied)

- URL: https://www.redcross.org.uk/first-aid/learn-first-aid/choking (HTTP 200)
- Issuer: British Red Cross. Country: UK. Language: English. Type: NGO
- Accessed: 2026-12-31. Age band: adult; also states "Help children more than a year old in the same way as adults."

Steps:

1. "Encourage them to cough."
2. "Bend them forwards and give up to 5 back blows" "with the heel of your hand between the shoulder blades."
3. "give up to 5 abdominal thrusts: hold around the waist and pull inwards and upwards above their belly button."
4. "If they are still choking call 999." "Repeat the steps until they can breathe again or until help arrives."

Other: abdominal thrusts "Don't do this on a child under a year old." Unresponsive: "Support them, lowering them gently to the ground and treat them as someone who is unresponsive and not breathing." Babies: held face down along the thigh, up to five back blows. No finger sweep guidance on this page. No aftercare statement.

### UK-03 British Red Cross: First aid for a baby who is choking (user supplied)

- URL: https://www.redcross.org.uk/first-aid/learn-first-aid-for-babies-and-children/choking-baby (HTTP 200)
- Issuer: British Red Cross. Country: UK. Language: English. Type: NGO
- Accessed: 2026-12-31. Age band: baby "one and under" (the page text says "1 year and under" and elsewhere "under one year old").

Conscious baby choking:

1. Signs: "A baby who is choking won't be able to cry, make noise, cough or breathe."
2. Step 1: "Hold the baby face-down along your thigh with their head lower than their bottom. Hit them firmly on their back between the shoulder blades up to five times." "Support their head".
3. Step 2: "give up to five chest thrusts: turn the baby over so they are facing upwards. Place two fingers in the middle of their chest just below the nipples. Push sharply downwards up to five times."
4. Step 3: "If they are still choking call 999." "Repeat the steps until they can breathe again or help arrives."

FAQ: "No, don't squeeze a baby's tummy" (no abdominal thrusts). Force depends on baby size. Do not use fingers unless the object is clearly visible and can be plucked out with fingertips. Do not hold upside down. Unresponsive: link to baby unresponsive and not breathing (UK-04). No aftercare statement.

Note: baby band boundary wording is inconsistent inside BRC ("1 year and under" versus "under one year old").

### UK-04 British Red Cross: Baby unresponsive and not breathing (CPR)

- URL: https://www.redcross.org.uk/first-aid/learn-first-aid-for-babies-and-children/unresponsive-and-not-breathing-baby (HTTP 200)
- Issuer: British Red Cross. Country: UK. Language: English. Type: NGO
- Accessed: 2026-12-31. Age band: baby "1 year and under".

Steps:

1. Unresponsive: "does not respond when you call them or tap their foot". "Shout for help."
2. Check breathing: "Tilt their head back slightly", look, listen, feel. (No time limit stated on this page.)
3. "If they are not breathing, tell someone to call 999. If you are on your own, call 999 after you've spent one minute giving them rescue breaths and chest compressions."
4. "Give five rescue breaths": seal mouth over mouth and nose.
5. "Give 30 chest compressions: push firmly in the middle of their chest with two fingers so that the chest goes inward".
6. "Give two rescue breaths. Continue with cycles of 30 chest compressions and two rescue breaths until help arrives."

Not stated: compression depth in cm, rate, two-thumb technique. Rescue breaths optional: "If you can't give rescue breaths for any reason, just give chest compressions." Rib fracture risk "is small". The page says it is better to top up oxygen before calling 999 when alone. This is the old two-finger technique and "1 minute then call" rule.

### UK-05 British Red Cross: Child unresponsive and not breathing (CPR)

- URL: https://www.redcross.org.uk/first-aid/learn-first-aid-for-babies-and-children/unresponsive-not-breathing-child (HTTP 200)
- Issuer: British Red Cross. Country: UK. Language: English. Type: NGO
- Accessed: 2026-12-31. Age band: child "1 year to puberty".

Steps:

1. Check breathing, "no more than ten seconds". Head tilt, look, listen, feel.
2. "If they are not breathing, tell someone to call 999. If you are on your own, call 999 after you've spent one minute giving them rescue breaths and chest compressions."
3. "Give five rescue breaths": pinch nose, seal mouth, blow five times.
4. "Give 30 chest compressions by pushing firmly in the middle of their chest up and down with one hand. Push the chest hard and fast at a regular rate of 2 pushes per second." "you may need to use two hands" if rescuer small or child large.
5. "Give two rescue breaths." Continue 30:2 until help arrives.

AED: usable "on children over a year old"; "If the child is one to eight years old, use paediatric pads". Depth in cm not given. Rescue breaths optional.

### UK-06 British Red Cross: Adult unresponsive and not breathing (CPR)

- URL: https://www.redcross.org.uk/first-aid/learn-first-aid/unresponsive-and-not-breathing (HTTP 200)
- Issuer: British Red Cross. Country: UK. Language: English. Type: NGO
- Accessed: 2026-12-31. Age band: adult; has an FAQ on adjusting for child and baby.

Steps: check breathing by head tilt, look, listen, feel. "If they are not breathing, call 999." "Give chest compressions" "hard and fast at a rate of 2 pushes per second." Hands-only is the main instruction. "If you are on your own, call 999 before you start chest compressions." Rescue breaths: "If you feel able to", 2 breaths after about 30 pushes. Drowning: "alternate two rescue breaths with 30 chest compressions". "For a child over one, use only one hand to do chest compressions. For a baby under a year old, use two fingers." Swap rescuers "every minute or two". Gasping: "usually a sign that their heart is not working properly and you should start chest compressions."

Not stated: depth in cm.

Also read: baby unresponsive and breathing page (https://www.redcross.org.uk/first-aid/learn-first-aid-for-babies-and-children/unresponsive-and-breathing-baby, HTTP 200): check breathing no longer than ten seconds, hold on side with head tilted back and "lower than their bottom", call 999 as soon as possible. Not used for steps beyond this.

### UK-07 NHS: How to stop a child from choking (nhs.uk, baby section)

- URL: https://www.nhs.uk/baby/first-aid-and-safety/first-aid/how-to-stop-a-child-from-choking/ (HTTP 200)
- Issuer: NHS England (nhs.uk). Country: UK (England). Language: English. Type: government
- Accessed: 2026-12-31. Page last reviewed 28 October 2024, next review due 28 October 2027. Age bands: "babies under 1 year", "children over 1 year".

Conscious:

1. "If you can see the object, try to remove it. Don't poke blindly or repeatedly with your fingers."
2. "If your child's coughing loudly, encourage them to carry on coughing".
3. If cough "isn't effective (it's silent or they can't breathe in properly), shout for help immediately and decide whether they're still conscious."
4. Baby under 1: lay face down along thigh or forearm, support head and neck, "give up to 5 sharp back blows with the heel of your hand in the middle of your baby's back between their shoulder blades", check between each blow.
5. Child over 1: small child face down on lap like a baby; otherwise "support your child in a forward-leaning position and give 5 back blows from behind".
6. If back blows fail: baby, lay face up along thighs with the head "lower than their feet", "place 2 fingers in the middle of their chest just below the nipple line", "up to 5 sharp chest thrusts". Child over 1: stand or kneel behind, fist "between the navel and ribs", "pull sharply inwards and upwards", up to 5 times, "don't apply pressure to the lower ribcage".
7. "You may need to use more than 1 method... It doesn't matter which order you do them in." Keep trying each method.
8. "Call 999 if the blockage doesn't come out after trying back blows and either chest or abdominal thrusts. Keep trying this cycle until help arrives." Also "call out or send for help, if you're still on your own" and "don't leave the child".
9. Aftercare: "Even if the object has come out, get medical help."

Unconscious: "put them on a firm, flat surface and shout for help", "call 999, putting the phone on speakerphone", "open the child's mouth and if the object is clearly visible and you can grasp it easily, remove it", "start cardiopulmonary resuscitation (CPR)".

### UK-08 NHS: How to resuscitate a child (nhs.uk, baby section)

- URL: https://www.nhs.uk/baby/first-aid-and-safety/first-aid/how-to-resuscitate-a-child/ (HTTP 200)
- Issuer: NHS England. Country: UK (England). Language: English. Type: government
- Accessed: 2026-12-31. Page last reviewed 21 May 2026, next review due 21 May 2029. Age bands: "infants (babies under 1 year old) and children"; techniques split at 1 year.

Steps:

1. Check safety. Tap arm, "Are you alright?"
2. No response: "Call 999, or ask someone else to call." Turn on back. Under 1: head neutral, lift chin. Over 1: head tilt chin lift.
3. Look, listen, feel "no more than 10 seconds". "Gasping breaths should not be considered to be normal breathing."
4. Not breathing normally: remove obvious obstruction "if easy to do so", "Give 5 initial rescue breaths" (about 1 second each). Baby: mouth over mouth and nose. Child: pinch nose.
5. If breaths will not go in: "Open the child's mouth and remove any visible obstruction. Do not poke your fingers or any object into the mouth." Up to 5 attempts, then compressions.
6. "Look for signs of life". None: "Start chest compressions immediately", "2 breaths after every 30 compressions".
7. Depth: "Push down 4cm (for a baby or infant) or 5cm (a child), which is approximately one-third of the chest depth." Rate "100 to 120 compressions a minute". Landmark: "1 finger's width above" where the lowest ribs join.
8. Baby: "tips of 2 fingers, do not use the whole hand or both hands." Child: "heel of 1 hand over the lower third of the breastbone", two hands if large child or small rescuer.
9. Alone and no response to calls for help: "continue resuscitation for about 1 minute before trying to get help".
10. Continue until signs of life or qualified help arrives; recovery position if breathing.

Note: this NHS page keeps the two-finger infant technique and the 2021 style (1 minute then call). It does not give the 15:2 option.

### UK-09 NHS CPR and first aid pages that redirect to St John Ambulance

- URLs: https://www.nhs.uk/conditions/first-aid/cpr/ and https://www.nhs.uk/conditions/first-aid/ (HTTP 301 to https://www.sja.org.uk/first-aid-advice/cpr/ and https://www.sja.org.uk/first-aid-advice/). The guessed `choking-adults-and-children`, `choking-babies`, `cpr-for-children`, `cpr-for-babies` paths return 404.
- Issuer: NHS England (redirecting to St John Ambulance). Accessed: 2026-12-31. Status: no separate NHS content. Used through UK-10 to UK-15.

### UK-10 St John Ambulance: Choking (adult)

- URL: https://www.sja.org.uk/first-aid-advice/choking/ (HTTP 200)
- Issuer: St John Ambulance (England, charity). Country: UK. Language: English. Type: NGO (NHS links to SJA for adult first aid)
- Accessed: 2026-12-31. Clinically reviewed 28/04/2025. Age band: adult (the child page is separate).

Steps: ask "are you choking?"; "Cough it out"; "Hit it out": lean forward, "give five sharp back blows" with heel of hand, "After each back blow, check to see if there's anything in their mouth"; "Squeeze it out": five abdominal thrusts, fist "between their belly button and the bottom of their chest", "check their mouth again after each thrust"; "If the blockage has not cleared, call 999 or 112 for emergency help straight away. Repeat five back blows and five abdominal thrusts until help arrives". If unresponsive "prepare to start adult CPR". Calls 999 only after back blows and thrusts have failed.

### UK-11 St John Ambulance: Choking baby (under one year)

- URL: https://www.sja.org.uk/first-aid-advice/baby-choking/ (HTTP 200)
- Issuer: St John Ambulance. Language: English. Type: NGO
- Accessed: 2026-12-31. Clinically reviewed 05/10/2026. Age band: "under one year old".

Steps: baby cannot "breathe, cry, or cough"; "Lay the baby face down along your thigh and support their head", "up to five back blows between the shoulder blades". Then "up to five chest thrusts": "Turn the infant onto their back", "Place both thumbs on the breastbone one finger's breadth below the nipple line, with the fingers encircling the baby's chest, and push sharply with a downwards motion." "Call 999 or 112 for emergency help if the obstruction hasn't cleared. Take the baby with you to make the call." Repeat. Unresponsive: primary survey (DRABC) and baby CPR. Aftercare: "All babies who have received chest thrusts should be seen in hospital."

Note: SJA infant chest thrusts use the two-thumb encircling technique. BRC and NHS use two fingers.

### UK-12 St John Ambulance: Choking child

- URL: https://www.sja.org.uk/first-aid-advice/child-choking/ (HTTP 200)
- Issuer: St John Ambulance. Language: English. Type: NGO
- Accessed: 2026-12-31. Clinically reviewed 28/04/2025. Age band: child (no ages).

Steps: ask "are you choking?"; encourage coughing and "remove any obvious obstruction from their mouth"; "five sharp back blows" leaning forward; "After each back blow, check their mouth and pick out any obvious obstruction." "Do not sweep the mouth as this could push the object further down the throat." Then "five abdominal thrusts" with fist "between their belly button and the bottom of their chest"; check mouth after every thrust. "If the blockage has not cleared, call 999 or 112". Unresponsive: DRABC and child CPR. Aftercare: "All children who have received abdominal thrusts should be seen in hospital, even if the obstruction has cleared."

### UK-13 St John Ambulance: How to do CPR (adult)

- URL: https://www.sja.org.uk/first-aid-advice/cpr/ (HTTP 200, also reached from nhs.uk/conditions/first-aid/cpr/)
- Issuer: St John Ambulance. Language: English. Type: NGO
- Accessed: 2026-12-31. Clinically reviewed 18/09/2026. Age band: adult.

Steps: "call 999 or 112 ... or put your phone on hands-free"; look, listen, feel "for up to 10 seconds"; ignore "occasional, irregular gasps". Compressions: heel of hand on the middle of the chest, "press down hard, to a depth of about five-six centimetres", "100 to 120 per minute". "If you are trained to do so, after 30 compressions, provide two rescue breaths. If you are unable or unwilling ... give continuous chest compressions." 30:2 until help arrives, the person breathes normally, exhaustion or the AED says stop. Swap "every one to two minutes". "If you are on your own do not leave the patient to look for a defibrillator yourself."

### UK-14 St John Ambulance: How to do baby CPR (under one year)

- URL: https://www.sja.org.uk/first-aid-advice/baby-cpr/ (HTTP 200)
- Issuer: St John Ambulance. Language: English. Type: NGO
- Accessed: 2026-12-31. Clinically reviewed 24/09/2026. Age band: "under one year old".

Steps:

1. "Rescue breaths must be performed on a baby, as cardiac arrest in children is likely to be caused by a respiratory problem."
2. Primary survey: check response, call 999 or 112, open airway, check breathing "for no more than 10 seconds". Ask a helper to bring an AED.
3. Call timing: "If you're on your own without a phone, you need to give five rescue breaths first and one minute of CPR before calling 999 or 112 ... After a minute of CPR, take the baby with you to make the call."
4. "Give five initial breaths" mouth over mouth and nose, "for up to one second". If chest does not rise, reposition, check mouth, next breath.
5. "30 chest compressions": "Use both hands to encircle the baby's chest and put your thumbs on the centre of the baby's chest. Push down a third of the depth of the chest (about four centimetres)", "100 to 120 compressions per minute".
6. 30:2. "If you are trained in paediatric BLS or the ambulance call handler tells you to, use the 15:2 ratio."
7. AED: pads front middle of chest and on the back between the shoulder blades; use child mode if available, otherwise adult shock "better ... than to wait".
8. Signs of life: recovery position.

### UK-15 St John Ambulance: How to do CPR on a child

- URL: https://www.sja.org.uk/first-aid-advice/child-cpr/ (HTTP 200)
- Issuer: St John Ambulance. Language: English. Type: NGO
- Accessed: 2026-12-31. Clinically reviewed 24/09/2026. Age band: child (no ages). AED: smaller child "less than 25kg ... under about eight years of age".

Same structure as UK-14 with: pinch nose, mouth over mouth; "five initial rescue breaths"; "one hand in the centre of the child's chest. Push down a third of the depth of the chest (about five centimetres)", "100 to 120 compressions per minute"; 30:2 or 15:2 if paediatric BLS trained or told by the call handler; alone without a phone: five breaths and one minute of CPR first, "take a smaller child with you".

### UK-16 Resuscitation Council UK: 2025 Paediatric Life Support guidelines (page)

- URL: https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/paediatric-basic-life-support-guidelines (HTTP 200)
- Issuer: Resuscitation Council UK (RCUK). Country: UK. Language: English. Type: professional
- Accessed: 2026-12-31. Published with the ERC 2025 guidelines. Age band: "Paediatric patients are defined as persons aged 0-18 years of age." Infants, children, adolescents.

This page reproduces ERC 2025 (see supranational.md SUP entries for the same numbers). Key points read here:

- Untrained: "check-call-CPR". "Call the ambulance service immediately if the child does not react and follow the dispatcher's advice." Call handlers use "a 30:2 ratio ... with 5 initial rescue breaths for untrained bystanders".
- Trained: call using speaker, "Give five initial rescue breaths", "Immediately proceed with chest compressions", "15:2 if you are specifically trained in PBLS; otherwise, use a ratio of 30:2". Compression "lower half of the sternum", "two-thumb encircling" for infants, "one-hand or two-hand technique in children older than 1 year", "Rate of 100-120 min-1", "at least one third of the anteroposterior dimension", "5-6 cm in adolescents, and do not exceed a depth of 6 cm at any age".
- "A single rescuer without a mobile phone should perform CPR for 1 min before going to seek help."
- No blind finger sweep. If chest does not rise: "Remove any visible obstruction in the mouth if it is easy to do so."
- FBAO: "Call or have someone call the ambulance service as soon as possible." Encourage cough. Up to 5 back blows (infant face down on forearm resting on leg, head below the chest; child leaning forward). Then up to 5 chest thrusts (infant: on back on knees, two-thumb encircling, "compressing the sternum more sharply") or abdominal thrusts (child and adolescent: from behind, fist "between the navel (umbilicus) and the end of the breastbone (xiphoid)", "pull sharply inwards and upwards"). Alternate until relief. "Do not use blind sweeps ... use a single sweep to remove a clearly visible obstruction." Call "at the latest when the child loses consciousness". Unconscious: "Start CPR immediately with five rescue breaths". Suction devices: "unable to make a recommendation for or against".
- AED paediatric mode for under 25 kg "(i.e. approximately 8 years of age)".

### UK-17 Resuscitation Council UK: 2025 First Aid guidelines (adult choking)

- URL: https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/first-aid-guidelines (HTTP 200)
- Issuer: RCUK. Language: English. Type: professional
- Accessed: 2026-12-31. Age band: adult (child choking is sent to the paediatric guideline, UK-16).

"Foreign body airway obstruction: Use an escalating approach with cough, back blows and abdominal thrusts in adults who are choking." "Ask the person: 'Are you choking?'" Encourage cough, up to five back blows, up to five abdominal thrusts, "call 999 and continue alternating five back blows with five abdominal thrusts until choking is relieved, or the person becomes unresponsive." "Do NOT use blind finger sweeps". "If the person becomes unresponsive, start CPR and ensure 999 has been called." "Any person successfully treated for choking with abdominal thrusts or chest compressions should be evaluated by a healthcare practitioner."

### UK-18 Resuscitation Council UK: How to do CPR (public page, adult, baby and child)

- URL: https://www.resus.org.uk/public-resource/how-do-cpr (HTTP 200). The baby and child text is also at https://www.resus.org.uk/baby-cpr (HTTP 200).
- Issuer: RCUK. Language: English. Type: professional (public resource)
- Accessed: 2026-12-31. Age bands: "baby (aged 0-12 months)", "child (aged 1-18)", adult.

Adult: "Check, call, CPR". "Call 999. Put the phone on loudspeaker". Look and listen for normal breathing. "Push down hard and then release twice per second". If trained, 30 compressions then 2 breaths; if not, "continuous chest compressions". If breaths will not go in after 2 attempts, "consider foreign body airway obstruction".

Baby: tap the feet, "Call 999" on loudspeaker "The ambulance call handler will tell you what to do". Open airway neutral. "Give five rescue breaths" (mouth over mouth and nose, 1 second each). "Use the two-thumb encircling technique", "Push down about a third of the depth of the chest (4 cm)", "thirty times twice per second", 2 breaths after 30.

Child: firm tap on shoulders, call 999 on loudspeaker, "five rescue breaths", "heel of your hand in the centre of the chest; for larger children, you may need to use two hands", "about a third of the depth of the chest (5 cm)", 30 compressions "twice per second", 2 breaths. "If you are specifically trained in paediatric basic life support, use a compression-to-ventilation ratio of 15:2." Continue until the ambulance arrives or signs of life.

The RCUK news item of 2026-08-04 (https://www.resus.org.uk/about-us/news-and-events/rcuk-updates-baby-and-child-cpr-book-reflect-major-2025-guideline-changes, HTTP 200) states two 2025 changes in its baby and child CPR book: "call 999 immediately if a baby or child is unresponsive, before checking for breathing", and "the two-thumb encircling method for chest compressions instead of the traditional two-finger approach".

### UK-19 Resuscitation Council UK: Choking guidance and suction device statement

- URLs: https://www.resus.org.uk/additional-guidance/guidance-choking (HTTP 200) and https://www.resus.org.uk/about-us/news-and-events/rcuks-position-use-suction-based-airway-clearance-devices-choking-individuals (HTTP 200)
- Issuer: RCUK. Language: English. Type: professional
- Accessed: 2026-12-31. Guidance page sends adults to the 2025 First Aid guideline and paediatric choking to the 2025 Paediatric Life Support guideline, and offers downloadable adult and paediatric choking algorithms (PDF, not read). Statement reviewed July 2026.

Statement: "Encourage the conscious person to cough. If coughing becomes ineffective, give back blows and abdominal thrusts for adults and children, and chest thrusts for infants. If the person becomes unconscious, start CPR without delay. Do not perform blind finger sweeps. Remove an obstruction from the mouth only if it is clearly visible." "RCUK makes no recommendation for or against the use of suction-based airway clearance devices".

### UK-20 Resuscitation Council UK: 2025 Adult Basic Life Support guidelines (page)

- URL: https://www.resus.org.uk/professional-library/2025-resuscitation-guidelines/adult-basic-life-support-guidelines (HTTP 200)
- Issuer: RCUK. Language: English. Type: professional. Published 27 October 2025. Accessed: 2026-12-31. Age band: adult.

"If a person is found unresponsive, call 999 as soon as possible ... you should make the call yourself before assessing whether breathing is normal." "Compress the chest at a rate of 100-120 min-1." "Compress to a depth of at least 5 cm, but not more than 6 cm." Breaths "just enough air to make the chest start to rise". "If you are unable to ventilate the chest, consider a foreign body airway obstruction." 2025 change: "Call 999 for any unresponsive person." (See supranational.md for ERC wording.)

### UK-21 British Heart Foundation: How to do CPR (adult)

- URL: https://www.bhf.org.uk/how-you-can-help/how-to-save-a-life/how-to-do-cpr (HTTP 200)
- Issuer: British Heart Foundation (charity). Country: UK. Language: English. Type: NGO
- Accessed: 2026-12-31. Age band: adult; sends children and babies to UK-22.

Steps: "Check for a response." "Call 999." "Start chest compressions. With the heel of your hand in the centre of their chest, press down smoothly and firmly at a rate of 2 per second." Defibrillator as soon as possible. "one third of the chest depth (or 5 to 6 centimetres)". Rescue breaths are "your choice"; "Hands-only CPR is very effective and is the recommended way to give CPR since the Covid-19 pandemic." Drowned person: 5 rescue breaths first if trained, then 30:2. No choking steps.

### UK-22 British Heart Foundation: How to do CPR on a child or baby

- URL: https://www.bhf.org.uk/how-you-can-help/how-to-save-a-life/how-to-do-cpr/how-to-do-cpr-on-a-child-or-baby (HTTP 200)
- Issuer: BHF. Language: English. Type: NGO
- Accessed: 2026-12-31. Age bands: "a baby is under 1 year old. A child is 1 to 18 years old." "If in doubt between a child or an adult, refer to the adult CPR steps."

Steps (child, 1 to 18): "Always call 999 before starting CPR." Open airway, "At first, give 5 of these rescue breaths." One hand, "about one third deep (about 5cm) at a rate of 2 per second", 30 compressions, then 2 breaths. Baby: 5 breaths, 30 compressions, 2 breaths. Infant technique: "There are 2 ways ... the thumb technique and the two finger technique" (about 4 cm). Do not start CPR but still call 999 if the child is "conscious but cannot move" or "unconscious but breathing normally" (recovery position). Do not leave the child alone to fetch an AED. Mentions "child mode" and child-sized AED pads.

Note: BHF still allows two fingers for babies and says "Always call 999 before starting CPR". No 15:2 and no choking steps.

### UK-23 St Andrew's First Aid: Choking response training videos

- URL: https://www.firstaid.org.uk/choking/ (HTTP 200). The domain standrewsfirstaid.scot does not resolve.
- Issuer: St Andrew's First Aid (St Andrew's Ambulance Association, Scotland, charity). Language: English. Type: NGO
- Accessed: 2026-12-31. Status: reference only, no steps recorded.

The page has a child choking video and an adult choking video that are blocked until cookies are accepted. The text says only that videos teach "the step-by-step process for performing back blows and abdominal thrusts safely and effectively for different age groups". The step content could not be read. The CPR page (https://www.firstaid.org.uk/cpr-training/) returned only a course description.

### UK-24 ROSPA: Keeping Kids Safe, choking

- URLs: https://www.rospa.com/health-and-safety-resources/keeping-kids-safe-hub/choking and https://www.rospa.com/home-safety/child-safety-at-home/choking-suffocation-strangulation (HTTP 200)
- Issuer: Royal Society for the Prevention of Accidents (charity). Language: English. Type: NGO
- Accessed: 2026-12-31. Age bands: babies and young children.

Prevention only: "Always cut up food", small objects out of reach, children sit to eat, supervise. "The majority of deaths from choking and suffocation occur within the first year of life". "If a child is choking or having difficulty breathing, call 999 immediately." It refers to NHS for first aid steps and has a "New Baby Choking Leaflet" PDF (not read). No steps.

---

## Unreachable or empty sources

| Source                                                        | URL tried                                                                                                  | Result                                                                                                                                                                      |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NHS inform (Scotland)                                         | nhsinform.scot first-aid and injuries URLs                                                                 | HTTP 404 for guessed first-aid, choking and CPR paths. Injuries index (HTTP 200) lists no choking or CPR page. curl gets HTTP 403, a headless browser gets 404. No content. |
| GOV.UK                                                        | https://www.gov.uk/search/all?keywords=choking+first+aid                                                   | Reachable, but results are product recalls for anti-choking devices. No first aid guidance page found.                                                                      |
| Royal College of Paediatrics and Child Health (RCPCH)         | https://www.rcpch.ac.uk/ and sitemap                                                                       | Reachable. No choking or lay CPR guidance page found (only newborn resuscitation standards and an RCUK statement). Nothing to record.                                       |
| NICE CKS                                                      | https://cks.nice.org.uk/topics/choking/                                                                    | HTTP 403 (access block, only a cookie banner returned). Not bypassed. No choking topic confirmed.                                                                           |
| RCUK 2021 guideline pages and older public CPR pages          | `.../library/2021-resuscitation-guidelines/...`, `.../public-resource/how-we-save-lives/first-aid/choking` | HTTP 403 or 404. Replaced by the 2025 pages (UK-16 to UK-20).                                                                                                               |
| NHS adult choking page, NHS child CPR page, NHS baby CPR page | `nhs.uk/conditions/first-aid/choking-adults-and-children/`, `.../cpr-for-children/`, `.../cpr-for-babies/` | HTTP 404. NHS adult first aid now redirects to SJA (UK-09).                                                                                                                 |
| BRC CPR pages by guessed slug                                 | `.../baby-cpr`, `.../child-cpr`, `.../learn-first-aid/cpr`                                                 | HTTP 404. Real pages are the "unresponsive and not breathing" URLs (UK-04 to UK-06).                                                                                        |
| BHF baby and child CPR guessed slugs                          | `.../child-cpr`, `.../baby-cpr`                                                                            | HTTP 404. Real page is UK-22.                                                                                                                                               |

Counts: 24 numbered entries (UK-01 to UK-24). 21 have step content (UK-01 to UK-08 and UK-10 to UK-22). 3 are reference only (UK-09 redirect to SJA, UK-23 St Andrew's videos, UK-24 ROSPA prevention). More than 12 sources were read, so the minimum is met. The unreachable table lists the rest.

---

## Side by side: key numbers in the UK sources read

| Topic                          | BRC                                                                                                          | NHS (baby section)                                                 | SJA                                                                                                          | RCUK 2025 (= ERC 2025)                                             | BHF                                       |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ----------------------------------------- |
| Conscious child choking        | up to 5 back blows then up to 5 abdominal thrusts, then call 999                                             | back blows or abdominal thrusts, any order, repeat                 | 5 back blows, check mouth, 5 abdominal thrusts, then call 999 or 112                                         | up to 5 back blows then up to 5 abdominal thrusts, call ASAP       | n/a                                       |
| Conscious baby choking         | up to 5 back blows (face down on thigh) then up to 5 chest thrusts (2 fingers, below nipples), then call 999 | up to 5 back blows, up to 5 chest thrusts (2 fingers, nipple line) | up to 5 back blows then up to 5 chest thrusts (2 thumbs encircling, one finger below nipple line), then call | 5 back blows then 5 chest thrusts (2 thumbs encircling), call ASAP | n/a                                       |
| When to call (choking)         | after first cycle fails                                                                                      | after cycle fails, but shout for help at once                      | after cycle fails                                                                                            | "as soon as possible" and at the latest when unconscious           | n/a                                       |
| Finger sweep                   | none if not visible; pluck if clearly visible                                                                | do not poke blindly; remove if visible and graspable               | check mouth after each blow; "Do not sweep the mouth"                                                        | no blind sweep; one sweep for clearly visible object               | n/a                                       |
| Unconscious choking            | treat as unresponsive and not breathing (CPR)                                                                | 999 on speaker, remove visible object, CPR                         | DRABC then CPR                                                                                               | CPR immediately with 5 rescue breaths                              | n/a                                       |
| Initial rescue breaths         | 5 (baby, child)                                                                                              | 5                                                                  | 5                                                                                                            | 5                                                                  | 5 (baby, child)                           |
| Compression depth              | not stated (BRC)                                                                                             | 4 cm baby, 5 cm child (1/3)                                        | about 4 cm baby, about 5 cm child, 5-6 cm adult                                                              | at least 1/3 AP, max 6 cm; 5-6 cm adolescent                       | about 4 cm baby, 5 cm child, 5-6 cm adult |
| Rate                           | "2 pushes per second"                                                                                        | 100 to 120 per minute                                              | 100 to 120 per minute                                                                                        | 100 to 120 per minute                                              | "2 per second"                            |
| Ratio                          | 30:2                                                                                                         | 30:2                                                               | 30:2, or 15:2 if paediatric BLS trained or told by call handler                                              | 30:2 untrained, 15:2 if PBLS trained                               | 30:2                                      |
| Infant compression technique   | 2 fingers                                                                                                    | 2 fingers                                                          | 2 thumbs encircling                                                                                          | 2 thumbs encircling                                                | 2 thumbs or 2 fingers                     |
| Call timing, lone rescuer, CPR | child and baby: 1 minute of CPR then call                                                                    | 1 minute of CPR then call                                          | no phone: 5 breaths and 1 minute of CPR then call                                                            | call first with speaker; 1 minute only if no phone                 | "Always call 999 before starting CPR"     |
| Aftercare                      | not stated                                                                                                   | "get medical help" even if the object came out                     | baby with chest thrusts and child with abdominal thrusts to hospital                                         | evaluate after abdominal thrusts or chest compressions             | n/a                                       |

---

## Agreements

1. Conscious and coughing effectively: encourage coughing and watch (NHS, SJA, RCUK, BRC adult).
2. Conscious baby with severe choking: up to 5 back blows (face down along thigh or forearm, head lower than chest), then up to 5 chest thrusts (face up), alternate. No abdominal thrusts for babies (BRC, NHS, SJA, RCUK).
3. Conscious child (1 to puberty/18) and adult with severe choking: up to 5 back blows leaning forward, then up to 5 abdominal thrusts, alternate (BRC, SJA, RCUK, NHS accepts either order).
4. No blind finger sweep. Remove only an object that is clearly visible (BRC, NHS, SJA, RCUK).
5. Call 999 when the first cycle fails, and in any case when the person loses consciousness (BRC, SJA, NHS, RCUK).
6. Unconscious choking: begin CPR (all UK sources). RCUK and SJA say start with 5 rescue breaths.
7. CPR for children and babies: 5 initial rescue breaths, then 30 compressions, then 2 breaths (BRC, NHS, SJA, RCUK, BHF).
8. Compression depth about one third of the chest: about 4 cm baby, about 5 cm child (NHS, SJA, RCUK, BHF). Rate 100 to 120 per minute (NHS, SJA, RCUK).
9. Number 999 is the UK emergency number. SJA, RCUK and NHS also mention 112.

## Discrepancies

1. Infant compression technique: RCUK 2025 and SJA use two thumbs encircling. BRC, NHS and BHF (alongside thumbs) still use two fingers. The RCUK book update says the change from two fingers is part of the 2025 guideline changes.
2. Infant chest thrust technique for choking: BRC and NHS use "two fingers ... just below the nipples". SJA and RCUK use two thumbs encircling.
3. Lone rescuer call timing for CPR: BRC (baby and child) and NHS say give about 1 minute of CPR, then call. RCUK 2025 says call first on speaker; 1 minute only without a phone. SJA says 1 minute only when without a phone. BHF says always call before CPR. BRC adult says call before compressions.
4. Order of the call relative to choking cycles: RCUK 2025 paediatric says call "as soon as possible"; BRC, SJA and the RCUK adult page say call after the first cycle fails. NHS says shout for help at once.
5. Ratio: SJA and RCUK allow 15:2 for paediatric BLS trained rescuers. BRC, NHS and BHF give 30:2 only.
6. Back blows count per cycle: BRC and RCUK "up to 5". SJA "five" with a mouth check after each blow, NHS "check between each blow (you may not need to use all 5 blows)".
7. "Child" upper limit: BRC and NHS "1 year to puberty"; BHF and RCUK "1 to 18". SJA no limit.
8. Adult CPR depth: BRC gives no number, SJA and BHF 5 to 6 cm, RCUK "at least 5 cm, but not more than 6 cm".
9. Breaths in adult CPR: BRC and SJA allow optional breaths, BHF recommends hands-only, RCUK 2025 includes breaths for trained people.
10. Aftercare: SJA says all babies after chest thrusts and all children after abdominal thrusts should be seen in hospital. NHS says see medical help whenever a child choked. BRC child and baby pages state nothing.
11. NHS pages in the baby section were last reviewed 2024 and 2026 but still show the older two-finger CPR technique. SJA and NHS adult pages now redirect between sites, so "NHS" adult advice is SJA wording.

## Open medical questions

1. Which infant technique should the app teach for chest compressions and for choking chest thrusts (two thumbs encircling per RCUK 2025 and SJA, or two fingers per BRC and NHS)?
2. Call first or 1 minute of CPR first for a lone rescuer? With a phone on speaker, RCUK 2025 suggests the question is moot. Without a phone, all sources agree on 1 minute.
3. Where does child end and adult begin for abdominal thrusts, compression technique and depth (puberty, 8, 12, or 18)? BHF says use adult steps when in doubt between child and adult.
4. Is "up to 5 back blows" versus "5 back blows with a mouth check after each" a meaningful difference for step wording?
5. Should chest thrusts be taught for pregnant or very large adults? UK pages read do not mention this (RCUK adult page says "abdominal thrusts or chest compressions" only in the aftercare line).
6. Should the app tell users to take the child to hospital after any choking episode, given SJA says so only after thrusts?
7. Suction-based devices: RCUK has no recommendation for or against. Not for protocol use.
8. Pending clinician review of any step taken from these sources.
