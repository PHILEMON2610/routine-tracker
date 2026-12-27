import test from 'node:test';
import assert from 'node:assert/strict';
import { load, save, validateImport, KEY } from '../store.js';

const mem = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, m }; };

test('load returns defaults when empty', () => {
  const { state, warning } = load(mem());
  assert.equal(state.settings.kcal, 1800);
  assert.deepEqual(state.days, {});
  assert.deepEqual(state.customExercises, []);
  assert.equal(warning, null);
});

test('save then load round-trips and fills new default settings', () => {
  const s = mem();
  save(s, { settings: { kcal: 1900 }, days: { '2027-01-01': { weight: 106 } }, customExercises: [] });
  const { state } = load(s);
  assert.equal(state.settings.kcal, 1900);
  assert.equal(state.settings.protein, 150);
  assert.equal(state.days['2027-01-01'].weight, 106);
});

test('corrupt storage is backed up and app starts fresh with a warning', () => {
  const s = mem();
  s.setItem(KEY, '{not json');
  const { state, warning } = load(s);
  assert.deepEqual(state.days, {});
  assert.ok(warning);
  assert.equal(s.getItem(KEY + '.bak'), '{not json');
});

test('validateImport accepts good shape, rejects bad', () => {
  assert.equal(validateImport({ settings: {}, days: {}, customExercises: [] }), true);
  assert.equal(validateImport({ days: [] }), false);
  assert.equal(validateImport(null), false);
  assert.equal(validateImport({ settings: {}, days: { x: 1 }, customExercises: [] }), false);
});
