import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ageInMonths, ageInYears, isValidBirth } from '../domain/age';
import {
  COUNTRIES,
  COUNTRY_INFO,
  languageFor,
  type Country,
} from '../domain/countries';
import { voiceAttributions } from '../audio/manifest';
import { contentVersion } from '../data/contentVersion';
import { applyUpdate, getUpdateState, subscribeUpdate } from '../pwa/updates';
import { translate, type TranslationKey } from '../i18n/dictionary';
import { useT } from '../i18n/useT';
import {
  downloadBackup,
  importBackup,
  type BackupError,
} from '../storage/backup';
import type { Profile, StoreData } from '../storage/schema';
import SaveWarning from '../storage/SaveWarning';
import { useStore } from '../storage/store';
import DisclaimerModal from '../DisclaimerModal';
import { DOCS_URL } from '../modes/guide/GuideView';
import ProfileForm from './ProfileForm';

const COUNTRY_KEYS: Record<Country, TranslationKey> = {
  US: 'countryUS',
  UK: 'countryUK',
  ES: 'countryES',
};

const IMPORT_ERRORS: Record<BackupError, TranslationKey> = {
  'invalid-json': 'importErrorInvalidJson',
  'not-an-object': 'importErrorNotObject',
  'unsupported-version': 'importErrorVersion',
  'invalid-data': 'importErrorData',
};

