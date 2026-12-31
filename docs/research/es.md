# Research notes: Spain

Part B of FEAT-002 (phase 2). Scope: choking (conscious and unconscious) and CPR for ages 0 to 18, lay rescuers. Quotes are in the original Spanish (or Catalan where the source is Catalan). No translation was done.

All pages below were fetched for real on **2026-12-31** (the sandbox date, the same "accessed" convention as the US and supranational notes). Nothing here comes from memory. Pages that could not be read are listed in "Unreachable or empty sources" with the reason.

Pending clinician review: this file is research input only. It is not medical advice and has not been reviewed by a clinician.

## How sources were fetched

- `curl` with a browser user agent, HTML to text, for AEPED, semFYC, OCU, Fundación Española del Corazón (FEC), CERCP, SEUP, Comunidad de Madrid, Canal Salut (Generalitat de Catalunya).
- The semFYC "guía práctica" page embeds a PDF converted to HTML, so line breaks and symbols are noisy (for example "30 √ compresiones"). The numbers were read as "30 compresiones" and "2 insuflaciones".
- The CERCP Spanish translation of the ERC 2025 Executive Summary and the Spanish AHA 2025 Highlights were downloaded as PDF from cercp.org (`/wp-content/uploads/2026/06/`) and read with pypdf. They are official translations, not independent guidance.
- A headless browser (Playwright) was used only to read pages that render client side or to run a site's own search. No bot check was bypassed. Where a site returned a WAF or bot block (Cruz Roja, Murcia Salud, SAMUR), the source is recorded as unreachable.
- YouTube: title, channel, age and description snippet were read from the public watch page and oEmbed. The transcript was not available: YouTube served "Sign in to confirm you're not a bot", which was not bypassed.

## Age band definitions used in ES sources

| Source                                 | Lactante / infant                                | Niño / child                                                       | Adulto / older        |
| -------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------ | --------------------- |
| AEPED (atragantamiento)                | "Lactantes (<1 año)"                             | "Niños mayores" (no age). Risk highest "menores de 3-4 años"       | n/a (pediatric page)  |
| semFYC (guía práctica 15.5)            | not separate                                     | "un niño" (no age); frequent "en niños menores de 5 años"          | "persona adulta"      |
| Canal Salut (Gencat)                   | "infant de menys d'un any"                       | "infant de més d'un any o ... persona adulta" (one protocol)       | same as child         |
| Comunidad de Madrid (Gregorio Marañón) | "niños menores de 1 año"                         | "niños mayores de 1 año" (no upper age)                            | n/a                   |
| CERCP / ERC 2025 (Spanish)             | "lactantes"                                      | "niños" and "adolescentes"; "niños mayores de 1 año" for technique | adult separate        |
| FEC                                    | "niños menores de un año"                        | "niños mayores de un año" (infographic only)                       | adult separate        |
| OCU                                    | "niños mayores de un año o adultos" for Heimlich | same                                                               | same                  |
| SUMMA 112 (news)                       | not separate                                     | "menores" mentioned, no ages                                       | adult depth 4 to 5 cm |

Coverage: Spanish sources split at 1 year (lactante below, "niño mayor" or "mayor de 1 año" above). Only the ERC 2025 translation names "adolescentes" and gives the 5 to 6 cm adolescent depth. No Spanish source read gives an upper age for "niño". Gap flagged: ages 8 to 18 are not addressed separately in any Spanish page outside the ERC translation.

---

## Sources

### ES-01 AEPED: Atragantamiento en la infancia: prevención y tratamiento (user supplied)

- URL: https://www.aeped.es/enfamilia/salud-en-familia/atragantamiento-infancia-prevencion-tratamiento (HTTP 200)
- Issuer: Asociación Española de Pediatría (AEP), En Familia site
- Country: Spain. Language: Spanish. Type: professional (paediatric society)
- Accessed: 2026-12-31. No publication or review date on the page. Age bands: "Lactantes (<1 año)", "Niños mayores".

Recognition: "Obstrucción leve: El niño tose, llora o puede hablar. ¿Qué hacer? Animar a toser y vigilar". "Obstrucción grave: No puede hablar ni toser; No respira o respira con dificultad; Se lleva las manos al cuello; Puede ponerse azulado. Urgencia vital: actuar de inmediato".

Mild: "No intervenir de forma brusca. Animar a toser. Observar de cerca."

Severe, lactantes (<1 año):

