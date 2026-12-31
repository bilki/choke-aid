# Research notes: United States

Part A of FEAT-002 (phase 2). Scope: choking (conscious and unconscious) and CPR for ages 0 to 18, lay rescuers.

All pages below were fetched for real on **2026-12-31** (the sandbox date, used as "accessed" for every source). Nothing here comes from memory. Where a page could not be read, it is listed in "Unreachable or empty sources" with the reason.

Pending clinician review: this file is research input only. It is not medical advice and has not been reviewed by a clinician.

## How sources were fetched

- `curl` with a browser user agent, plain HTML to text. Used for MedlinePlus, NHLBI, Red Cross, HealthyChildren (AAP), Sacramento County, Cleveland Clinic, KidsHealth and the AHA newsroom.
- The four user supplied Sacramento County URLs return HTTP 404 exactly as given. They resolve when `.html` is appended (the live site uses AEM `.html` URLs). The `.html` versions were read.
- The AHA pages on `cpr.heart.org` and `heart.org` return HTTP 403 (Cloudflare bot check) to `curl`, `web_fetch` and a headless browser. The AHA 2025 and 2020 "Highlights" PDFs were read from Internet Archive copies of the original `cpr.heart.org` PDF URLs. The AHA newsroom (`newsroom.heart.org`) is reachable and was read directly.
- AHA/AAP guideline full text (Circulation, Parts 6, 7 and 10) is behind the same bot protection and was not readable. Abstract level metadata only.

## Age band definitions used in US sources

| Source                                    | Infant    | Child                                  | Older child / adult                              |
| ----------------------------------------- | --------- | -------------------------------------- | ------------------------------------------------ |
| Sacramento County (choking)               | under 1   | 1 to 8                                 | "adults" (the 8+ CPR page says "age 8 or older") |
| Sacramento County (CPR)                   | under 1   | 1 to 8                                 | 8 or older with adults                           |
| MedlinePlus choking                       | under 1   | "over 1 year" (no upper limit)         | same page as adult                               |
| MedlinePlus CPR                           | under 1   | 1 year to onset of puberty             | adult and child after onset of puberty           |
| Red Cross CPR                             | "baby"    | "child" (no ages given)                | "adult" (no ages given)                          |
| AHA 2025 Highlights                       | "infants" | "children" (no ages given in the text) | "adults"                                         |
| AHA 2025 release (education)              | n/a       | children 12 or older can learn CPR     | n/a                                              |
| AAP HealthyChildren (choking prevention)  | babies    | children, "up to 8" for balloons       | n/a                                              |
| AAP/AHA 2025 release (pediatric guidance) | infants   | children                               | n/a                                              |

Gap flagged: ages 8 to 18 are merged with adults in the Sacramento and MedlinePlus pages. No US source read gives a separate 8 to 18 protocol. The AHA text read does not define an upper age for "child" (the guideline body was not readable).

---

## Sources

### US-01 Sacramento County: First Aid Procedures For Choking (user supplied)

- URL: https://sacramentoready.saccounty.gov/us/en/are-you-prepared/first-aid-and-cpr/first-aid-procedures-for-choking (HTTP 404 as given). Read at https://sacramentoready.saccounty.gov/us/en/are-you-prepared/first-aid-and-cpr/first-aid-procedures-for-choking.html (HTTP 200)
- Issuer: Sacramento County (California), Sacramento Ready emergency preparedness site
- Country: US. Language: English. Type: government (county)
- Accessed: 2026-12-31. Age bands: adult, child 1 to 8, infant under 1. No publication or review date on the page.

Conscious adult:

1. "Determine if the person can speak or cough." If not, go on.
2. Abdominal thrust (Heimlich): from behind, arms around the waist, thumb side of fist "against the victim's upper abdomen, below the rib cage and above the navel", grasp fist with other hand, "quick upward thrust". "Do not squeeze the rib cage."
3. "Repeat until object is expelled." Chest thrust "may be used for markedly obese persons or in late stages of pregnancy."
4. If unresponsive, perform CPR. "If you see an object in the throat or mouth, remove it."

Conscious child 1 to 8:

1. Check can speak or cough. If not:
2. "Perform an abdominal thrust (Heimlich maneuver) repeatedly until the foreign body is expelled." No back blows are mentioned.
3. Chest thrust "may be used for markedly obese children."
4. Unresponsive: perform CPR. See an object: remove it. "CAUTION: Do not perform a blind finger sweep as this may push the object back into the airway."

Conscious infant under 1:

1. "Determine if the infant can cry or cough."
2. "Give five back blows."
3. "Give five chest thrusts."
4. "Repeat steps 2 and 3 above until effective or the infant becomes unconscious."
5. Unresponsive: CPR. Visible object: remove. Same blind finger sweep caution.

Unconscious choking: only "perform CPR". No separate procedure. Call timing for choking: not stated. Aftercare: not stated.

