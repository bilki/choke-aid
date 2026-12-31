import type { Language } from '../domain/countries';

const en = {
  appTitle: 'Choke Aid',
  placeholderNote:
    'Content pending clinician review. This app has not been verified by a clinician. In an emergency, call your local emergency number.',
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
  placeholderBanner:
    'CONTENT PENDING CLINICIAN REVIEW. NOT VERIFIED MEDICAL GUIDANCE.',
  reviewBanner:
    'CONTENT PENDING CLINICIAN REVIEW. NOT VERIFIED MEDICAL GUIDANCE.',
  showing: 'Showing: {who}',
  groupInfant: 'Baby (under 1)',
  groupChild: 'Child (1 to 7)',
  groupOlder: 'Older child or adult (8+)',
  chooseGroup: 'Choose an age group',
  ageGroupsLabel: 'Age group',
  profilesLabel: 'Child',
  callEmergency: 'Call {n}',
  emergencyBarLabel: 'Emergency',
  unavailableTitle: 'Not available yet',
  unavailableBody:
    'Step by step help for this age group is not available yet. Call the emergency number now.',
  next: 'Next',
  startOver: 'Start over',
  backHome: 'Home',
  guideTitle: 'Guide',
  guideIntro: 'The illustrated guide arrives in a later phase.',
  guideDisclaimersTitle: 'Disclaimers',
  guideDisclaimer1:
    'This app is not a substitute for first aid training or emergency services.',
  guideDisclaimer2:
    'All medical content in this version is pending clinician review and has not been verified.',
  guideDocsLink: 'Project documentation (roadmap, methodology, sources)',
  updateAvailable: 'A new version is ready.',
  updateAction: 'Update',
  updateDismiss: 'Later',
  updateSettingsLabel: 'App update',
  contentVersionLabel: 'Protocol content version',
  contentVersionUnknown: 'not available yet',
  appVersionLabel: 'App version',
} as const;

export type TranslationKey = keyof typeof en;

const es: Record<TranslationKey, string> = {
  appTitle: 'Choke Aid',
  placeholderNote:
    'Contenido pendiente de revisión clínica. Esta app no ha sido verificada por un profesional sanitario. En una emergencia, llama al número de emergencias.',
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
  placeholderBanner:
    'CONTENIDO PENDIENTE DE REVISIÓN CLÍNICA. NO ES UNA GUÍA MÉDICA VERIFICADA.',
  reviewBanner:
    'CONTENIDO PENDIENTE DE REVISIÓN CLÍNICA. NO ES UNA GUÍA MÉDICA VERIFICADA.',
  showing: 'Mostrando: {who}',
  groupInfant: 'Bebé (menos de 1 año)',
  groupChild: 'Niño (1 a 7 años)',
  groupOlder: 'Niño mayor o adulto (8+)',
  chooseGroup: 'Elige un grupo de edad',
  ageGroupsLabel: 'Grupo de edad',
  profilesLabel: 'Niño',
  callEmergency: 'Llamar al {n}',
  emergencyBarLabel: 'Emergencias',
  unavailableTitle: 'Aún no disponible',
  unavailableBody:
    'La ayuda paso a paso para este grupo de edad aún no está disponible. Llama ahora al número de emergencias.',
  next: 'Siguiente',
  startOver: 'Volver a empezar',
  backHome: 'Inicio',
  guideTitle: 'Guía',
  guideIntro: 'La guía ilustrada llegará en una fase posterior.',
  guideDisclaimersTitle: 'Avisos',
  guideDisclaimer1:
    'Esta app no sustituye la formación en primeros auxilios ni a los servicios de emergencia.',
  guideDisclaimer2:
    'Todo el contenido médico de esta versión está pendiente de revisión clínica y no ha sido verificado.',
  guideDocsLink:
    'Documentación del proyecto (hoja de ruta, metodología, fuentes)',
  updateAvailable: 'Hay una nueva versión lista.',
  updateAction: 'Actualizar',
  updateDismiss: 'Más tarde',
  updateSettingsLabel: 'Actualización de la app',
  contentVersionLabel: 'Versión del contenido de protocolos',
  contentVersionUnknown: 'aún no disponible',
  appVersionLabel: 'Versión de la app',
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
