import type { Language } from '../domain/countries';

const en = {
  appTitle: 'Choke Aid',
  placeholderNote:
    'Placeholder content. This app does not yet contain verified medical guidance. In an emergency, call your local emergency number.',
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
  homeBody: 'The guided help screens arrive in a later step.',
} as const;

export type TranslationKey = keyof typeof en;

const es: Record<TranslationKey, string> = {
  appTitle: 'Choke Aid',
  placeholderNote:
    'Contenido provisional. Esta app aún no contiene guías médicas verificadas. En una emergencia, llame al número de emergencias.',
  countryTitle: '¿Dónde está?',
  countryHelp: 'Esto define el número de emergencias y el idioma.',
  countryUS: 'Estados Unidos',
  countryUK: 'Reino Unido',
  countryES: 'España',
  childTitle: 'Añadir un niño (opcional)',
  childHelp:
    'Se guarda solo en este dispositivo. Puede omitirlo y elegir un grupo de edad.',
  nameLabel: 'Nombre o apodo (opcional)',
  birthMonthLabel: 'Mes de nacimiento',
  birthYearLabel: 'Año de nacimiento',
  selectPlaceholder: 'Seleccionar',
  saveChild: 'Guardar y continuar',
  skipChild: 'Omitir por ahora',
  back: 'Atrás',
  errorBirthRequired: 'Elija un mes y un año de nacimiento.',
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
    'Este archivo no es JSON válido. Sus datos no se han cambiado.',
  importErrorNotObject:
    'Este archivo no es una copia de Choke Aid. Sus datos no se han cambiado.',
  importErrorVersion:
    'Esta copia tiene una versión no compatible. Sus datos no se han cambiado.',
  importErrorData:
    'Esta copia tiene datos que faltan o no son válidos. Sus datos no se han cambiado.',
  importErrorRead: 'No se pudo leer el archivo. Sus datos no se han cambiado.',
  emergencyNumber: 'Número de emergencias: {n}',
  home: 'Inicio',
  homeBody: 'Las pantallas de ayuda guiada llegarán en un paso posterior.',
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