Notes: abdominal thrusts only for adults and children (no back blows). This is the pre 2025 pattern.

### US-02 Sacramento County: Standard CPR for adults and children age 8 or older (user supplied)

- URL (as given, 404): https://sacramentoready.saccounty.gov/us/en/are-you-prepared/first-aid-and-cpr/cpr-adults-children-8-or-older. Read at the same URL plus `.html` (HTTP 200)
- Issuer, country, language, type, accessed: as US-01. Age band: adults and children 8 or older. The index page credits it as adapted from the University of Washington "Learn CPR" (see US-05).

Steps:

1. Verify scene safety.
2. Call: "If he or she does not respond to your voice, call 911." Get the AED, return to the victim. Call first for this age.
3. Blow: tilt head back, listen for breathing. If not breathing normally, pinch nose, cover mouth, "Give two breaths. Each breath should take about one second."
4. Pump: "Push down on the chest at least two inches 30 times right between the nipples. Pump at the rate of at least 100 times per minute, faster than once per second." Allow chest to return between pushes.
5. Repeat 30 compressions and 2 breaths "until help arrives". The page text ends "Do not interrupt" (truncated in the source).

Numbers: depth at least 2 in, rate "at least 100" (no upper bound, so older than the 100 to 120 range), 30:2. No finger sweep or choking content.

### US-03 Sacramento County: Standard CPR for children ages 1 to 8 (user supplied)

- URL (as given, 404): https://sacramentoready.saccounty.gov/us/en/are-you-prepared/first-aid-and-cpr/cpr-children-1-to-8. Read at the same URL plus `.html` (HTTP 200)
- Same issuer and metadata as US-01. Age band: 1 to 8.

Steps:

1. Verify scene safety.
2. Call: "If you are alone with the child give two minutes of CPR before calling 911. This approach differs from the adult CPR technique, which advises calling 911 for help first."
3. Blow: tilt head, "If you do not detect normal breathing, pinch the child's nose, cover his or her mouth with yours" and give two breaths, about 1 second each.
4. Pump: "Push down on the chest one-third, about two inches of the chest, 30 times right between the nipples." One or two hands depending on size. "at least 100 times per minute".
5. Repeat 2 breaths and 30 pumps. "After five cycles or about two minutes, call 911 if you have not already done so, and get the automated external defibrillator (AED)". "Do not interrupt chest pushing for more than 10 seconds."

Numbers: 1/3 depth (about 2 in), rate at least 100, ratio 30:2 (no 15:2 for a second rescuer), no initial 5 breaths, call after about 2 minutes if alone.

### US-04 Sacramento County: Standard CPR for infants less than age 1 (user supplied)

- URL (as given, 404): https://sacramentoready.saccounty.gov/us/en/are-you-prepared/first-aid-and-cpr/cpr-infants. Read at the same URL plus `.html` (HTTP 200)
- Same issuer and metadata as US-01. Age band: under 1. Page credits NSIDRC (SIDS content).

Steps:

1. Call: "Shout and gently tap the child's foot." No response: infant on back. "If you are alone with the child, give two minutes of CPR before calling 911."
2. Blow: head neutral, look, listen, feel. "cover the baby's mouth and nose with your mouth, and give two gentle breaths. Each breath should be about one second long."
3. Pump: "Give 30 gentle chest compressions. Position two or three fingers in the center of the infant's chest just below the nipples. Press down about one-third the depth of the chest, about 1 1/2 inches. Pump at a rate of at least 100 compressions per minute."
4. Repeat. "After five cycles or about two minutes, call 911". "Do not interrupt chest pushing for more than 10 seconds."

Numbers: two or three fingers (superseded by AHA 2025, see US-18), 1.5 in, at least 100 per minute, 30:2, call after 2 minutes if alone.

### US-05 Sacramento County: First Aid and CPR index page (supporting)

- URL: https://sacramentoready.saccounty.gov/us/en/are-you-prepared/first-aid-and-cpr.html (HTTP 200). Same issuer and metadata.
- Content used: hands-only CPR for untrained adults ("Push down on the center of the chest at least two inches", at least 100 per minute), abnormal breathing ("grunting, gasping or snoring ... needs CPR immediately"), vomiting ("turn the victim's head to the side and try to sweep out or wipe off the vomit. Continue with CPR."), links to the other pages. It states that "AHA has developed two classifications of CPR for adults". No year is given for the guidance.

### US-06 MedlinePlus: Choking, adult or child over 1 year

- URL: https://medlineplus.gov/ency/article/000049.htm (HTTP 200)
- Issuer: NIH National Library of Medicine (A.D.A.M. content). Country US. English. Government. Review date shown: 2/10/2026. Cites AHA 2025 Highlights. Age: adult and child over 1 year (conscious).

Steps:

