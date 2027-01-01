# v2 figure art: accuracy notes

Source of truth for every v2 frame. Each frame follows the app protocol data in `src/data/protocols/{us,uk,es}/{infant,child,older}.{en,es}.json` (US is the default) and the research in `docs/research/`. Node ids are as they appear in the JSON graph. Maneuver nodes hold `actions[]` with `id`, `setup[]` and `text`; these are written `maneuver > back-blows` below. All quotes are verbatim from the files.

Captions are short poster versions of the node text. Where a caption is a shortened quote, the full node text is listed under "Follows".

## Frames

### 1. Check (can they cough, speak or breathe?)

- **Nodes:** `assess` (all bands), `cough-watch`, `cough-check`.
- **Follows (US infant):** "Is the baby coughing hard or crying strongly?" Options: "Yes, strong cough or cry" / "No, silent or turning blue". US child: "Can the child cough, speak or cry strongly?". US older: "Can the person cough, speak or breathe?".
- **Caption EN:** "Can they cough, speak or breathe?"
- **Caption ES:** "¿Puede toser, hablar o respirar?" (ES nodes: "¿El niño puede toser, hablar o llorar con fuerza?", "¿La persona puede toser, hablar o respirar?")
- **Poses and landmarks:** adult facing a child or adult who grips the throat with one or both hands, mouth open, no sound. Rescuer close, hand near the shoulder, not touching the back.
- **UK/ES differences:** none in the question. ES infant: "¿El bebé tose con fuerza o llora con fuerza?".
- **Wrong variant (sourced):** the strong-cough state is "let them cough", so hitting the back of a coughing person is wrong.
  - US infant `cough-watch` note: "Do not give back blows or put fingers in the mouth."
  - US child and older `cough-watch` note: "Do not hit the back or put fingers in the mouth."
  - ES `cough-watch` note: "No le des golpes en la espalda ni le metas los dedos en la boca."
  - Research `es.md` line 171: "es muy importante no palmear la espalda de la persona atragantada" (while the person can cough).

### 2. Call (emergency call, speaker on)

- **Nodes:** `call-help`, `call-shout`, `u-aed`.
- **Follows (US):** `call-help` "Call 911 and put it on speaker." note "Do not delay first aid."; `call-shout` "Shout for help and send someone to call 911."
- **Caption EN:** "Call 911 on speaker. Shout for help." (UK: "Call 999", ES: "Llama al 112")
- **Caption ES:** "Llama al 112 y ponlo en manos libres. Pide ayuda a gritos." (`call-help`, `call-shout`)
- **Poses and landmarks:** seated rescuer holding a phone upright in one fist near the chest, sound arcs, baby on the lap. No second bystander and no free hand on the person are drawn. The figure shows no number. The captioned EN PNGs do print "Call 911" (US text), so UK and ES users must use the `-notext` files and supply the number from app text.
- **UK/ES differences:** UK `call-help` "Call 999, put it on speaker and keep the baby with you." note "112 also reaches emergency services." ES uses 112. Number is data, so the figure art shows none; only the US captioned PNGs carry 911.
- **Wrong variant (sourced):** delaying first aid to make a call. Note on `call-help`: "Do not delay first aid." (ES: "No retrases la maniobra."). Low value as a picture, optional.

### 3. Infant forearm hold (setup for back blows)

- **Nodes:** `maneuver > back-blows > setup[0]` (infant).
- **Follows (US):** "Lay the baby face down along your forearm, head lower than the body." spoken adds "Support the baby's jaw."
- **Caption EN:** "Face down on your forearm, head lower than the body. Support the jaw."
- **Caption ES:** "Boca abajo sobre tu antebrazo, con la cabeza más baja. Sujeta bien la cabeza del bebé." (The ES node says "cabeza" where the US text says jaw, so the ES caption says head on purpose.)
- **Poses and landmarks:** adult seated or kneeling, baby prone along the forearm, forearm resting on the thigh, adult hand spread around the baby's jaw with thumb and fingers on each side of the jaw (not the throat), baby head lower than the body, baby face visible. Research `us.md` line 142: "Point the infant's head downward, lower than the body."
- **UK/ES differences:** UK note: "Rest your arm on your thigh and support the head." ES note: "Sujeta bien la cabeza del bebé."
- **Wrong variant (sourced):** not in the protocol data as a node. Research `uk.md` line 53 and line 88: "Do not hold the child upside down." and "Do not hold upside down." The wrong variant would show the baby held head down with no forearm support, which is only justified by the UK research, not by node text. Use only if labelled from that quote.