1. "Colocar boca abajo sobre el antebrazo"
2. "Dar 5 golpes firmes entre los omóplatos"
3. "Girar y realizar 5 compresiones torácicas"
4. "Repetir hasta resolver o pérdida de conciencia"

Severe, niños mayores:

1. "Dar 5 golpes en la espalda"
2. "Si no funciona, realizar la maniobra de Heimlich (compresiones abdominales)"
3. "Alternar ambas técnicas"

Call timing: "Llamar al 112 lo antes posible". Unconscious: "Si pierde la conciencia, iniciar reanimación cardiopulmonar". Do not: "No introducir los dedos en la boca a ciegas. No sacudir al niño." Prevention: "No ofrecer frutos secos enteros antes de los 4-5 años", cut food, supervise. Not stated: chest thrust position, back blow position for older children, CPR numbers, aftercare.

### ES-02 semFYC: Qué hacer ante un atragantamiento (user supplied)

- URL: https://www.semfyc.es/recursos-ciudadania/guia-practica/40/427 (HTTP 200)
- Issuer: Sociedad Española de Medicina de Familia y Comunitaria (semFYC), "Guía práctica de la salud", section 15.5
- Country: Spain. Language: Spanish. Type: professional (primary care society)
- Accessed: 2026-12-31. No date on the page. Age bands: "niños menores de 5 años" (frequency), "niño", "persona adulta".

Conscious:

1. "Intente que tosa. Si esto fracasa, inclínela hacia delante y dele 5 golpes en mitad de la espalda y observe si expulsa el objeto o respira."
2. "Revise la boca. Si hay algún objeto al que usted llegue con el dedo, intente sacarlo. Si no llega, no insista, pues podría introducirlo más".
3. "Si la persona sigue con problemas para respirar, abrácela por detrás, cruce sus manos sobre el estómago y comprima con fuerza hacia usted y hacia arriba hasta 5 veces".
4. "Si todo fracasa, vuelva a iniciar la secuencia: tos-5 golpes en la espalda-5 compresiones."
5. Very obese or pregnant: "realice las compresiones en el tercio inferior del tórax". On the floor: face up, kneel astride, same point.

Unconscious ("SI LA PERSONA PIERDE EL CONOCIMIENTO"):

1. "Si no respira, pida ayuda o llame a los teléfonos 112 o 061 e inicie maniobras de resucitación con compresiones torácicas con los brazos extendidos y las manos cruzadas sobre su pecho a un ritmo de 100 compresiones por minuto."
2. "Si es un niño, primero realice 5 insuflaciones y después inicie las compresiones torácicas a ritmo similar. Realice ciclos de 30 compresiones y 2 insuflaciones."
3. "Si en algún momento la persona respira, se mueve o tose, debe colocarla acostada sobre su lado derecho."

Call timing: "Ante un atragantamiento, lo mejor es que usted actúe en el acto. Al mismo tiempo envíe a alguien a pedir ayuda médica. Si está solo, primero ha de seguir las instrucciones arriba mencionadas." Numbers: 112 and 061.

Not stated: infant-specific choking technique (the page is one generic adult and child protocol, with no separate infant steps), compression depth, call timing before the cycle for a lone rescuer beyond the sentence above, aftercare. The page lists an external video and the AEPED page as further reading.

### ES-03 YouTube: "Atragantamiento en el niño" (user supplied, supporting only)

- URL: https://youtu.be/c9VvwpneKqQ (watch page https://www.youtube.com/watch?v=c9VvwpneKqQ, HTTP 200)
- Issuer: channel "riojasaludes" (45.4K subscribers), a channel whose name suggests the La Rioja health service (the owner was not verified on the page). Country: Spain. Language: Spanish. Type: video (channel owner not verified; likely regional government)
- Accessed: 2026-12-31. Title (oEmbed): "Atragantamiento en el niño". About 16K views, published about 12 years before the access date (the watch page showed "12y ago"; no exact date). Age band: "niño" (the description snippet contrasts with a smaller child).

Description snippet visible on the watch page: "Si el niño es mayor colóquelo de pie, inclinado hacia delante, con la cabeza más baja que el resto del tórax y sujétele el pecho con una mano." The full description and the transcript were not obtainable: YouTube returned "Sign in to confirm you're not a bot" for the player data. No bot check was bypassed. No steps were recorded from the video. Status: supporting, reference only.