1. Ask "Are you choking? Can you speak?" "Do not perform first aid if the person is coughing forcefully and is able to speak."
2. Cannot speak or breathe: "repeated cycles of 5 back blows followed by 5 abdominal thrusts, until the object comes out or the person becomes unconscious. In pregnant or obese people, chest thrusts should be done instead of abdominal thrusts."
3. Back blows: stand behind (kneel for a child), one arm supports the upper body, lean the person forward "until the chest is about parallel to the ground", heel of other hand "between the person's shoulder blades", 5 blows.
4. Abdominal thrusts: arms around waist, thumb side of fist "just above the person's navel, well below the breastbone", "quick, upward and inward thrust", 5 thrusts.
5. Pregnant or obese: arms around chest, fist "on the MIDDLE of the breastbone between the nipples", "firm, backward thrusts", 5.
6. Loses consciousness: shout for help, someone calls 911, place on firm flat surface, "Begin CPR. Check for an object in the mouth before giving breaths." "Chest compressions may help dislodge the object." If object is visible and loose, remove it. "If the object is lodged in the person's throat, do not try to grasp it."
7. Call: "Tell someone to call 911 ... while you begin first aid and CPR. If you are alone, shout for help and begin first aid and CPR."
8. Aftercare: "Anyone who is choking should have a medical exam." Warning signs in following days: cough that does not go away, fever, trouble swallowing or speaking, shortness of breath, wheezing.
9. Do not: "Do not force open the person's mouth to try to grasp and pull out the object if the person is conscious."

### US-07 MedlinePlus: Choking, infant under 1 year

- URL: https://medlineplus.gov/ency/article/000048.htm (HTTP 200). Same issuer. Review date 2/10/2026, cites AHA 2025 Part 6.

Steps:

1. Do not intervene if "coughing hard or has a strong cry".
2. Otherwise: infant face down along your forearm, thigh or lap for support, hold chest and jaw, "Point the infant's head downward, lower than the body." "Give up to 5 quick, forceful blows between the infant's shoulder blades (back blows). Use the palm of your free hand."
3. Then face up, support head, "Place the heel of one hand on the middle of the breastbone just below the nipples", "Give up to 5 quick chest thrusts down."
4. "If you can see the object blocking the airway, try to remove it with your finger. Only try to remove an object if you can see it."
5. "Continue 5 back blows followed by 5 chest thrusts until the object is dislodged or the infant loses alertness."
6. Unresponsive: shout, call 911, firm flat surface, infant CPR, "Check for an object in the mouth before giving breaths". "If you are alone, leave the infant to call 911 ... or carry the infant with you, only after you have performed 2 minutes of CPR."
7. Not for non choking arrests: "Do not do back blows and chest thrusts if the infant stops breathing for other reasons, such as asthma, infection, swelling, or a blow to the head. Do give the infant CPR in these cases."
8. Aftercare: "Always call your child's health care provider after a child has been choking, even if you successfully remove the object ... and the infant seems fine."

### US-08 MedlinePlus: Choking, unconscious adult or child over 1 year

- URL: https://medlineplus.gov/ency/article/000051.htm (HTTP 200). Same issuer. Review 2/10/2026 (cites AHA 2025 Parts 6 and 7).

Steps (verbatim sequence):

1. Someone calls 911. If alone, shout for help and begin first aid and CPR.
2. Person on back, firm flat surface. "Open the person's mouth with your thumb and index finger ... If you can see an object and it is loose, remove it."
3. No object seen: open airway (chin lift, head tilt). "Look, listen, and feel for breathing for 5 seconds".
4. Not breathing: "close the person's nostrils ... give two slow, full breaths". "If the person's chest does not rise, reposition the head and give two more breaths."
5. Chest still does not rise: "start CPR with chest compressions (compress chest about 2 inches or 5 cm)". "Do 30 chest compressions ... Open the person's mouth to look for an object. If you see the object and it is loose, remove it." Rate "100 to 120 per minute", pauses under 10 seconds. If no object, give 2 more breaths and continue the cycle. Switch compressors every 2 minutes if two rescuers.
6. If alone and unresponsive: "call 911 or the local emergency number immediately. Then begin CPR."

Notes: this page starts with 2 breaths before compressions, unlike AHA 2025 ("Start with compressions"; US-18). Same page covers a "child over 1" with the adult depth of 2 in.

### US-09 MedlinePlus: CPR, infant

- URL: https://medlineplus.gov/ency/article/000011.htm (HTTP 200). Same issuer. Review 2/10/2026. Cites AHA 2025 Part 6 and Part 10. Age: under 1.

Steps:

