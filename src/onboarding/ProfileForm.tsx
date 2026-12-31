import { useState, type FormEvent, type ReactNode } from 'react';
import { isValidBirth } from '../domain/age';
import { useT } from '../i18n/useT';
import type { ProfileInput } from '../storage/store';

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

interface Props {
  initial?: ProfileInput;
  submitLabel: string;
  onSubmit: (input: ProfileInput) => void;
  secondary?: ReactNode;
  /** Injected for tests. */
  now?: Date;
}

export default function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
  secondary,
  now,
}: Props) {
  const t = useT();
  const [name, setName] = useState(initial?.name ?? '');
  const [month, setMonth] = useState(initial ? String(initial.birthMonth) : '');
  const [year, setYear] = useState(initial ? String(initial.birthYear) : '');
  const [error, setError] = useState<string | null>(null);

  const current = now ?? new Date();
  const thisYear = current.getFullYear();
  const years = Array.from({ length: 19 }, (_, i) => thisYear - i);
  if (initial && !years.includes(initial.birthYear))
    years.push(initial.birthYear);

  const monthName = (m: number) =>
    new Date(2000, m - 1, 1).toLocaleString(undefined, { month: 'long' });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!month || !year) {
      setError(t('errorBirthRequired'));
      return;
    }
    const birth = { year: Number(year), month: Number(month) };
    if (!isValidBirth(birth, now ?? new Date())) {
      setError(t('errorBirthFuture'));
      return;
    }
    setError(null);
    onSubmit({
      name: name.trim(),
      birthYear: birth.year,
      birthMonth: birth.month,
    });
  };

  return (
    <form onSubmit={submit} className="profile-form">
      <div className="list">
        <label className="list-row field">
          <span className="field-label">{t('nameLabel')}</span>
          <input
            value={name}
            maxLength={60}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="list-row field">
          <span className="field-label">{t('birthMonthLabel')}</span>
          <select value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="">{t('selectPlaceholder')}</option>
            {MONTHS.map((m) => (
              <option key={m} value={m}>
                {monthName(m)}
              </option>
            ))}
          </select>
        </label>
        <label className="list-row field">
          <span className="field-label">{t('birthYearLabel')}</span>
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">{t('selectPlaceholder')}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      <div className="button-row button-stack">
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        {secondary}
      </div>
    </form>
  );
}