### ES-04 CERCP: Guías ERC 2025, Resumen Ejecutivo, traducción oficial al castellano

- URL: https://cercp.org/wp-content/uploads/2026/06/Resumen%20Ejecutivo%20Gu%C3%ADas%20ERC%202025.pdf (PDF, 204 pages), linked from https://cercp.org/guias-y-manuales/ (HTTP 200)
- Issuer: Consejo Español de Resucitación Cardiopulmonar (CERCP); translation by the AESP-RCP with named Spanish reviewers. Country: Spain (translation of ERC, see supranational.md). Language: Spanish. Type: professional
- Accessed: 2026-12-31. The text states: "Traducción OFICIAL al castellano" and that the English version is official. Age bands: "lactantes", "niños", "adolescentes"; "niños mayores de 1 año".

Paediatric BLS (untrained, "los 3 pasos para salvar una vida"): "Compruebe si el niño reacciona a estímulos no dolorosos. Llame al SEM de inmediato si el niño no reacciona y siga las indicaciones del operador telefónico. RCP: Comience la RCP inmediatamente". Dispatchers use "una relación de 30:2 con 5 ventilaciones iniciales de rescate" for untrained rescuers.

Trained: "Llame al SEM inmediatamente ... Use la función manos libres de su teléfono móvil". "Realice cinco ventilaciones de rescate iniciales." "Proceda inmediatamente con 15 compresiones torácicas." "relación compresiones:ventilaciones de 15:2 si está específicamente capacitado en SVBP ...; de lo contrario, use una relación de 30:2." Compression: "Frecuencia de 100-120 por minuto"; "Comprima al menos un tercio del diámetro anteroposterior del tórax. En adolescentes utilice la recomendación de profundidad para adultos de 5-6 cm y no exceda una profundidad de 6 cm en ningún rango de edad." Infants: "técnica de los dos pulgares con las manos rodeando el tórax". Over 1 year: "una mano o dos manos". "Un único proveedor sin un teléfono móvil debe realizar RCP durante 1 minuto antes de ir a buscar ayuda." "No realice un barrido a ciegas con los dedos."

Choking (child): "Llame al SEM lo antes posible". "dé hasta 5 golpes en la espalda": infant "boca abajo sobre su antebrazo ... cabeza por debajo del nivel del tórax"; child "inclínelo hacia adelante y dé golpes entre los omóplatos". Then "hasta 5 compresiones abdominales o torácicas": infant "boca arriba ... sobre sus rodillas ... los dos pulgares sobre el esternón ... comprimiendo el esternón de forma más brusca"; child "Cierre su puño y colóquelo entre el ombligo y el extremo inferior del esternón (xifoides) ... tire bruscamente hacia adentro y hacia arriba." "Si el niño aún está consciente, repita los golpes en la espalda hasta 5 veces, alternando estos con hasta 5 compresiones abdominales o torácicas." "No utilice barridos a ciegas ... Sí puede realizar un solo barrido para eliminar una obstrucción claramente visible." "a más tardar cuando el niño pierda la consciencia". "Tan pronto como el niño quede inconsciente, inicie RCP inmediatamente con 5 ventilaciones de rescate."

Adult choking (First Aid): "dé hasta 5 golpes en la espalda ... hasta 5 compresiones abdominales ... Llame al 112, o al teléfono local de emergencias que corresponda." "Cualquier persona tratada con éxito por atragantamiento ... debe ser evaluada por un profesional sanitario".

### ES-05 CERCP: Aspectos destacados de las Guías de la AHA 2025 (traducción al español)

- URL: https://cercp.org/wp-content/uploads/2026/06/Aspectos-destacados-Guias-AHA-2025.pdf (PDF, 25 pages), linked from https://cercp.org/guias-y-manuales/
- Issuer: American Heart Association (Spanish version published by CERCP). Country: US source, Spanish text. Language: Spanish. Type: professional
- Accessed: 2026-12-31. Used as a Spanish language check of AHA 2025 (see us.md). Age bands: "niños", "lactantes", "adultos".