1. Check alertness, shout, tap the foot. "Never shake an infant." Max 10 seconds.
2. No response: shout for help, someone calls 911 and gets an AED. "Do not leave the infant alone to call 911 ... until you have done CPR for about 2 minutes."
3. Infant on back on a firm surface.
4. "Give 30 chest compressions followed by 2 breaths": two thumbs side by side "just below the nipple line", other fingers encircle the chest. "press down hard and fast on the infant's chest about 1 ½ inches (4 cm)". "If you are unable to compress the baby's chest far enough with your hands wrapped around the chest, place the heel of one hand on the breastbone".
5. Open airway (chin lift, head tilt). Look, listen and feel.
6. If not breathing: cover mouth and nose (or just nose) with your mouth, "Give 2 rescue breaths. Each breath should take about a second".
7. "Use a chest compression rate of 100 to 120 per minute. Pauses ... less than 10 seconds. ... 2 breaths after every 30 chest compressions if there is a single rescuer. If there are two rescuers ... after every 15 chest compressions."
8. Continue until recovery, AED ready, help arrives, or you have done "2 minutes of CPR (5 sets of 30 compressions and 2 breaths) and you are alone and need to call".
9. Do not: do not begin compressions if normal breathing, coughing or movement. "Unless you are a health care professional, do not check for a pulse." If spinal injury suspected, jaw thrust.

### US-10 MedlinePlus: CPR, young child (1 year to onset of puberty)

- URL: https://medlineplus.gov/ency/article/000012.htm (HTTP 200). Same issuer. Review 2/10/2026.

Steps: same flow as US-09 with: shoulder tap, "Place the heel of one hand in the center of the child's chest and the other hand on top ... fingers interlaced", elbows locked. "Press down on the child's chest so that it compresses about 2 inches (5 cm)." 30:2, "100 to 120 per minute", under 10 seconds pauses, 15:2 for two rescuers, call after about 2 minutes if alone, recovery position if breathing resumes (full description given). "Do not check for a pulse" unless a health professional.

### US-11 MedlinePlus: CPR, adult and child after onset of puberty

- URL: https://medlineplus.gov/ency/article/000013.htm (HTTP 200). Same issuer. Review 2/10/2026.
- Steps: check responsiveness; "If there is no response, Call 911" (call first for this age, retrieve a known nearby AED); 30 compressions "about 2 inches (5 centimeters)" at "100 to 120 per minute", 2 breaths, repeat, switch compressors every 2 minutes, naloxone if opioid poisoning is suspected without interfering with CPR.

### US-12 NIH NHLBI: Cardiac Arrest Treatment

- URL: https://www.nhlbi.nih.gov/health/cardiac-arrest/treatment (HTTP 200). Issuer: NIH National Heart, Lung, and Blood Institute. US, English, government. Last updated May 19, 2022 (on page). Age: general, not age specific.
- Content: "Important steps include calling 9-1-1 first, performing CPR, and using an automated external defibrillator (AED)." "If no one else is around ... a family member or caregiver can call 9-1-1 while performing CPR." No compression depth, rate or ratio. No choking content.

### US-13 American Red Cross: Child and Baby CPR

- URL: https://www.redcross.org/take-a-class/cpr/performing-cpr/child-baby-cpr (HTTP 200). Issuer: American Red Cross. US, English, NGO. No date on the page. Age: child and baby.

Steps:

1. Check scene, consent from parent or guardian, PPE. Shout, tap (foot for a baby), "Check for no more than 10 seconds".
2. "If the child or baby does not respond and is not breathing or only gasping, CALL 9-1-1 and get equipment, or tell someone to do so." (Call first, while still alone.)
3. Child compressions: heel of one hand centre of chest, other hand on top, "Push down hard and fast about 2 inches at a rate of 100 to 120 per minute". Small child: one hand.
4. Baby: two thumbs side by side "just below the nipple line", other fingers encircle, "about 1 ½ inches at a rate of 100 to 120 per minute". "if you can't reach the depth of 1 ½ inches, consider using the one-hand technique".
5. 30 compressions then 2 breaths about 1 second each. Child airway "slightly past-neutral", baby "neutral". "If the first breath does not cause the chest to rise, retilt the head ... If the second breath does not make the chest rise, an object may be blocking the airway".
6. Continue until sign of life, AED ready, another responder, EMS, too tired, unsafe, or "approximately 2 minutes of CPR (5 sets of 30:2), you are alone and caring for baby, and you need to call 9-1-1".

Notes: no 15:2 mentioned, no initial 5 breaths, 30:2 only.

### US-14 American Red Cross: Adult CPR steps

- URL: https://www.redcross.org/take-a-class/cpr/performing-cpr/cpr-steps (HTTP 200). Same issuer. Age: adult.
- Content: call 9-1-1 if unresponsive and not breathing or only gasping, "At least 2 inches", "100 to 120 per minute, 30 at a time", 2 breaths, "Minimize interruptions to chest compressions to less than 10 seconds". Hands-on 30:2 for adults. No age definition.

### US-15 American Red Cross: Child and Baby First Aid

- URL: https://www.redcross.org/take-a-class/first-aid/performing-first-aid/child-baby-first-aid (HTTP 200). Same issuer.
- Content: shout-tap-shout, "immediately call 9-1-1" if not breathing or only gasping, "immediately begin CPR, starting with compressions" in sets of 30:2, same stop conditions as US-13. No choking steps on the page (the Red Cross choking guide URL returned HTTP 410, see Unreachable).