### 4. Infant back blows

- **Nodes:** `maneuver > back-blows` (infant), `animation: back-blows-infant`, `count: 5`.
- **Follows (US):** "Give 5 firm blows between the shoulder blades with your palm." UK: "Give up to 5 firm blows between the shoulder blades with your palm heel." ES: "Da hasta 5 golpes secos entre los omóplatos con el talón de la mano."
- **Caption EN:** "5 firm blows between the shoulder blades."
- **Caption ES:** "Hasta 5 golpes secos entre los omóplatos con el talón de la mano."
- **Poses and landmarks:** same hold as frame 3; free hand heel (palm) striking between the shoulder blades, a red force arrow pointing into the upper back, count "5" badge. Close-up magnifier on the heel of the hand between the shoulder blades.
- **UK/ES differences:** UK and ES say "up to 5" and add "Check the mouth after each blow" (UK note) / "Saca el objeto solo si lo ves con claridad" (ES). UK names "palm heel".
- **Wrong variant (sourced):**
  - Fingers in the mouth: `caution` "Remove an object only if you see it. Never sweep blindly with a finger." (ES: "No metas los dedos a ciegas.")
  - Research `us.md` line 332: "No blind finger sweep. Remove an object only if visible".

### 5. Infant chest thrusts

- **Nodes:** `maneuver > chest-thrusts` (infant): `setup[0]`, `setup[1]`, `text`, `animation: chest-thrusts-infant`, `count: 5`.
- **Follows (US):** setup "Turn the baby face up on your thigh, head supported and lower." and "Put two thumbs on the lower breastbone, just below the nipple line." (spoken: "Wrap your fingers around the chest."); text "Give 5 sharp chest thrusts." note "Do not use abdominal thrusts on a baby."
- **Caption EN:** "Face up on your thigh. Two thumbs on the lower breastbone. 5 sharp chest thrusts."
- **Caption ES:** "Boca arriba. Dos pulgares en la mitad inferior del esternón." Uses the ES node wording "mitad inferior del esternón".
- **Poses and landmarks:** baby supine on the adult's thigh, head supported and lower than the chest, two thumbs side by side just below the nipple line on the lower half of the sternum, fingers wrapping the ribcage and back. Red force arrow pointing down and in. Not two fingers, not over the belly.
- **UK/ES differences:** UK: "Put two thumbs a finger's width below the nipple line, fingers round the chest." and note "Do not squeeze the baby's belly." ES: "Rodea su pecho y pon los dos pulgares en la mitad inferior del esternón." AHA 2025 (research `us.md` line 232, decisions-us.md line 18 to 22) prefers the heel of one hand; the app resolves to two thumbs encircling (ERC). The art follows the app: two thumbs.
- **Wrong variant (sourced):**
  - Abdominal thrusts on a baby: `note` "Do not use abdominal thrusts on a baby." Research `us.md` line 232: "Abdominal thrusts are not recommended in infants."
  - UK note: "Do not squeeze the baby's belly."
  - Two-finger technique: research `us.md` line 245: "The long-used 2-finger technique for infant CPR is no longer recommended." (CPR context; only use for frame 6.)

### 6. CPR infant

