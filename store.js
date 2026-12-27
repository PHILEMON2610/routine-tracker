import { DEFAULT_SETTINGS } from './data.js';

export const KEY = 'rt.v1';
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

const fresh = () => ({ settings: { ...DEFAULT_SETTINGS }, days: {}, customExercises: [] });

export function validateImport(d) {
  return isObj(d) && isObj(d.settings) && isObj(d.days) && Array.isArray(d.customExercises) &&
    Object.values(d.days).every(isObj);
}

export function load(storage) {
  const raw = storage.getItem(KEY);
  if (raw == null) return { state: fresh(), warning: null };
  try {
    const d = JSON.parse(raw);
    if (!validateImport(d)) throw new Error('bad shape');
    return { state: { ...d, settings: { ...DEFAULT_SETTINGS, ...d.settings } }, warning: null };
  } catch {
    storage.setItem(KEY + '.bak', raw);
    return { state: fresh(), warning: 'Saved data was unreadable. A copy was kept; restore from your backup file in Settings.' };
  }
}

export const save = (storage, state) => storage.setItem(KEY, JSON.stringify(state));
