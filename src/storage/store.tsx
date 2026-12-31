import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { Country } from '../domain/countries';
import { loadData, saveData } from './persist';
import type { Profile, StoreData } from './schema';

export interface ProfileInput {
  name: string;
  birthYear: number;
  birthMonth: number;
}

interface StoreApi {
  data: StoreData;
  setCountry: (country: Country) => void;
  addProfile: (input: ProfileInput) => Profile;
  updateProfile: (id: string, input: ProfileInput) => void;
  deleteProfile: (id: string) => void;
  setLastUsed: (id: string | null) => void;
  acceptDisclaimer: () => void;
  /** Replaces everything, used by backup import after validation. */
  replaceAll: (data: StoreData) => void;
  /** True while the latest save to localStorage failed. Data stays in memory. */
  saveError: boolean;
  /** True once the user dismissed the warning for the current failure. */
  saveErrorDismissed: boolean;
  dismissSaveError: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StoreData>(() => loadData());

  const [saveError, setSaveError] = useState(false);
  const [saveErrorDismissed, setSaveErrorDismissed] = useState(false);

  // Runs on every change, so a failed save is retried on the next change.
  useEffect(() => {
    // Mirrors the outcome of syncing with an external system (localStorage).
    const ok = saveData(data);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaveError(!ok);
    if (ok) setSaveErrorDismissed(false);
  }, [data]);

  const dismissSaveError = useCallback(() => setSaveErrorDismissed(true), []);

  const setCountry = useCallback(
    (country: Country) => setData((d) => ({ ...d, country })),
    [],
  );

  const addProfile = useCallback((input: ProfileInput): Profile => {
    const profile: Profile = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      birthYear: input.birthYear,
      birthMonth: input.birthMonth,
      createdAt: new Date().toISOString(),
    };
    setData((d) => ({
      ...d,
      profiles: [...d.profiles, profile],
      lastUsedProfileId: profile.id,
    }));
    return profile;
  }, []);

  const updateProfile = useCallback((id: string, input: ProfileInput) => {
    setData((d) => ({
      ...d,
      profiles: d.profiles.map((p) =>
        p.id === id
          ? {
              ...p,
              name: input.name.trim(),
              birthYear: input.birthYear,
              birthMonth: input.birthMonth,
            }
          : p,
      ),
    }));
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setData((d) => ({
      ...d,
      profiles: d.profiles.filter((p) => p.id !== id),
      lastUsedProfileId:
        d.lastUsedProfileId === id ? null : d.lastUsedProfileId,
    }));
  }, []);

  const setLastUsed = useCallback(
    (id: string | null) => setData((d) => ({ ...d, lastUsedProfileId: id })),
    [],
  );

  const acceptDisclaimer = useCallback(
    () =>
      setData((d) => ({
        ...d,
        disclaimerAcceptedAt: new Date().toISOString(),
      })),
    [],
  );

  const replaceAll = useCallback((next: StoreData) => setData(next), []);

  const value = useMemo<StoreApi>(
    () => ({
      data,
      setCountry,
      addProfile,
      updateProfile,
      deleteProfile,
      setLastUsed,
      acceptDisclaimer,
      replaceAll,
      saveError,
      saveErrorDismissed,
      dismissSaveError,
    }),
    [
      data,
      setCountry,
      addProfile,
      updateProfile,
      deleteProfile,
      setLastUsed,
      acceptDisclaimer,
      replaceAll,
      saveError,
      saveErrorDismissed,
      dismissSaveError,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