"En casos graves de niños con obstrucción de la vía aérea por cuerpo extraño, se deben realizar ciclos repetidos de 5 golpes en la espalda alternados con 5 compresiones abdominales hasta que se expulse el objeto o el niño deje de responder". Infants: "ciclos repetidos de 5 golpes en la espalda alternados con 5 presiones" en el pecho. Adult: "5 golpes en la espalda (palmadas), seguidos de 5 compresiones abdominales", with chest compressions "Para las pacientes en las últimas fases del embarazo, o cuando el reanimador no pueda rodear el abdomen". Unresponsive adult: "Empiece con las compresiones. Compruebe si ve un objeto en la boca antes de dar ventilaciones." The two-finger infant technique is dropped ("de los 2 dedos para la RCP de lactantes").

### ES-06 Canal Salut (Generalitat de Catalunya): Ennuegament (choking)

- URL: https://canalsalut.gencat.cat/ca/salut-a-z/p/primers-auxilis/ennuegaments/ (HTTP 200). The Spanish URL pattern (`/es/salud-a-z/...`) returns 404.
- Issuer: Departament de Salut, Generalitat de Catalunya (Canal Salut). Country: Spain (Catalonia). Language: **Catalan** (no Spanish version found). Type: government (regional)
- Accessed: 2026-12-31. Page updated "13.11.2026". Age bands: "infant de menys d'un any", "infant de més d'un any o ... persona adulta".

Infant under 1, partial: "Animeu-lo a tossir". "Eviteu introduir-li els dits a la boca 'a cegues', donar-li cops a l'esquena o fer qualsevol altra maniobra" (no back blows if breathing). Remove only if visible, "amb el dit en forma de ganxo".

Infant under 1, total: "1) Truqueu immediatament al 112". "2) 5 cops a l'esquena, entre les dues espatlles" (sat, infant face down on forearm, head below chest, "amb el taló de la mà"). "3) 5 compressions toràciques" (face up on lap, "Envolteu el tòrax ... amb les dues mans. Situeu els vostres polzes sobre el seu estèrnum"). "4) ... Alterneu" until relief or loss of consciousness. Unconscious: "Truqueu immediatament al 112 si no ho heu fet abans. Inicieu les maniobres de reanimació cardiopulmonar."

Child over 1 and adult, partial: encourage cough, same "no back blows" rule. Total: "1) Truqueu immediatament al 112". "2) 5 cops a l'esquena" (arm around, lean forward, heel of hand). "3) Maniobra d'Heimlich: 5 compressions abdominals" (fist "entre el seu melic i la seva caixa toràcica"). "4) ... Alterneu". Unconscious: call 112 and CPR.

Aftercare: "Després d'un ennuegament, la persona afectada hauria de rebre atenció mèdica, encara que sembli estar bé" (Heimlich bruising and rib fractures, airway irritation, aspirated remains). Prevention: avoid whole nuts, grapes, hard sweets before age 5.

Note: this page says the call to 112 comes first, before back blows, and that back blows must not be used while the person can still cough. That conflicts with the ERC wording of "up to 5 back blows if coughing is ineffective".

### ES-07 Canal Salut (Generalitat de Catalunya): Reanimació cardiopulmonar (RCP)

- URL: https://canalsalut.gencat.cat/ca/salut-a-z/p/primers-auxilis/reanimacio/ (HTTP 200)
- Issuer: Departament de Salut, Generalitat de Catalunya. Language: **Catalan**. Type: government (regional)
- Accessed: 2026-12-31. Page updated "25.02.2025". Age band: not specified (one adult style protocol).

"Si la víctima està inconscient, busqueu algú ràpidament perquè truqui al 112." Back, kneel, remove visible objects and non-fixed dentures, head tilt and chin lift, look and listen. "Feu compressions toràciques ... amb una freqüència d'unes 100 compressions per minut." Hands in the centre of the chest "aproximadament a la línia imaginària entre els dos mugrons". Continue until pulse returns or the emergency system arrives, recovery position if breathing. No depth, no ratio, no child or infant technique, no rescue breaths.

### ES-08 Comunidad de Madrid (Hospital Gregorio Marañón): Cómo actuar ante atragantamientos infantiles

- URL: https://www.comunidad.madrid/noticias/2026/12/29/pediatras-hospital-gregorio-maranon-explican-actuar-prevenir-posibles-atragantamientos-infantiles-motivo-uvas-nochevieja (HTTP 200)
- Issuer: Comunidad de Madrid (Consejería de Sanidad), paediatric emergency service of Hospital Gregorio Marañón. Country: Spain. Language: Spanish. Type: government (regional press release with clinician advice)
- Accessed: 2026-12-31. Published 29 December 2026. Age bands: "menores de 1 año", "mayores de 1 año".