### US-16 AAP HealthyChildren.org: Choking Prevention for Babies & Children

- URL: https://www.healthychildren.org/English/health-issues/injuries-emergencies/Pages/Choking-Prevention.aspx (HTTP 200; URL found via the site sitemap, the shorter URLs guessed first returned 404)
- Issuer: American Academy of Pediatrics (author Stuart Bradin, DO, FAAP, FACEP). US, English, professional. Cleveland Clinic cites "Last updated 8/23/2024" for this page. Ages: babies and children.
- Content: prevention, not steps. Signs: "can't breathe", "gasping or wheezing", "can't talk, cry or make noise", "turn a bluish color", grab throat, "become limp or unconscious". "Coughing during a choking episode often settles within about 15 minutes". "Being without oxygen for more than 4 minutes can cause brain damage or even death." Recommends taking a certified CPR and first aid course. Balloons are a risk up to age 8. High risk foods to age 4. Food pieces no larger than one half inch.
- No back blow or thrust steps on the page.

### US-17 AAP and AHA news: updated pediatric guidelines (HealthyChildren.org)

- URL: https://www.healthychildren.org/English/news/Pages/AHA-and-AAP-release-update-CPR-guidelines-to-help-save-young-lives.aspx (HTTP 200). Issuer: AAP. English, professional. Date not shown on the fetched text (2025 guideline release, October 2025).
- Key quotes: "For infants with severe foreign body airway obstruction (FBAO), or choking, repeated cycles of 5 back blows alternating with 5 chest thrusts is recommended. Abdominal thrusts are not recommended in infants." "In children with severe FBAO repeated cycles of 5 back blows alternating with 5 abdominal thrusts is recommended. Earlier guidance for children called for performing abdominal thrusts only." "The use of 2 fingers along the sternum was eliminated due to ineffectiveness in achieving proper depth."
- Also read (supporting): AAP drowning page https://www.healthychildren.org/English/news/Pages/cpr-for-drowning-updated-guidance.aspx (HTTP 200). "Anyone removed from the water without showing signs of normal breathing or consciousness should be presumed to be in cardiac arrest", CPR "that includes rescue breathing in addition to chest compressions", lay rescuers who cannot give breaths can do compressions only.

### US-18 American Heart Association: 2025 Guidelines Highlights (PDF)

- URL: https://cpr.heart.org/-/media/CPR-Files/2025-documents-for-cpr-heart-edits-posting/Resuscitation-Science/252500_Hghlghts_2025ECCGuidelines.pdf (HTTP 403 live). Read from the Internet Archive copy: https://web.archive.org/web/2025id_/https://cpr.heart.org/-/media/CPR-Files/2025-documents-for-cpr-heart-edits-posting/Resuscitation-Science/252500_Hghlghts_2025ECCGuidelines.pdf (24 pages, HTTP 200)
- Issuer: American Heart Association (with AAP for pediatric and neonatal parts). US, English, professional (guideline summary). Published October 2025. Ages: pediatric (infant, child), adult.

Facts read:

- Pediatric FBAO, children: "repeated cycles of 5 back blows alternated with 5 abdominal thrusts should be performed until the object is expelled or the child becomes unresponsive". Reason given: an observational study "suggests improved clearance of a foreign body with the use of back blows over abdominal thrusts"; "management of severe FBAO in children now starts with a series of back blows instead of abdominal thrusts."
- Pediatric FBAO, infants: "repeated cycles of 5 back blows alternating with 5 chest thrusts". "Abdominal thrusts are not recommended for infants, given the potential to cause abdominal organ injury. The heel-of-1-hand technique for chest thrusts is now recommended for infants with severe FBAO." "The term chest compression is not used" because there is no focus on rate or recoil.
- Adult FBAO algorithm (Figure 6): verify scene safety, "Activate emergency response system", signs of severe FBAO: "Weak or absence of cough, Unable to speak, Change in color (cyanosis), Altered mental status, Apnea". Cough present: encourage cough. Responsive: "5 back blows (slaps), followed by 5 abdominal thrusts*". Becomes unresponsive: "Start CPR ... Start with compressions. Check for visible object in mouth before giving breaths." Footnote: "For patients in the late stages of pregnancy, or when the rescuer is unable to encircle the patient's abdomen, 5 chest thrusts should be used instead."
- Infant compressions: "compress the sternum with the heel of 1 hand or using the 2 thumb-encircling hands technique." "The long-used 2-finger technique for infant CPR is no longer recommended."
- Pauses: "pauses in chest compressions should be less than 10 seconds."
- Ratio (adult chapter, "lay rescuers and health care professionals"): "cycles of 30 compressions followed by 2 breaths before placement of an advanced airway".
- Single chain of survival for adult and pediatric. The lay rescuer visual aid "emphasizes early activation of the EMS system and obtaining an automated external defibrillator in addition to initiation of chest compressions."
- Not in this summary: pediatric compression depth, rate, 15:2 vs 30:2 for lay rescuers, 5 initial breaths, 1 versus 2 minute call timing. The summary lists only changes, so these are unchanged from 2020 or are in the unreadable full text.

