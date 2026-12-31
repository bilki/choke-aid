import type { Language } from '../domain/countries';

const en = {
  appTitle: 'Choke Aid',
  countryTitle: 'Where are you?',
  countryHelp: 'This sets the emergency number and the language.',
  countryUS: 'United States',
  countryUK: 'United Kingdom',
  countryES: 'Spain',
  childTitle: 'Add a child (optional)',
  childHelp:
    'Saved only on this device. You can skip this and pick an age group instead.',
  nameLabel: 'Name or nickname (optional)',
  birthMonthLabel: 'Birth month',
  birthYearLabel: 'Birth year',
  selectPlaceholder: 'Select',
  saveChild: 'Save and continue',
  skipChild: 'Skip for now',
  back: 'Back',
  errorBirthRequired: 'Choose a birth month and year.',
  errorBirthFuture: 'The birth date cannot be in the future.',
  settingsTitle: 'Settings',
  openSettings: 'Settings',
  closeSettings: 'Done',
  countrySetting: 'Country',
  profilesTitle: 'Child profiles',
  noProfiles: 'No profiles yet.',
  addProfile: 'Add child',
  editProfile: 'Edit',
  deleteProfile: 'Delete',
  confirmDelete: 'Confirm delete',
  cancel: 'Cancel',
  save: 'Save',
  unnamed: 'Child',
  ageMonths: '{n} months old',
  ageYears: '{n} years old',
  backupTitle: 'Backup',
  exportBackup: 'Export backup',
  importBackup: 'Import backup',
  importSuccess: 'Backup imported.',
  importConfirmTitle: 'Replace your data with this backup?',
  importConfirmBody:
    'Importing replaces all profiles and the country on this device. This cannot be undone.',
  importConfirmCurrent:
    'On this device now. Profiles: {n}. Country: {country}.',
  importConfirmIncoming: 'In the backup. Profiles: {n}. Country: {country}.',
  importConfirmAction: 'Replace my data',
  importCancelled: 'Import cancelled. Your data was not changed.',
  countryNotSet: 'not set',
  importErrorInvalidJson:
    'This file is not valid JSON. Your data was not changed.',
  importErrorNotObject:
    'This file is not a Choke Aid backup. Your data was not changed.',
  importErrorVersion:
    'This backup has an unsupported version. Your data was not changed.',
  importErrorData:
    'This backup is missing or has invalid data. Your data was not changed.',
  importErrorRead: 'The file could not be read. Your data was not changed.',
  emergencyNumber: 'Emergency number: {n}',
  home: 'Home',
  homePrompt: 'What do you need?',
  protocolButton: 'Protocol',
  protocolSub: 'Step by step help now',
  guideButton: 'Guide',
  guideSub: 'Learn before an emergency',
  disclaimerTitle: 'Before you continue',
  disclaimerBody:
    'This app is not a substitute for first aid training or emergency services. The content in this version is pending clinician review and has not been medically verified.',
  disclaimerContinue: 'I understand, continue',
  groupInfant: 'Baby (under 1)',
  groupChild: 'Child (1 to 7)',
  groupOlder: 'Older child or adult (8+)',
  callEmergency: 'Call {n}',
  phoneQuestion: 'Can you call emergency services from this phone?',
  phoneYes: 'Yes',
  phoneNo: 'No',
  startWho: 'Who needs help?',
  startButton: 'Start: {who}',
  aboutTitle: 'About and disclaimer',
  aboutShow: 'Show the disclaimer',
  aboutReview: 'Content is pending clinician review.',
  emergencyBarLabel: 'Emergency',
  unavailableTitle: 'Not available yet',
  unavailableBody:
    'Step by step help for this age group is not available yet. Call the emergency number now.',
  next: 'Next',
  startOver: 'Start over',
  restartAsk: 'Start over from the beginning?',
  restartConfirm: 'Yes, start over',
  restartCancel: 'Cancel',
  backAsk: 'Leave this step?',
  backStay: 'Stay',
  backLeave: 'Leave',
  cprCount: '{n} of {total}',
  cprBreaths: '{n} breaths',
  loopCycle: 'Cycle {n}',
  muteVoice: 'Mute voice',
  creditsTitle: 'Voice credits',
  backHome: 'Home',
  guideTitle: 'Guide',
  guideIntro:
    'Learn what to do before it happens. Every step comes from the same sources as the step by step help.',
  guideAgeLabel: 'Age group',
  guideLoading: 'Loading the guide',
  guideJump: 'Jump to a section',
  guideBandInfant: 'Baby, under 1',
  guideBandChild: 'Child, 1 to 7',
  guideBandOlder: 'Age 8 and up, adults',
  guideSectionRecognise: 'Spot the signs',
  guideSectionAct: 'What to do',
  guideSectionRhythm: 'Rhythm',
  guideSectionDont: 'Take care',
  guideSectionCountry: 'In your country',
  guideSectionSources: 'Sources',
  guidePhaseChoking: 'While they are awake',
  guidePhaseUnresponsive: 'If they become unresponsive',
  guideStepCall: 'Call',
  guideStepShout: 'Shout for help',
  guideStepBackBlows: 'Back blows',
  guideStepChestThrusts: 'Chest thrusts',
  guideStepAbdominalThrusts: 'Abdominal thrusts',
  guideStepLay: 'Lay down',
  guideStepAed: 'AED',
  guideStepLoneRescuer: 'If alone',
  guideStepLookMouth: 'Look in the mouth',
  guideStepOpenAirway: 'Open the airway',
  guideStepRescueBreaths: 'Rescue breaths',
  guideStepCpr: 'CPR',
  guideIf: 'If: {question} {answer}',
  guideUnavailable:
    'The Guide is not available for this country and age group. Use the step by step help, and call the emergency number first.',
  guideRhythmCompressions: '{n} compressions',
  guideRhythmBreaths: '{n} breaths',
  guideRhythmRate: '{min} to {max} a minute',
  guideRhythmDepth: 'Depth: {depth}',
  guideNoteEmergencyNumber: 'Emergency number: {text}',
  guideNoteCallExtra: 'Call',
  guideNoteDepth: 'CPR depth',
  guideNoteLoneRescuer: 'Alone with no phone',
  guideNoteUnder18: 'Under 18',
  guideSourcesCount: 'Based on {n} sources',
  guideCtaProtocol: 'Start step by step help',
  guideCtaCall: 'Call {n}',
  guideVersion: 'Content version {version}, {date}',
  guideDocsLink: 'Project documentation (roadmap, methodology, sources)',
  updateAvailable: 'A new version is ready.',
  updateAction: 'Update',
  updateDismiss: 'Later',
  saveErrorMessage:
    'Your changes could not be saved on this device, so they will be lost when you close the app. Export a backup to keep them.',
  saveErrorDismiss: 'Dismiss',
  installApp: 'Install app',
  installIosHint: 'Install: tap Share, then Add to Home Screen.',
  installDismiss: 'Dismiss',
  updateSettingsLabel: 'App update',
  contentVersionLabel: 'Protocol content version',
  contentVersionUnknown: 'not available yet',
  appVersionLabel: 'App version',
  'anim-check-response':
    'A child standing, with sound lines from the mouth and a question mark: can they cough, speak or cry strongly?',
  'anim-check-breathing':
    'A standing person with arrows around the chest and an eye watching: is the cough weak or silent, or is breathing hard?',
  'anim-cough-encourage':
    'A person coughing while a helper stands close and watches. No hitting the back.',
  'anim-call-emergency': 'A person shouting for help and a phone on speaker.',
  'anim-back-blows-child':
    'A person leaning forward while a helper behind them supports the chest with one arm and gives blows between the shoulder blades with the heel of the other hand.',
  'anim-back-blows-infant':
    "A baby face down along the helper's forearm with the head lower than the body, and the helper's other hand giving blows between the shoulder blades.",
  'anim-abdominal-thrusts':
    'A helper standing behind, arms around the belly, with a fist just above the navel covered by the other hand, thrusting inward and upward.',
  'anim-chest-thrusts-adult':
    'A helper standing behind, arms around the chest, with a fist on the middle of the breastbone covered by the other hand, thrusting straight back.',
  'anim-chest-thrusts-infant':
    "A baby face up on the helper's thigh, head supported and lower than the body, with two thumbs side by side on the breastbone pressing down.",
  'anim-look-in-mouth':
    'An open mouth with a visible object being taken out, and an eye looking in.',
  'anim-lay-on-back':
    'A person being laid on their back on a firm, flat surface.',
  'anim-cpr-compressions-adult':
    'A person lying on their back and a helper kneeling beside them, pushing down with both hands on the centre of the chest with straight arms. 30 pushes.',
  'anim-cpr-compressions-child':
    'A child lying on their back and a helper pushing down with the heel of one hand on the breastbone. 30 pushes.',
  'anim-cpr-compressions-infant':
    'A baby lying on their back and two thumbs side by side on the breastbone, fingers wrapped around the chest, pressing down. 30 pushes.',
  'anim-rescue-breaths':
    'A helper breathing into the mouth of a person lying on their back, and the chest rising.',
  'anim-recovered':
    'A person standing with a check mark and a medical cross: get medical help even if they seem fine.',
  'anim-help-arrives':
    'Emergency help walking up to the person on the ground and taking over.',
} as const;