export default function Settings({
  onClose,
  now,
}: {
  onClose: () => void;
  now?: Date;
}) {
  const store = useStore();
  const { data } = store;
  const t = useT();
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    kind: 'error' | 'ok';
    text: string;
  } | null>(null);
  const [pendingImport, setPendingImport] = useState<StoreData | null>(null);
  const [showAbout, setShowAbout] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cancelImportRef = useRef<HTMLButtonElement>(null);
  const update = useSyncExternalStore(subscribeUpdate, getUpdateState);
  const content = contentVersion();
  const credits = voiceAttributions();
  const current = now ?? new Date();

  // Cancel is the default focus so Enter or Space never replaces data by accident.
  useEffect(() => {
    if (pendingImport) cancelImportRef.current?.focus();
  }, [pendingImport]);

  const countryName = (c: Country | null) =>
    c ? t(COUNTRY_KEYS[c]) : t('countryNotSet');

  const ageText = (p: Profile) => {
    const birth = { year: p.birthYear, month: p.birthMonth };
    if (!isValidBirth(birth, current)) return '';
    const months = ageInMonths(birth, current);
    return months < 24
      ? t('ageMonths', { n: months })
      : t('ageYears', { n: ageInYears(birth, current) });
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    let text: string;
    try {
      text = await file.text();
    } catch {
      setMessage({ kind: 'error', text: t('importErrorRead') });
      return;
    }
    const result = importBackup(text);
    if (!result.ok) {
      setMessage({ kind: 'error', text: t(IMPORT_ERRORS[result.error]) });
      return;
    }
    setMessage(null);
    setPendingImport(result.value);
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    store.replaceAll(pendingImport);
    setMessage({
      kind: 'ok',
      text: translate(
        pendingImport.country ? languageFor(pendingImport.country) : 'en',
        'importSuccess',
      ),
    });
    setPendingImport(null);
  };

  const cancelImport = () => {
    setPendingImport(null);
    setMessage({ kind: 'ok', text: t('importCancelled') });
  };

  const editingProfile = data.profiles.find((p) => p.id === editing);

  return (
    <section aria-labelledby="settings-title">
      <h2 id="settings-title">{t('settingsTitle')}</h2>
      <SaveWarning />

      <label>
        {t('countrySetting')}
        <select
          value={data.country ?? ''}
          onChange={(e) => store.setCountry(e.target.value as Country)}
        >
          {COUNTRIES.map((c) => (
            <option key={c} value={c}>
              {COUNTRY_INFO[c].flag}{' '}
              {translate(languageFor(c), COUNTRY_KEYS[c])}
            </option>
          ))}
        </select>
      </label>

      <h3>{t('profilesTitle')}</h3>
      {data.profiles.length === 0 && <p>{t('noProfiles')}</p>}
      <ul>
        {data.profiles.map((p) => (
          <li key={p.id}>
            <span>
              {p.name || t('unnamed')} {ageText(p)}
            </span>{' '}
            <button type="button" onClick={() => setEditing(p.id)}>
              {t('editProfile')}
            </button>
            {confirming === p.id ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    store.deleteProfile(p.id);
                    setConfirming(null);
                  }}
                >
                  {t('confirmDelete')}
                </button>
                <button type="button" onClick={() => setConfirming(null)}>
                  {t('cancel')}
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirming(p.id)}>
                {t('deleteProfile')}
              </button>
            )}
          </li>
        ))}
      </ul>

      {editing === null && (
        <button type="button" onClick={() => setEditing('new')}>
          {t('addProfile')}
        </button>
      )}
      {editing !== null && (editing === 'new' || editingProfile) && (
        <ProfileForm
          key={editing}
          now={now}
          initial={
            editingProfile
              ? {
                  name: editingProfile.name,
                  birthYear: editingProfile.birthYear,
                  birthMonth: editingProfile.birthMonth,
                }
              : undefined
          }
          submitLabel={t('save')}
          onSubmit={(input) => {
            if (editingProfile) store.updateProfile(editingProfile.id, input);
            else store.addProfile(input);
            setEditing(null);
          }}
          secondary={
            <button type="button" onClick={() => setEditing(null)}>
              {t('cancel')}
            </button>
          }
        />
      )}

      <h3>{t('backupTitle')}</h3>
      <div className="button-row">
        <button type="button" onClick={() => downloadBackup(data)}>
          {t('exportBackup')}
        </button>
        <button type="button" onClick={() => fileRef.current?.click()}>
          {t('importBackup')}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          data-testid="import-input"
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>
      {pendingImport && (
        <div
          role="alertdialog"
          aria-labelledby="import-confirm-title"
          aria-describedby="import-confirm-body"
          className="import-confirm"
        >
          <h4 id="import-confirm-title">{t('importConfirmTitle')}</h4>
          <div id="import-confirm-body">
            <p>{t('importConfirmBody')}</p>
            <p>
              {t('importConfirmCurrent', {
                n: data.profiles.length,
                country: countryName(data.country),
              })}
            </p>
            <p>
              {t('importConfirmIncoming', {
                n: pendingImport.profiles.length,
                country: countryName(pendingImport.country),
              })}
            </p>
          </div>
          <div className="button-row">
            <button type="button" ref={cancelImportRef} onClick={cancelImport}>
              {t('cancel')}
            </button>
            <button type="button" onClick={confirmImport}>
              {t('importConfirmAction')}
            </button>
          </div>
        </div>
      )}
      {message && (
        <p role={message.kind === 'error' ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}

      <h3>{t('updateSettingsLabel')}</h3>
      <p>
        {t('appVersionLabel')}: {__APP_VERSION__}
      </p>
      <p>
        {t('contentVersionLabel')}:{' '}
        {content
          ? `${content.version} (${content.date})`
          : t('contentVersionUnknown')}
      </p>
      {update.needRefresh && (
        <button type="button" onClick={applyUpdate}>
          {t('updateAction')}
        </button>
      )}

      <h3>{t('aboutTitle')}</h3>
      <p>{t('aboutReview')}</p>
      <div className="button-row">
        <button type="button" onClick={() => setShowAbout(true)}>
          {t('aboutShow')}
        </button>
        <a href={DOCS_URL} target="_blank" rel="noreferrer">
          {t('guideDocsLink')}
        </a>
      </div>
      {showAbout && <DisclaimerModal onAccept={() => setShowAbout(false)} />}

      {credits.length > 0 && (
        <>
          <h3>{t('creditsTitle')}</h3>
          {credits.map((c) => (
            <p key={c}>{c}</p>
          ))}
        </>
      )}

      <button type="button" onClick={onClose}>
        {t('closeSettings')}
      </button>
    </section>
  );
}