- **Nodes:** `u-lay`, `u-look`, `u-airway`, `u-breaths`, `u-cpr` (infant), `animation: cpr-compressions-infant`.
- **Follows (US):** `u-cpr` "Push 30 times with two thumbs on the lower breastbone, fingers around the chest." note "Push down about 1.5 inches (4 cm), 100 to 120 a minute. Let the chest rise." `u-breaths` "Cover the baby's mouth and nose and give 5 one-second breaths."
- **Caption EN:** "30 pushes, two thumbs on the lower breastbone, about 4 cm deep."
- **Caption ES:** "30 compresiones con los pulgares en la mitad inferior del esternón. Hunde un tercio (unos 4 cm)."
- **Poses and landmarks:** baby supine on a firm flat surface, adult kneeling at the side, both hands encircling the chest, two thumbs side by side on the lower sternum just below the nipple line, fingers wrapped round to the back. Magnifier on the thumbs. Short depth cue: about a third of the chest. Breaths variant: mouth covers baby's mouth and nose, head neutral.
- **UK/ES differences:** UK: "Push down about 4 cm (a third)". UK `u-alone`: "do CPR for 1 minute" (US: 2 minutes). UK `u-airway`: "Keep the baby's head neutral and lift the chin." ES `u-breaths`: "Da 5 insuflaciones de 1 segundo, tu boca sobre su boca y nariz." The UK and ES `u-alone` differ from the US; the art must not show a duration.
- **Wrong variant (sourced):**
  - Two fingers: research `us.md` line 245 and line 265: "The long-used 2-finger technique for infant CPR is no longer recommended." and "two fingers along the sternum was eliminated". Research `us.md` line 322 shows Sacramento still teaches "2 or 3 fingers" and Cleveland Clinic "a couple of fingers".
  - Shaking to wake the baby: research `us.md` line 171: "Never shake an infant." and `es.md` line 60: "No sacudir al niño." (Not in a node.)
  - Blind finger sweep: `u-look` note "Never sweep blindly with a finger." (ES: "No metas los dedos a ciegas.")

### 7. Child and adult back blows

- **Nodes:** `maneuver > back-blows` for child and older, `animation: back-blows-child`, `count: 5`.
- **Follows (US child):** setup "Kneel behind the child, lean them forward and support the chest."; text "Give 5 firm blows between the shoulder blades with the heel of your hand." US older setup: "Stand behind, lean the person forward and support the chest."
- **Caption EN:** "Lean them forward, support the chest. 5 firm blows between the shoulder blades with the heel of your hand."
- **Caption ES:** "Inclínalo hacia delante y sujeta su pecho. Hasta 5 golpes secos entre los omóplatos con el talón de la mano."
- **Poses and landmarks:** rescuer behind and slightly to the side, one arm across the front of the chest supporting, person bent forward until the chest is near parallel to the ground (research `us.md` line 127), head lower than the chest. Heel of the free hand between the shoulder blades, red arrow. For a child the rescuer kneels.
- **UK/ES differences:** UK child: "Stand or kneel behind, lean the child forward, support the chest." plus "Less force for a smaller child." ES: "Colócate detrás, inclina al niño hacia delante y sujeta su pecho."
- **Wrong variant (sourced):** standing upright person being hit on the back without leaning forward is only implied by the setup text ("lean ... forward"). Not a stated mistake, so no Wrong variant unless wording comes from the setup line. Finger in mouth: see frame 4 quotes (`caution`).

### 8. Abdominal thrusts

- **Nodes:** `maneuver > abdominal-thrusts` (child and older), `animation: abdominal-thrusts`, `count: 5`. Older band also has `maneuver-chest > chest-thrusts` for late pregnancy or when the belly cannot be reached (`which-thrust`).
- **Follows (US child):** setup "Stand or kneel behind, arms round the belly, fist above the navel." (spoken: "Keep the fist well below the breastbone."); text "Give 5 quick thrusts in and up, other hand over the fist." note "Do not squeeze the rib cage."
- **Caption EN:** "Arms round the belly, fist above the navel. 5 quick thrusts in and up."
- **Caption ES:** "Rodea su abdomen, puño entre ombligo y esternón. Hasta 5 tirones hacia dentro y arriba."
- **Poses and landmarks:** rescuer behind, arms around the waist, thumb side of the fist against the abdomen above the navel and well below the breastbone (research `us.md` lines 46 and 128), other hand grasping the fist. Red arrow pointing in and up, at an angle. Magnifier on the fist position. Optional variant for `maneuver-chest`: fist on the middle of the breastbone between the nipples, thrust straight back (research `us.md` line 129); ES: "puño en el tercio inferior del tórax".
- **UK/ES differences:** UK: fist "between navel and breastbone", "sharp thrusts". ES: "tirones" (pulls) toward in and up. ES older chest version: "comprime hacia ti".
- **Wrong variant (sourced):**
  - Squeezing the rib cage: `note` "Do not squeeze the rib cage." (US child and older, UK child and older). Research `us.md` line 46: "Do not squeeze the rib cage."
  - Fist too high on the breastbone: spoken text "Keep the fist well below the breastbone." Research `us.md` line 128: "just above the person's navel, well below the breastbone".