Start: "Si el niño tose de forma enérgica, hay que acompañarle, dejarle incorporado y animarle a seguir tosiendo. Si la tos deja de ser efectiva, ... lo más importante es llamar al 112 para pedir ayuda y pasar a realizar las maniobras de desobstrucción".

Under 1 year: check mouth, hook the finger from the side only if the object is clearly seen ("nunca meteremos la mano"). "al niño sobre nuestro antebrazo, ligeramente hacia abajo y le daremos 5 golpes secos en la parte alta de la espalda (entre los omóplatos) con el talón de la mano". Then "le daremos la vuelta y le rodearemos el tórax con ambas manos, situando los dos pulgares sobre el esternón ... pero aplicando una presión más firme". "Repetiremos estas maniobras 5 y 5".

Over 1 year: same mouth check. "5 golpes secos en la espalda (entre las escápulas) apoyando al niño sobre nuestras piernas o en bipedestación". Then "maniobra de Heimlich": arms under the armpits, fist with thumb inside, other hand on top at "la boca del estómago", "un movimiento hacia arriba y hacia nosotros, apoyando la espalda del niño sobre nuestro pecho. Así 5 veces." "repetiremos estas maniobras 5 y 5". Unconscious: "comenzaremos las maniobras de reanimación cardiopulmonar" (no numbers given).

Aftercare: not stated.

### ES-09 Comunidad de Madrid (SUMMA 112): Día Mundial de la Parada Cardiorrespiratoria

- URL: https://www.comunidad.madrid/noticias/2026/10/16/summa-112-comunidad-madrid-conciencia-actuacion-ciudadana-asistencial-parada-cardiorrespiratoria (HTTP 200)
- Issuer: SUMMA 112, Comunidad de Madrid. Country: Spain. Language: Spanish. Type: government (regional emergency service, press release)
- Accessed: 2026-12-31. Published 16 October 2026. Age band: adult (menores mentioned only as workshop audience).

"Si no responde, se le debe escuchar si respira ... y ver si se eleva el tórax." "Se colocarán las manos en el centro del pecho del paciente, con los dedos entrelazados, y apoyando el talón de la mano. Posteriormente hay que comenzar a comprimir el pecho a un ritmo de 100-120 veces por minuto, entre 4 y 5 centímetros." Also states the chain of survival begins with "el reconocimiento precoz y la llamada al 112". No ratio, no breaths, no child technique. The text says to assess consciousness "aplicando estímulos dolorosos", while ERC says use no painful stimuli for children.

Related Madrid pages read for context only (no steps): the 2025-02-23 press release on SUMMA 112 training of teachers in CPR and choking, and the 2017-09-14 press release on the Hospital Niño Jesús "Guía práctica de primeros auxilios para padres" (the guide itself was not read, no download link was found on the page).

### ES-10 OCU: Cómo actuar en caso de atragantamiento

- URL: https://www.ocu.org/salud/bienestar-prevencion/consejos/atragantamiento-y-maniobra-de-heimlich (HTTP 200)
- Issuer: Organización de Consumidores y Usuarios (consumer organisation). Country: Spain. Language: Spanish. Type: NGO (consumer)
- Accessed: 2026-12-31. Dated 24 December 2018. Age bands: "niños mayores de un año o adultos".

"Si la víctima del atragantamiento puede toser, lo mejor es no intervenir ... es muy importante no palmear la espalda de la persona atragantada". If the cough is not working, "inclinarse mucho hacia delante, para darle a continuación algunas palmadas enérgicas entre los omóplatos". Then Heimlich. Obese or pregnant: fist "en mitad del esternón". Unconscious on the floor: face up, "sentarse a horcajadas", same point. "mientras alguien avisa al servicio de emergencia 112". "nunca debes tratar de extraer el objeto con las manos". No counts of back blows, no infant technique on the page. Supporting source only (dated 2018, consumer organisation). Referenced from the semFYC page.

### ES-11 Fundación Española del Corazón: RCP pediátrica y RCP (content is infographic)

