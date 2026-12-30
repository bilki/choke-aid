import { StoreDataSchema, emptyData, type StoreData } from './schema';

export const STORAGE_KEY = 'choke-aid:v1:data';

/** Loads and validates stored data. Any problem yields empty data, never throws. */
export function loadData(
  storage: Pick<Storage, 'getItem'> = localStorage,
): StoreData {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return emptyData();
    const parsed = StoreDataSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : emptyData();
  } catch {
    return emptyData();
  }
}

/** Returns false when the data could not be saved (quota, private mode). */
export function saveData(
  data: StoreData,
  storage: Pick<Storage, 'setItem'> = localStorage,
): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