### 9. CPR child and adult

- **Nodes:** `u-lay`, `u-look`, `u-airway` / `u-airway5`, `u-breaths` / `u-breaths5`, `u-cpr` (child and older), `animation: cpr-compressions-child` and `cpr-compressions-adult`.
- **Follows (US child):** "Push 30 times, heel of one or two hands on the lower breastbone." note "Push down about 2 inches (5 cm), 100 to 120 a minute. Let the chest rise." US older: "Push 30 times in the centre of the chest, hands stacked, arms straight." note "Push down 2 to 2.4 inches, 100 to 120 a minute. Let the chest rise."
- **Caption EN:** "30 pushes in the centre of the chest, hands stacked, arms straight."
- **Caption ES:** "30 compresiones en el centro del pecho, manos superpuestas, brazos rectos." (ES child: "Haz 30 compresiones con una o dos manos en la mitad inferior del esternón.")
- **Poses and landmarks:** person supine on the floor, rescuer kneeling at the chest, heel of one hand on the lower half of the breastbone and the other hand on top with fingers interlaced and lifted off the ribs, elbows locked, shoulders directly over the hands, red arrow straight down. Child: one or two hands per size. Breaths variant: head tilted back, chin lifted, nose pinched.
- **UK/ES differences:** UK older: "Push down 5 to 6 cm" and the `u-age` decision ("Is this a child or teenager, not yet an adult?" note "If you are not sure, treat the person as an adult."). UK child: "Push down about 5 cm (a third)". ES older: "Hunde el pecho de 5 a 6 cm". UK and ES `u-alone`: 1 minute; US 2 minutes. US older has no `u-alone`, `u-look` or breaths phase in the graph.
- **Wrong variant (sourced):**
  - Bent elbows or hands too low: not stated in node text. Research `us.md` line 185 says "elbows locked". A bent-elbow variant is supported only by that line.
  - Blind finger sweep: `u-look` note (same as frame 6).

### 10. Unresponsive, lower to the ground

- **Nodes:** `u-lay` (all bands). Exit from `maneuver.exits.unresponsive`: "Not responding" (ES: "No responde").
- **Follows (US older):** "Lay the person on the back on a firm, flat surface." UK older: "Lower the person gently to the ground, on their back." ES older: "Túmbala con cuidado en el suelo, boca arriba." Infant and child US: "Lay the baby on the back on a firm, flat surface." / "Lay the child on the back on a firm, flat surface."
- **Caption EN:** "Not responding? Lay them on their back on a firm, flat surface." (US `u-lay` wording. UK "lower gently" is not used. The ES caption keeps the ES node wording.)
- **Caption ES:** "¿No responde? Túmbala con cuidado en el suelo, boca arriba."
- **Poses and landmarks:** rescuer behind the standing or seated person, arms under the armpits and supporting the head, lowering them to the floor on their back; then person supine, head turned neutral. AED fetch is a separate `u-aed` note (UK: "Do not fetch it yourself." ES: "No lo busques tú.").
- **UK/ES differences:** UK and ES older wording is "lower gently", US is "lay on back on a firm, flat surface". US `u-alone` (child, infant): "If alone, do CPR for 2 minutes, then go for help." UK and ES: 1 minute.
- **Wrong variant (sourced):** none found for lowering. Do not invent one. Rescuer leaving to fetch the AED alone is covered by the UK note "Do not fetch it yourself." and ES "No lo busques tú." (older band only).

### 11. Repeat until help arrives (badge)