- URLs: https://www.fundaciondelcorazon.com/prevencion/rcp-reanimacion-cardiopulmonar-salvar-vida/tecnicas-de-reanimacion-cardiopulmonar-pediatrica.html, https://www.fundaciondelcorazon.com/prevencion/rcp-reanimacion-cardiopulmonar-salvar-vida/tecnicas-de-reanimacion-cardiopulmonar-rcp.html and the index page (all HTTP 200)
- Issuer: Fundación Española del Corazón (FEC); "Contenido revisado por el Grupo de Trabajo de Reanimación Cardiopulmonar de la Sociedad Española de Cardiología". Country: Spain. Language: Spanish. Type: NGO / professional
- Accessed: 2026-12-31. Age bands: "niños menores de un año", "niño mayor de un año", adult.

The pages say CPR for under one year differs from adults and that for over one year "la técnica ... consiste en seis sencillos pasos", but the steps are only in infographics (images), which were not read. Text content: "Las posibilidades de supervivencia ... aumentan en hasta un 70% si se actúa antes de que lleguen los servicios de emergencias". No numbers recorded. Status: reference only. The AED page (desa.html) was not read.

### ES-12 SEUP: Nuevas Guías ERC 2025 de RCP Pediátrica y Neonatal

- URL: https://seup.org/nuevas-guias-erc-2025-de-rcp-pediatrica-y-neonatal/ (HTTP 200)
- Issuer: Sociedad Española de Urgencias de Pediatría (SEUP). Country: Spain. Language: Spanish. Type: professional
- Accessed: 2026-12-31. Dated 2025-12-16. Announces the official Spanish translation of the ERC 2025 paediatric and neonatal guidelines (https://aesp-rcp.es/index.php/guias2025/, HTTP 200, posters and summary only, not read in detail). No steps on the page itself. Status: reference only; it confirms ES-04 as the official Spanish text.

### ES-13 AEPap: Decálogo para evitar atragantamientos, intoxicaciones y accidentes infantiles en Navidad

- URL: https://aepap.org/los-pediatras-de-atencion-primaria-publican-un-decalogo-para-evitar-atragantamientos-intoxicaciones-y-accidentes-infantiles-en-navidad/ (HTTP 200)
- Issuer: Asociación Española de Pediatría de Atención Primaria (AEPap). Country: Spain. Language: Spanish. Type: professional
- Accessed: 2026-12-31. Press release dated 10 December 2026 with a decálogo as a downloaded document (Word and PDF, not read). Page text has no steps. Status: reference only. The home page and https://www.familiaysalud.es/podemos-prevenir/prevencion-de-accidentes were read, with no choking steps found.

### ES-14 CERCP, SEMES and SEMES RCP home pages

- URLs: https://cercp.org/ (HTTP 200), https://www.semes.org/ (HTTP 200), https://www.semesrcp.org/ (HTTP 200, "Página en renovación")
- Issuers: CERCP, Sociedad Española de Medicina de Urgencias y Emergencias (SEMES), SEMES RCP. Country: Spain. Language: Spanish. Type: professional
- Accessed: 2026-12-31. Organisation pages only. CERCP lists "Guías ILCOR", posters and the guide PDFs used in ES-04 and ES-05. SEMES and SEMES RCP show no choking or CPR steps (the SEMES RCP site is under renovation and lists regional contacts). Status: reference only.

---

## Unreachable or empty sources

| Source                                                        | URL tried                                                                                                 | Result                                                                                                                                                                                  |
| ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cruz Roja Española                                            | https://www.cruzroja.es/ and `/principal/web/cruz-roja/...`                                               | The home page renders empty to curl, a headless browser gets "The requested URL was rejected" (WAF), guessed first aid page HTTP 503. Sitemap has no choking or CPR page. Not bypassed. |
| Ministerio de Sanidad                                         | https://www.sanidad.gob.es/ and its search                                                                | Reachable but no choking or lay CPR page found (only "alertas y emergencias sanitarias"). Nothing to record.                                                                            |
| Servicio Andaluz de Salud / 061 Andalucía (EPES)              | https://www.sspa.juntadeandalucia.es/servicioandaluzdesalud/emergencias061, `.../urgencias-y-emergencias` | Reachable (the sitemap returns "Access Denied"). No choking or CPR content found on the pages read.                                                                                     |
| Osakidetza                                                    | https://www.osakidetza.euskadi.eus/ and sitemaps                                                          | Reachable. No choking or CPR page found in the Spanish sitemap. Nothing to record.                                                                                                      |
| SERGAS / 061 Galicia                                          | https://www.sergas.gal/ and its search "atragantamiento"                                                  | Reachable. Search page returned no results listing. Nothing to record.                                                                                                                  |
| SESCAM (Castilla-La Mancha)                                   | https://sescam.castillalamancha.es/                                                                       | Connection failed (no HTTP response). Not read.                                                                                                                                         |
| Junta de Castilla y León (Sacyl)                              | https://www.saludcastillayleon.es/ciudadanos/es/atencion-urgencias-pediatricas                            | Reachable. No choking or CPR content on the pages read.                                                                                                                                 |
| Murcia Salud                                                  | https://www.murciasalud.es/                                                                               | Redirects to a Radware bot check. Not bypassed.                                                                                                                                         |
| SAMUR-Protección Civil (Madrid)                               | https://www.samur.es/ and madrid.es SAMUR page                                                            | HTTP 403 (bot protection). Not bypassed.                                                                                                                                                |
| Ministerio del Interior                                       | https://www.interior.gob.es/                                                                              | HTTP 403. Not read.                                                                                                                                                                     |
| Protección Civil                                              | https://www.proteccioncivil.es/                                                                           | Reachable. No choking or first aid page found on the home page or in sitemaps.                                                                                                          |
| Instituto Nacional de Seguridad y Salud en el Trabajo (INSST) | https://www.insst.es/                                                                                     | Reachable. Home page has no choking or CPR content, and its search URL returns 404.                                                                                                     |
| Canal Salut Spanish pages                                     | `canalsalut.gencat.cat/es/salud-a-z/p/primeros-auxilios/atragantamiento/`                                 | HTTP 404. The Catalan pages (ES-06, ES-07) were read.                                                                                                                                   |
| YouTube transcript for ES-03                                  | watch page                                                                                                | "Sign in to confirm you're not a bot". Not bypassed. Title, channel and snippet only.                                                                                                   |

Counts: 14 numbered entries (ES-01 to ES-14). 9 have readable choking or CPR step text (ES-01, ES-02, ES-04 to ES-10). 5 are reference only (ES-03 metadata only, ES-11 infographic only, ES-12 pointer, ES-13 no steps, ES-14 organisation pages). The target of 12 Spanish sources with steps was not reachable: Cruz Roja, SAMUR and Murcia Salud block automated access, and the other regional services read have no lay choking or CPR page. Two of the nine are in Catalan (ES-06, ES-07) and one is a translation of the AHA text (ES-05).

---

## Side by side: key numbers in the ES sources read

| Topic                           | AEPED                                                       | semFYC                                                           | Canal Salut (Catalan)                                    | Madrid (Marañón)                                          | ERC 2025 ES (CERCP)                                                 |
| ------------------------------- | ----------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------- |
| Conscious infant choking        | 5 golpes entre omóplatos, 5 compresiones torácicas, repetir | no separate infant steps                                         | 5 cops a l'esquena, 5 compressions toràciques (2 polzes) | 5 golpes en el antebrazo, 5 compresiones con dos pulgares | 5 golpes en la espalda, hasta 5 compresiones torácicas (2 pulgares) |
| Conscious child choking         | 5 golpes en la espalda, Heimlich, alternar                  | tos, 5 golpes, 5 compresiones abdominales                        | 5 cops, 5 compressions abdominals, alternar              | 5 golpes en la espalda, Heimlich 5 veces, alternar        | hasta 5 golpes, hasta 5 compresiones abdominales, alternar          |
| Back blows while still coughing | animar a toser, no intervenir de forma brusca               | tos primero                                                      | not recommended ("Eviteu ... donar-li cops")             | animar a seguir tosiendo                                  | encourage cough; back blows only if cough ineffective               |
| When to call                    | "112 lo antes posible"                                      | "actúe en el acto ... envíe a alguien"; 112 or 061               | 112 immediately when total obstruction starts            | 112 when cough stops being effective                      | EMS as soon as possible, at the latest when unconscious             |
| Finger sweep                    | "No introducir los dedos ... a ciegas"                      | remove only if the finger reaches it                             | only visible, finger as a hook                           | only if clearly visible, hook from the side               | no blind sweep; single sweep if clearly visible                     |
| Unconscious choking             | iniciar RCP                                                 | child: 5 insuflaciones then 30:2; compressions about 100 per min | call 112, start CPR                                      | start CPR                                                 | CPR with 5 initial rescue breaths                                   |
| Compression depth               | n/a                                                         | n/a                                                              | n/a                                                      | n/a                                                       | at least one third AP; 5 to 6 cm adolescents, max 6 cm              |
| Rate                            | n/a                                                         | about 100 per minute                                             | about 100 per minute                                     | n/a                                                       | 100 to 120 per minute                                               |
| Ratio                           | n/a                                                         | 30:2                                                             | n/a                                                      | n/a                                                       | 15:2 if trained in PBLS, otherwise 30:2                             |
| Aftercare                       | not stated                                                  | not stated                                                       | see a doctor even if fine                                | not stated                                                | evaluate after abdominal or chest thrusts (adult section)           |

---

## Agreements

1. Mild obstruction (effective cough): encourage coughing and watch (AEPED, semFYC, Madrid, ERC ES, OCU). Gencat agrees and also says do nothing else.
2. Severe infant obstruction: 5 back blows then 5 chest thrusts, alternate until relief or unconsciousness (AEPED, Gencat, Madrid, ERC ES). No abdominal thrusts for under 1 year.
3. Severe obstruction over 1 year: 5 back blows then 5 abdominal thrusts (Heimlich), alternate (AEPED, Gencat, Madrid, semFYC, ERC ES, OCU).
4. No blind finger sweep. A visible object may be removed (AEPED, semFYC, Gencat, Madrid, ERC ES, OCU).
5. When the person becomes unconscious: start CPR (all sources).
6. The emergency number is 112 (AEPED, semFYC, Gencat, Madrid, ERC ES). semFYC also gives 061.
7. For pregnancy or obesity, use chest thrusts (semFYC, OCU, AHA ES). No Spanish page gives infant or child exceptions.
8. CPR rate 100 per minute or higher (semFYC, Gencat, SUMMA 112, ERC ES).

## Discrepancies

1. Back blows while the person is still breathing: Gencat says "Eviteu ... donar-li cops a l'esquena" in partial obstruction and OCU says not to slap the back of a person who can cough. AEPED, Madrid and ERC ES start back blows only when coughing fails. The semFYC page tries cough then blows.
2. Call timing: Gencat says call 112 as soon as total obstruction starts (before back blows). AEPED says "lo antes posible". ERC ES says call as soon as possible. semFYC says act first, send someone to call, and a lone rescuer follows the steps first. Madrid says call when the cough stops being effective.
3. Unconscious choking and CPR start: semFYC says compressions at about 100 per minute for an adult and 5 breaths first for a child. ERC ES says 5 breaths then compressions for children. AHA ES says start with compressions and check the mouth.
4. Compression depth: SUMMA 112 says "entre 4 y 5 centímetros" for adults. ERC ES says 5 to 6 cm for adolescents and adults.
5. Rate: semFYC and Gencat "100" (or "unas 100"). ERC ES and SUMMA 112 "100-120".
6. Assessing response: SUMMA 112 mentions painful stimuli. ERC ES says "estímulos no dolorosos" for children.
7. Child upper age: no Spanish source gives an age. The ERC translation uses "niños y adolescentes".
8. Pages are heterogeneous: AEPED has no CPR numbers, semFYC has no infant choking steps, Gencat is in Catalan and does not give CPR depth or ratio, OCU is dated 2018.
9. semFYC says to lay a person who recovers on their right side. The other Spanish pages read only say recovery position or give no instruction.
10. Removing an object by finger: Gencat and Madrid allow a hooked finger only when the object is visible. semFYC allows it if the finger reaches the object, and AEPED forbids blind finger use.

## Open medical questions

1. Which call timing should the Spanish protocol use for choking: call before back blows (Gencat), when the cough fails (Madrid, ERC), or after the first cycle (semFYC suggests acting first)?
2. Should the app tell users not to give back blows while the child can still cough (Gencat, OCU), as the ERC wording implies, and how should that appear in the steps?
3. Which compression depth for adults and adolescents: 5 to 6 cm (ERC) or 4 to 5 cm (SUMMA 112)?
4. Where does the child technique end (age)? No Spanish page defines it, and the ERC text says children and adolescents with a depth rule only for adolescents.
5. Which Spanish regional or national government page can serve as the primary Spanish government citation for lay CPR? Cruz Roja and SAMUR were blocked and the Ministerio de Sanidad has no page. Catalonia is in Catalan.
6. Should the ES protocol follow ERC 2025 (15:2 only if PBLS-trained) or semFYC (30:2 only) for rescuers?
7. Transcript of the YouTube video (ES-03) is not available, so the video cannot be cited for steps.
8. Pending clinician review of any step taken from these sources.