### US-19 American Heart Association: 2020 Guidelines Highlights (PDF)

- URL: https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/Highlights/Hghlghts_2020_ECC_Guidelines_English.pdf (HTTP 403 live). Read from the Internet Archive copy (32 pages). Issuer AHA. English, professional. Published October 2020.
- Pediatric content read: pediatric BLS and ALS combined; assisted ventilation rate "1 breath every 2 to 3 seconds (20-30 breaths/min)" for pediatric rescue breathing with a pulse; opioid algorithms for lay rescuers. The Highlights text contains no FBAO text and no pediatric BLS depth, rate or ratio numbers. The AHA 2020 pediatric FBAO and BLS body (Circulation Part 4) was not readable.

### US-20 American Heart Association newsroom: 2025 guideline release (adult and choking)

- URL: https://newsroom.heart.org/news/updated-cpr-guidelines-tackle-choking-response-opioid-related-emergencies-and-a-revised-chain-of-survival (HTTP 200). Dated Oct. 22, 2025. AHA, English, professional (press release).
- Quotes: "New guidance on choking recommends alternating five back blows followed by five abdominal thrusts for conscious children and adults, until the foreign object is expelled or the person becomes unresponsive. Choking guidance for adults was not included in the previous guidelines, and earlier guidance for children called for performing abdominal thrusts only. For infants, rescuers should alternate between five back blows and five chest thrusts using the heel of one hand ... Abdominal thrusts are not recommended for infants, due to the risk of injury."
- Also: "Evidence shows that children 12 years old or older can be taught effective CPR and defibrillation." Out-of-hospital arrests from respiratory emergencies or asphyxia occur in "more than 9% of adults and 39% of children in the U.S."

### US-21 American Heart Association newsroom: pediatric and neonatal release

- URL: https://newsroom.heart.org/news/updated-cpr-guidelines-released-for-pediatric-and-neonatal-emergency-care-and-resuscitation (HTTP 200). Same issuer. Oct 2025.
- Same FBAO statements as US-17 and US-20. Infant compressions: one hand technique or two thumbs encircling, heel of one hand if the chest cannot be encircled, "two fingers along the sternum was eliminated".

### US-22 American Heart Association newsroom: CPR facts and updated guidelines 2025

- URL: https://newsroom.heart.org/facts/cpr-cardiopulmonary-resuscitation-and-updated-guidelines-2025 (HTTP 200). Published November 18, 2025. Same issuer.
- Same highlights. Also: "By giving someone CPR you can double or triple their chances of survival." Hands-Only CPR promoted for adults. No pediatric depth or ratio numbers.

### US-23 Cleveland Clinic: Choking (supporting)

- URL: https://my.clevelandclinic.org/health/symptoms/choking (HTTP 200). Issuer: Cleveland Clinic. US, English, professional (health system). "Last updated on 03/28/2025" (before AHA 2025).
- Adult and child over 1: lean person forward, support chest, heel of dominant hand "between their shoulder blades", "up to five" back blows, then "up to five abdominal thrusts" ("Don't attempt this unless you're trained"), repeat. Unconscious: "begin CPR if you're able".
- Infant: face down across forearm, support head and neck, five back slaps, turn face up, "five chest thrusts ... heel of your hand or just a couple of fingers", sternum down "one-half inch to one inch per thrust", "Avoid pressing on the sternum's lower tip".
- Finger sweeps: "only do this if you can clearly see the object ... make a hooking motion with your index finger ... Don't sweep your fingers around their mouth." Call: "tell someone else to call emergency services. If no one else is around, call yourself, but put the phone on speaker and don't delay first aid."
- Aftercare: "See a provider if you had a serious choking episode that required first aid". Suction devices: "We need more research"; traditional first aid remains the standard.

### US-24 Nemours KidsHealth: Choking (supporting)

- URL: https://kidshealth.org/en/parents/choking.html (HTTP 200). Issuer: Nemours Children's Health. US, English, professional (children's health system). "Date reviewed: April 2023".
- Child: for a conscious child who cannot breathe, talk or make noise, "The situation calls for abdominal thrusts." "Call 911 or tell someone nearby". "Begin the thrusts if you've been trained". "If you haven't been trained, and no one else is available who has been, wait until help arrives." Coughing child: "do nothing", "Don't reach into the child's mouth ... or even pat their back." Unconscious: call 911, start CPR if trained. After a major choking episode "a child needs to go to the ER". Infants: only says choking "is handled differently in infants", no steps.

### US-25 Nemours KidsHealth: CPR (supporting)