- **Nodes:** `maneuver.actions` (back blows then thrusts, cycle), `maneuver.exits` ("It came out" > `recovered`, "Not responding" > `u-lay`), `u-cpr` `caution`, `emergency-services` (terminal, `animation: help-arrives`).
- **Follows (US child `u-cpr` caution):** "Keep going until help arrives, they recover, or you cannot continue." `emergency-services`: "Let the emergency team take over and follow their instructions."
- **Caption EN:** "Repeat until help arrives."
- **Caption ES:** "Repite hasta que llegue la ayuda." (`u-cpr` caution ES: "Sigue hasta que llegue la ayuda, se recupere o no puedas continuar.")
- **Poses and landmarks:** two circular arrows joining a back blow hand and a fist, each marked with a circled "5" (alternating cycle of 5 and 5). No "5 + 5" label is drawn. No people.
- **UK/ES differences:** "up to 5" in UK and ES. `recovered` notes differ: US "Watch for a cough that does not go away, fever, trouble swallowing or breathing, or wheezing.", UK child "A child who had abdominal thrusts should be seen in hospital.", ES "Tras compresiones abdominales, debe verlo un profesional sanitario." Not for the badge.
- **Wrong variant (sourced):** none. Do not add one.

## Mistakes found in data and research (allowed for Wrong variants)

Only the items below are backed by text. Anything not listed must not get a Wrong variant.

| Mistake                                              | Frame      | Source quote                                                                                                                                          |
| ---------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hitting the back of someone who is coughing strongly | 1          | "Do not give back blows or put fingers in the mouth." (US infant `cough-watch`); "Do not hit the back or put fingers in the mouth." (US child, older) |
| Fingers in the mouth, blind sweep                    | 1, 4, 6, 9 | "Never sweep blindly with a finger." (`caution`, `u-look` note); ES "No metas los dedos a ciegas."                                                    |
| Abdominal thrusts on a baby                          | 5          | "Do not use abdominal thrusts on a baby." (US infant); UK "Do not squeeze the baby's belly."                                                          |
| Squeezing the rib cage                               | 8          | "Do not squeeze the rib cage." (child and older, US and UK)                                                                                           |
| Fist too high, on the breastbone                     | 8          | "Keep the fist well below the breastbone." (spoken, US child and older)                                                                               |
| Two-finger infant compressions                       | 6          | "The long-used 2-finger technique for infant CPR is no longer recommended." (`docs/research/us.md` line 245)                                          |
| Shaking an infant to check response                  | 6          | "Never shake an infant." (`docs/research/us.md` line 171); ES "No sacudir al niño." (`docs/research/es.md` line 60)                                   |
| Holding the child upside down                        | 3          | "Do not hold the child upside down." (`docs/research/uk.md` line 53)                                                                                  |
| Delaying first aid to call                           | 2          | "Do not delay first aid." (`call-help`); ES "No retrases la maniobra."                                                                                |
| Leaving to fetch the AED yourself (older band)       | 10         | "Do not fetch it yourself." (UK `u-aed`); ES "No lo busques tú."                                                                                      |

Not found in data or research, so no Wrong variant: head tilt too far on an infant, wrong hand placement for child back blows, bent elbows on CPR (only "elbows locked" in research `us.md` line 185, no explicit "do not").

## Regional differences that affect art

- **Emergency number:** US 911, UK 999, ES 112. The figures show no number. The captioned EN frame 2 prints 911, so non-US use needs the `-notext` file.
- **Infant chest thrust technique:** app resolves to two thumbs encircling (ERC). AHA 2025 prefers heel of one hand. Art follows the app.
- **`u-alone` duration:** US 2 minutes, UK and ES 1 minute. Keep durations out of the art.
- **Back blow wording:** US "5", UK and ES "up to 5". Use a count badge of 5 and let text carry "up to".
- **Units:** US inches and cm, UK and ES cm only. Do not draw numeric depths on the figures.
- **Older band:** `which-thrust` decides abdominal thrusts or chest thrusts (late pregnancy or cannot reach round the belly). Chest-thrust variant is an optional extra for frame 8.
