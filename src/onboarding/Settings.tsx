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
import Icon from '../ui/Icon';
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
      <h2 id="settings-title" className="large-title">
        {t('settingsTitle')}
      </h2>
      <SaveWarning />

      <div className="list">
        <label className="list-row field">
          <span className="field-label">{t('countrySetting')}</span>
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
      </div>

      <h3 className="list-header">{t('profilesTitle')}</h3>
      {data.profiles.length === 0 && (
        <p className="list-footer">{t('noProfiles')}</p>
      )}
      {data.profiles.length > 0 && (
        <ul className="list">
          {data.profiles.map((p) => (
            <li key={p.id} className="list-row profile-row">
              <span className="list-row-label">
                {p.name || t('unnamed')}{' '}
                <span className="secondary">{ageText(p)}</span>
              </span>
              <span className="row-actions">
                <button
                  type="button"
                  className="btn btn-small btn-plain"
                  onClick={() => setEditing(p.id)}
                >
                  {t('editProfile')}
                </button>
                {confirming === p.id ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-small btn-destructive-fill"
                      onClick={() => {
                        store.deleteProfile(p.id);
                        setConfirming(null);
                      }}
                    >
                      {t('confirmDelete')}
                    </button>
                    <button
                      type="button"
                      className="btn btn-small btn-plain"
                      onClick={() => setConfirming(null)}
                    >
                      {t('cancel')}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-small btn-plain btn-destructive"
                    onClick={() => setConfirming(p.id)}
                  >
                    {t('deleteProfile')}
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
      )}

      {editing === null && (
        <div className="list">
          <button
            type="button"
            className="list-row list-row-button"
            onClick={() => setEditing('new')}
          >
            <span className="list-row-label tinted">{t('addProfile')}</span>
          </button>
        </div>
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
            <button
              type="button"
              className="btn btn-plain"
              onClick={() => setEditing(null)}
            >
              {t('cancel')}
            </button>
          }
        />
      )}

      <h3 className="list-header">{t('backupTitle')}</h3>
      <div className="list">
        <button
          type="button"
          className="list-row list-row-button"
          onClick={() => downloadBackup(data)}
        >
          <span className="list-row-label tinted">{t('exportBackup')}</span>
        </button>
        <button
          type="button"
          className="list-row list-row-button"
          onClick={() => fileRef.current?.click()}
        >
          <span className="list-row-label tinted">{t('importBackup')}</span>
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
          className="card import-confirm"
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
            <button
              type="button"
              className="btn"
              ref={cancelImportRef}
              onClick={cancelImport}
            >
              {t('cancel')}
            </button>
            <button
              type="button"
              className="btn btn-destructive-fill"
              onClick={confirmImport}
            >
              {t('importConfirmAction')}
            </button>
          </div>
        </div>
      )}
      {message && (
        <p
          role={message.kind === 'error' ? 'alert' : 'status'}
          className={message.kind === 'error' ? 'form-error' : 'list-footer'}
        >
          {message.text}
        </p>
      )}

      <h3 className="list-header">{t('updateSettingsLabel')}</h3>
      <div className="list">
        <p className="list-row">
          {t('appVersionLabel')}: {__APP_VERSION__}
        </p>
        <p className="list-row">
          {t('contentVersionLabel')}:{' '}
          {content
            ? `${content.version} (${content.date})`
            : t('contentVersionUnknown')}
        </p>
        {update.needRefresh && (
          <button
            type="button"
            className="list-row list-row-button"
            onClick={applyUpdate}
          >
            <span className="list-row-label tinted">{t('updateAction')}</span>
          </button>
        )}
      </div>

      <h3 className="list-header">{t('aboutTitle')}</h3>
      <p className="list-footer list-footer-top">{t('aboutReview')}</p>
      <div className="list">
        <button
          type="button"
          className="list-row list-row-button"
          onClick={() => setShowAbout(true)}
        >
          <span className="list-row-label tinted">{t('aboutShow')}</span>
        </button>
        <a
          className="list-row list-row-link"
          href={DOCS_URL}
          target="_blank"
          rel="noreferrer"
        >
          <span>{t('guideDocsLink')}</span>
          <Icon name="chevronRight" size={18} />
        </a>
      </div>
      {showAbout && <DisclaimerModal onAccept={() => setShowAbout(false)} />}

      {credits.length > 0 && (
        <>
          <h3 className="list-header">{t('creditsTitle')}</h3>
          <div className="list">
            {credits.map((c) => (
              <p key={c} className="list-row">
                {c}
              </p>
            ))}
          </div>
        </>
      )}

      <button
        type="button"
        className="btn btn-primary btn-block"
        onClick={onClose}
      >
        {t('closeSettings')}
      </button>
    </section>
  );
}