- URL: https://kidshealth.org/en/parents/cpr.html (HTTP 200). Same issuer. Reviewed by Yamini Durani, MD (date not captured). "CPR begins with 30 chest compressions, followed by two rescue breaths." Quotes AHA: "push hard, fast, and in the center of the chest." No depth or rate. Recommends re-taking courses every two years.

---

## Unreachable or empty sources

| Source                                                                                                                               | Result                                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CDC choking first aid (https://www.cdc.gov/child-injury/about/choking.html and similar)                                              | HTTP 403 to `curl` and `web_fetch`. A headless browser reached cdc.gov, whose own search for "choking first aid" returns no first aid page, only an MMWR epidemiology item (2001). No CDC steps exist to record. |
| AHA `cpr.heart.org`, `heart.org`, `ahajournals.org` (live pages, guideline body, Part 6 and Part 7)                                  | HTTP 403 Cloudflare bot check (also in a browser). Only newsroom pages and archived PDF highlights could be read.                                                                                                |
| Mayo Clinic first aid choking, infant choking, CPR (https://www.mayoclinic.org/first-aid/first-aid-choking/basics/art-20056637 etc.) | HTTP 403 Access Denied (Akamai) to `curl` and browser. Not read.                                                                                                                                                 |
| Ready.gov (https://www.ready.gov/first-aid, /cpr, /heart-attack)                                                                     | HTTP 404. The ready.gov sitemap has no first aid, CPR or choking page.                                                                                                                                           |
| American Red Cross choking pages (https://www.redcross.org/take-a-class/first-aid/performing-first-aid/choking and 4 variants)       | HTTP 410 Gone. Not in the Red Cross sitemap. No Red Cross choking steps could be read.                                                                                                                           |
| HealthyChildren.org First Aid Guide (https://www.healthychildren.org/English/safety-prevention/at-home/Pages/First-Aid-Guide.aspx)   | HTTP 401. Not read. AAP has no choking steps page found in its sitemap (only Choking Prevention).                                                                                                                |
| Other children's hospitals (Stanford, Seattle, CHOP, Nationwide, Johns Hopkins), NYC, Texas DSHS, CDPH                               | Guessed URLs returned 403 or 404. Not pursued further. No state health department choking page was found.                                                                                                        |
| NHLBI choking (none exists), HHS main site                                                                                           | HHS home HTTP 403. NHLBI only has the cardiac arrest page (US-12).                                                                                                                                               |

Counts: 25 numbered sources (US-01 to US-25) were read: 5 Sacramento County pages, 6 MedlinePlus pages (US-06 to US-11), 1 NHLBI, 3 Red Cross, 2 AAP (plus one AAP drowning sub page inside US-17), 2 AHA Highlights PDFs, 3 AHA newsroom pages, 1 Cleveland Clinic and 2 KidsHealth. The unreachable groups are listed in the table above.

---

## Side by side: key numbers in the US sources read

| Topic                                  | Sacramento (undated, old)                      | MedlinePlus (rev. 2/2026, cites AHA 2025)                            | Red Cross                                  | AHA 2025 (Highlights / press)                            |
| -------------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------ | -------------------------------------------------------- |
| Conscious child choking                | abdominal thrusts only, repeat                 | 5 back blows then 5 abdominal thrusts, repeat                        | not readable (410)                         | 5 back blows then 5 abdominal thrusts, repeat            |
| Conscious infant choking               | 5 back blows then 5 chest thrusts              | 5 back blows then 5 chest thrusts (heel of hand, below nipples)      | not readable                               | 5 back blows then 5 chest thrusts (heel of 1 hand)       |
| Abdominal thrusts in infants           | not mentioned                                  | not used                                                             | not readable                               | "not recommended"                                        |
| Finger sweep                           | no blind sweep; remove visible object          | remove only if visible; do not grasp lodged object                   | not readable                               | check for visible object in mouth before breaths         |
| Unconscious choking                    | CPR                                            | CPR, check mouth before breaths (000048); 2 breaths first on 000051  | not readable                               | "Start with compressions", check mouth before breaths    |
| Compression depth, infant              | 1/3 depth, about 1.5 in                        | about 1.5 in (4 cm)                                                  | about 1.5 in                               | not stated in Highlights                                 |
| Compression depth, child               | 1/3 depth, about 2 in                          | about 2 in (5 cm)                                                    | about 2 in                                 | not stated in Highlights                                 |
| Rate                                   | at least 100 per minute                        | 100 to 120 per minute                                                | 100 to 120 per minute                      | not stated in Highlights                                 |
| Ratio, lay rescuer                     | 30:2                                           | 30:2 single rescuer, 15:2 two rescuers                               | 30:2                                       | 30:2 (adult chapter)                                     |
| Initial rescue breaths                 | 2 after the call                               | none; compressions first then 2 breaths                              | none; compressions first                   | not stated                                               |
| Infant compression technique           | 2 or 3 fingers                                 | 2 thumbs encircling, or heel of 1 hand                               | 2 thumbs, or one hand if depth not reached | 2 thumbs encircling or heel of 1 hand; 2 fingers dropped |
| When to call (child, alone, no phone?) | child: after 2 min of CPR; infant: after 2 min | child and infant: after about 2 min if alone, else have someone call | call 9-1-1 first; baby alone: after 2 min  | "early activation" of EMS (no timing in Highlights)      |

---

## Agreements

1. Coughing effectively: do nothing but watch (MedlinePlus, Cleveland Clinic, KidsHealth, AAP prevention page and ERC in supranational.md).
2. Infant severe choking: 5 back blows then 5 chest thrusts, repeat (Sacramento, MedlinePlus, Cleveland Clinic, AHA 2025). Abdominal thrusts not for infants (AHA 2025, MedlinePlus implicitly).
3. Child and adult choking (2025 sources): 5 back blows then 5 abdominal thrusts, repeat until expelled or unresponsive (MedlinePlus, Cleveland Clinic, AHA 2025). Chest thrusts replace abdominal thrusts for pregnancy or when the rescuer cannot encircle the abdomen (AHA 2025, MedlinePlus, Sacramento).
4. No blind finger sweep. Remove an object only if visible (Sacramento, MedlinePlus, Cleveland Clinic, AHA 2025 "visible object").
5. Unconscious choking: begin CPR, check mouth for visible object before giving breaths (MedlinePlus infant, AHA 2025).
6. Seek medical evaluation after any choking episode with first aid (MedlinePlus, Cleveland Clinic, KidsHealth).
7. CPR ratio 30:2 for a single lay rescuer on all ages. Pause under 10 seconds (Sacramento, MedlinePlus, Red Cross, AHA 2025).
8. Compression depth about 1/3 chest: about 1.5 in infant, 2 in child (Sacramento, MedlinePlus, Red Cross).

## Discrepancies

1. Sacramento (undated) uses abdominal thrusts only for children 1 to 8 and adults. AHA 2025, MedlinePlus (2026) and Cleveland Clinic (March 2025) add back blows first. KidsHealth (April 2023) still teaches abdominal thrusts only and adds "don't ... pat their back" for a coughing child.
2. Infant compression technique: Sacramento says two or three fingers. AHA 2025 states "The long-used 2-finger technique ... is no longer recommended". Cleveland Clinic still says "heel of your hand or just a couple of fingers" for chest thrusts.
3. Rate: Sacramento "at least 100 per minute". MedlinePlus and Red Cross "100 to 120 per minute".
4. Call timing for a lone rescuer with a child: Sacramento and MedlinePlus say do about 2 minutes of CPR first. The Red Cross says call 9-1-1 as soon as the child is unresponsive and not breathing (2 minute delay only for a baby alone). The AHA Highlights text read gives no timing.
5. Unconscious choking breath order: MedlinePlus 000051 gives 2 breaths first, retry, then compressions. AHA 2025 and MedlinePlus infant 000048 say compressions first, and check the mouth before breaths.
6. Age cutoffs: Sacramento child 1 to 8 and "adult/child 8 or older"; MedlinePlus child to "onset of puberty"; AHA education statement uses 12. Ages 8 to 18 are not separately addressed.
7. Abdominal thrust fist placement: Sacramento "above the navel, below the rib cage"; MedlinePlus "just above the navel, well below the breastbone".
8. Ratio 15:2 for two rescuers appears in MedlinePlus only. Sacramento and Red Cross read give 30:2 only for lay people.
9. Infant chest thrust depth: Cleveland Clinic gives sternum down 1/2 to 1 inch. No other US source read gives a chest thrust depth.

## Open medical questions

1. What do AHA 2025 Part 6 (pediatric BLS) and Part 7 (adult BLS) say exactly on depth, rate, ratio (30:2 versus 15:2 for lay), initial breaths and call timing for lay rescuers? Highlights does not repeat unchanged items and the full text was not readable.
2. Should the app teach "call first" or "2 minutes of CPR then call" for a lone lay rescuer with a child or infant, given the sources disagree (Red Cross versus Sacramento and MedlinePlus)? Phone speaker mode may make the question moot.
3. For ages 8 to 18, which protocol applies? Which age cutoff, if any, separates "child" from "adult" for abdominal thrusts, compression technique and depth?
4. Chest thrust technique details for infants after 2025: depth, rate and exact position. AHA 2025 gives "heel of 1 hand" but no depth in the Highlights.
5. Abdominal thrusts in small children: how should a rescuer kneel, and when is a child too small (KidsHealth warns about injury)?
6. When should a rescuer give 2 breaths before compressions for an unconscious choking person (MedlinePlus 000051) versus compressions first (AHA 2025)?
7. Suction anti choking devices: Cleveland Clinic says more research is needed. Not for protocol use.
8. Pending clinician review of any step taken from these sources.