export type TranslationKey = keyof typeof en;

const es: Record<TranslationKey, string> = {
  appTitle: 'Choke Aid',
  countryTitle: '¿Dónde estás?',
  countryHelp: 'Esto define el número de emergencias y el idioma.',
  countryUS: 'Estados Unidos',
  countryUK: 'Reino Unido',
  countryES: 'España',
  childTitle: 'Añadir un niño (opcional)',
  childHelp:
    'Se guarda solo en este dispositivo. Puedes omitirlo y elegir un grupo de edad.',
  nameLabel: 'Nombre o apodo (opcional)',
  birthMonthLabel: 'Mes de nacimiento',
  birthYearLabel: 'Año de nacimiento',
  selectPlaceholder: 'Seleccionar',
  saveChild: 'Guardar y continuar',
  skipChild: 'Omitir por ahora',
  back: 'Atrás',
  errorBirthRequired: 'Elige un mes y un año de nacimiento.',
  errorBirthFuture: 'La fecha de nacimiento no puede ser futura.',
  settingsTitle: 'Ajustes',
  openSettings: 'Ajustes',
  closeSettings: 'Hecho',
  countrySetting: 'País',
  profilesTitle: 'Perfiles de niños',
  noProfiles: 'Aún no hay perfiles.',
  addProfile: 'Añadir niño',
  editProfile: 'Editar',
  deleteProfile: 'Eliminar',
  confirmDelete: 'Confirmar eliminación',
  cancel: 'Cancelar',
  save: 'Guardar',
  unnamed: 'Niño',
  ageMonths: '{n} meses',
  ageYears: '{n} años',
  backupTitle: 'Copia de seguridad',
  exportBackup: 'Exportar copia',
  importBackup: 'Importar copia',
  importSuccess: 'Copia importada.',
  importConfirmTitle: '¿Reemplazar tus datos con esta copia?',
  importConfirmBody:
    'Al importar, se reemplazan todos los perfiles y el país de este dispositivo. No se puede deshacer.',
  importConfirmCurrent:
    'Ahora en este dispositivo. Perfiles: {n}. País: {country}.',
  importConfirmIncoming: 'En la copia. Perfiles: {n}. País: {country}.',
  importConfirmAction: 'Reemplazar mis datos',
  importCancelled: 'Importación cancelada. Tus datos no se han cambiado.',
  countryNotSet: 'sin definir',
  importErrorInvalidJson:
    'Este archivo no es JSON válido. Tus datos no se han cambiado.',
  importErrorNotObject:
    'Este archivo no es una copia de Choke Aid. Tus datos no se han cambiado.',
  importErrorVersion:
    'Esta copia tiene una versión no compatible. Tus datos no se han cambiado.',
  importErrorData:
    'Esta copia tiene datos que faltan o no son válidos. Tus datos no se han cambiado.',
  importErrorRead: 'No se pudo leer el archivo. Tus datos no se han cambiado.',
  emergencyNumber: 'Número de emergencias: {n}',
  home: 'Inicio',
  homePrompt: '¿Qué necesitas?',
  protocolButton: 'Protocolo',
  protocolSub: 'Ayuda paso a paso ahora',
  guideButton: 'Guía',
  guideSub: 'Aprende antes de una emergencia',
  disclaimerTitle: 'Antes de continuar',
  disclaimerBody:
    'Esta app no sustituye la formación en primeros auxilios ni a los servicios de emergencia. El contenido de esta versión está pendiente de revisión clínica y no ha sido verificado médicamente.',
  disclaimerContinue: 'Lo entiendo, continuar',
  groupInfant: 'Bebé (menos de 1 año)',
  groupChild: 'Niño (1 a 7 años)',
  groupOlder: 'Niño mayor o adulto (8+)',
  callEmergency: 'Llamar al {n}',
  phoneQuestion: '¿Puedes llamar a emergencias desde este teléfono?',
  phoneYes: 'Sí',
  phoneNo: 'No',
  startWho: '¿Quién necesita ayuda?',
  startButton: 'Empezar: {who}',
  aboutTitle: 'Acerca de y aviso',
  aboutShow: 'Mostrar el aviso',
  aboutReview: 'El contenido está pendiente de revisión clínica.',
  emergencyBarLabel: 'Emergencias',
  unavailableTitle: 'Aún no disponible',
  unavailableBody:
    'La ayuda paso a paso para este grupo de edad aún no está disponible. Llama ahora al número de emergencias.',
  next: 'Siguiente',
  startOver: 'Volver a empezar',
  restartAsk: '¿Volver a empezar desde el principio?',
  restartConfirm: 'Sí, volver a empezar',
  restartCancel: 'Cancelar',
  backAsk: '¿Salir de este paso?',
  backStay: 'Quedarme',
  backLeave: 'Salir',
  cprCount: '{n} de {total}',
  cprBreaths: '{n} insuflaciones',
  loopCycle: 'Ciclo {n}',
  muteVoice: 'Silenciar la voz',
  creditsTitle: 'Créditos de la voz',
  backHome: 'Inicio',
  guideTitle: 'Guía',
  guideIntro:
    'Aprende qué hacer antes de que ocurra. Cada paso sale de las mismas fuentes que la ayuda paso a paso.',
  guideAgeLabel: 'Grupo de edad',
  guideLoading: 'Cargando la guía',
  guideJump: 'Ir a una sección',
  guideBandInfant: 'Bebé, menos de 1 año',
  guideBandChild: 'Niño, de 1 a 7 años',
  guideBandOlder: 'Desde 8 años y adultos',
  guideSectionRecognise: 'Reconoce las señales',
  guideSectionAct: 'Qué hacer',
  guideSectionRhythm: 'Ritmo',
  guideSectionDont: 'Ten cuidado',
  guideSectionCountry: 'En tu país',
  guideSectionSources: 'Fuentes',
  guidePhaseChoking: 'Mientras está consciente',
  guidePhaseUnresponsive: 'Si deja de responder',
  guideStepCall: 'Llamar',
  guideStepShout: 'Pedir ayuda',
  guideStepBackBlows: 'Golpes en la espalda',
  guideStepChestThrusts: 'Compresiones en el pecho',
  guideStepAbdominalThrusts: 'Compresiones abdominales',
  guideStepLay: 'Tumbar',
  guideStepAed: 'DEA',
  guideStepLoneRescuer: 'Si estás solo',
  guideStepLookMouth: 'Mirar la boca',
  guideStepOpenAirway: 'Abrir la vía aérea',
  guideStepRescueBreaths: 'Insuflaciones',
  guideStepCpr: 'RCP',
  guideIf: 'Si: {question} {answer}',
  guideUnavailable:
    'La guía no está disponible para este país y grupo de edad. Usa la ayuda paso a paso y llama primero al número de emergencias.',
  guideRhythmCompressions: '{n} compresiones',
  guideRhythmBreaths: '{n} insuflaciones',
  guideRhythmRate: 'de {min} a {max} por minuto',
  guideRhythmDepth: 'Profundidad: {depth}',
  guideNoteEmergencyNumber: 'Número de emergencias: {text}',
  guideNoteCallExtra: 'Llamada',
  guideNoteDepth: 'Profundidad de la RCP',
  guideNoteLoneRescuer: 'Solo y sin teléfono',
  guideNoteUnder18: 'Menores de 18 años',
  guideSourcesCount: 'Basado en {n} fuentes',
  guideCtaProtocol: 'Empezar la ayuda paso a paso',
  guideCtaCall: 'Llamar al {n}',
  guideVersion: 'Versión del contenido {version}, {date}',
  guideDocsLink:
    'Documentación del proyecto (hoja de ruta, metodología, fuentes)',
  updateAvailable: 'Hay una nueva versión lista.',
  updateAction: 'Actualizar',
  updateDismiss: 'Más tarde',
  saveErrorMessage:
    'No se han podido guardar tus cambios en este dispositivo y se perderán al cerrar la app. Exporta una copia de seguridad para conservarlos.',
  saveErrorDismiss: 'Cerrar aviso',
  installApp: 'Instala la app',
  installIosHint:
    'Para instalar: toca Compartir y luego Añadir a pantalla de inicio.',
  installDismiss: 'Cerrar',
  updateSettingsLabel: 'Actualización de la app',
  contentVersionLabel: 'Versión del contenido de protocolos',
  contentVersionUnknown: 'aún no disponible',
  appVersionLabel: 'Versión de la app',
  'anim-check-response':
    'Un niño de pie, con líneas de sonido en la boca y un signo de interrogación: ¿puede toser, hablar o llorar con fuerza?',
  'anim-check-breathing':
    'Una persona de pie con flechas alrededor del pecho y un ojo que observa: ¿la tos es débil o silenciosa, o cuesta respirar?',
  'anim-cough-encourage':
    'Una persona tosiendo mientras otra está cerca y vigila. No se le golpea la espalda.',
  'anim-call-emergency':
    'Una persona gritando pidiendo ayuda y un teléfono en altavoz.',
  'anim-back-blows-child':
    'Una persona inclinada hacia delante; detrás, otra le sujeta el pecho con un brazo y da golpes entre los omóplatos con el talón de la otra mano.',
  'anim-back-blows-infant':
    'Un bebé boca abajo sobre tu antebrazo, con la cabeza más baja que el cuerpo, y tu otra mano dando golpes entre los omóplatos.',
  'anim-abdominal-thrusts':
    'Una persona detrás, con los brazos rodeando el vientre y un puño justo encima del ombligo cubierto por la otra mano, empujando hacia dentro y hacia arriba.',
  'anim-chest-thrusts-adult':
    'Una persona detrás, con los brazos rodeando el pecho y un puño en el centro del esternón cubierto por la otra mano, empujando hacia atrás.',
  'anim-chest-thrusts-infant':
    'Un bebé boca arriba sobre tu muslo, con la cabeza sujeta y más baja que el cuerpo, y dos pulgares juntos sobre el esternón presionando.',
  'anim-look-in-mouth':
    'Una boca abierta con un objeto visible que se está sacando, y un ojo que mira dentro.',
  'anim-lay-on-back':
    'Una persona tumbada boca arriba sobre una superficie firme y plana.',
  'anim-cpr-compressions-adult':
    'Una persona tumbada boca arriba y otra arrodillada a su lado, presionando con las dos manos el centro del pecho con los brazos rectos. 30 compresiones.',
  'anim-cpr-compressions-child':
    'Un niño tumbado boca arriba y una mano presionando con el talón sobre el esternón. 30 compresiones.',
  'anim-cpr-compressions-infant':
    'Un bebé tumbado boca arriba y dos pulgares juntos sobre el esternón, con los dedos rodeando el pecho, presionando. 30 compresiones.',
  'anim-rescue-breaths':
    'Una persona soplando en la boca de otra tumbada boca arriba, y el pecho que se eleva.',
  'anim-recovered':
    'Una persona de pie con una marca de verificación y una cruz médica: busca atención médica aunque parezca estar bien.',
  'anim-help-arrives':
    'Los servicios de emergencia llegan hasta la persona en el suelo y se hacen cargo.',
};

export const dictionaries: Record<Language, Record<TranslationKey, string>> = {
  en,
  es,
};

export function translate(
  language: Language,
  key: TranslationKey,
  params?: Record<string, string | number>,
): string {
  let text = dictionaries[language][key];
  if (params) {
    for (const [k, v] of Object.entries(params))
      text = text.replaceAll(`{${k}}`, String(v));
  }
  return text;
}
