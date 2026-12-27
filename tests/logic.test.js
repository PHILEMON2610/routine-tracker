import test from 'node:test';
import assert from 'node:assert/strict';
import { FOODS, DEFAULT_SETTINGS } from '../data.js';
import { dayType, itemsForDay, totals, lastSession, bestSet, targetWeight, movingAverage, food, weekSummary, cardioMinutes, cardioDone, lastPlan } from '../logic.js';

test('dayType: Mon/Wed/Fri/Sat gym, others rest', () => {
  assert.equal(dayType('2026-12-28'), 'gym');  // Mon
  assert.equal(dayType('2026-12-29'), 'rest'); // Tue
  assert.equal(dayType('2027-01-02'), 'gym');  // Sat
  assert.equal(dayType('2027-01-03'), 'rest'); // Sun
});

test('itemsForDay hides gym-only items on rest days and rest-only on gym days', () => {
  const rest = itemsForDay(FOODS, 'rest').map(f => f.id);
  const gym = itemsForDay(FOODS, 'gym').map(f => f.id);
  assert.ok(!rest.includes('whey') && rest.includes('restwhey'));
  assert.ok(gym.includes('whey') && !gym.includes('restwhey'));
});

test('totals sums checked items using chosen option and overrides', () => {
  const day = { checked: { omelette: true, lprotein: true, apple: false }, choice: { lprotein: 'chk150' } };
  assert.deepEqual(totals(day, FOODS, {}), { kcal: 190 + 248, p: 13 + 46 });
  const t = totals(day, FOODS, { 'omelette:std': { kcal: 200, p: 14 } });
  assert.deepEqual(t, { kcal: 448, p: 60 });
});

test('totals of full gym-day base plan is about 1,370 kcal', () => {
  const checked = Object.fromEntries(itemsForDay(FOODS, 'gym').map(f => [f.id, true]));
  const t = totals({ checked, choice: {} }, FOODS, {});
  assert.ok(t.kcal > 1300 && t.kcal < 1450, String(t.kcal));
});

test('food() returns default option when choice missing', () => {
  assert.equal(food(FOODS, 'dcarb', undefined, {}).kcal, 65);
});

const days = {
  '2026-12-28': { sets: [{ ex: 'A', reps: 10, kg: 20 }, { ex: 'A', reps: 8, kg: 25 }, { ex: 'T', sec: 30 }] },
  '2026-12-30': { sets: [{ ex: 'A', reps: 12, kg: 22.5 }, { ex: 'T', sec: 45 }] },
  '2027-01-01': { sets: [] },
};

test('lastSession returns sets from most recent earlier day', () => {
  assert.deepEqual(lastSession(days, 'A', '2027-01-01'), { date: '2026-12-30', sets: [{ ex: 'A', reps: 12, kg: 22.5 }] });
  assert.equal(lastSession(days, 'A', '2026-12-28'), null);
});

test('bestSet: heaviest kg (then reps) or longest seconds', () => {
  assert.deepEqual(bestSet(days, 'A'), { ex: 'A', reps: 8, kg: 25, date: '2026-12-28' });
  assert.deepEqual(bestSet(days, 'T'), { ex: 'T', sec: 45, date: '2026-12-30' });
  assert.equal(bestSet(days, 'X'), null);
});

test('targetWeight interpolates linearly and clamps', () => {
  const s = DEFAULT_SETTINGS;
  assert.equal(targetWeight(s, '2026-12-29'), 107);
  assert.equal(targetWeight(s, '2027-05-29'), 87);
  assert.equal(targetWeight(s, '2027-12-01'), 87);
  const mid = targetWeight(s, '2027-03-14');
  assert.ok(mid > 96 && mid < 98, String(mid));
});

test('movingAverage averages weights in last n days', () => {
  const d = { '2027-01-01': { weight: 106 }, '2027-01-03': { weight: 105 }, '2026-12-20': { weight: 110 } };
  assert.equal(movingAverage(d, '2027-01-03', 7), 105.5);
  assert.equal(movingAverage(d, '2026-12-25', 3), null);
});

test('weekSummary covers 7 days ending on date, compares with previous week', () => {
  const st = {
    settings: DEFAULT_SETTINGS,
    days: {
      '2027-01-01': { weight: 106, cardio: true, checked: { omelette: true, apple: true }, choice: {}, sets: [{ ex: 'A', reps: 10, kg: 20 }] },
      '2027-01-07': { weight: 105, cardio: true, checked: { omelette: true }, choice: {}, sets: [{ ex: 'A', reps: 10, kg: 25 }, { ex: 'T', sec: 50 }] },
      '2027-01-04': { cardio: false, checked: {}, choice: {}, sets: [] },
      '2026-12-29': { sets: [{ ex: 'A', reps: 12, kg: 22.5 }] }, // previous week
    },
  };
  const w = weekSummary(st, '2027-01-07', FOODS);
  assert.equal(w.from, '2027-01-01');
  assert.equal(w.to, '2027-01-07');
  assert.deepEqual([w.weightStart, w.weightEnd, w.weightChange], [106, 105, -1]);
  assert.equal(w.cardioDays, 2);
  assert.equal(w.gymSessions, 2);
  assert.equal(w.gymPlanned, 4); // Fri 1, Sat 2, Mon 4, Wed 6
  assert.deepEqual(w.avg, { kcal: Math.round((285 + 190) / 2), p: Math.round(((13.5 + 13) / 2) * 10) / 10 });
  const a = w.lifts.find(l => l.ex === 'A');
  assert.deepEqual([a.best.kg, a.prev.kg], [25, 22.5]);
  assert.equal(w.lifts.find(l => l.ex === 'T').prev, null);
  assert.ok(w.adherence > 0 && w.adherence < 100);
});

test('cardioMinutes sums entries; cardioDone accepts old tick or entries', () => {
  assert.equal(cardioMinutes({ cardioLog: [{ type: 'treadmill', min: 30 }, { type: 'cycle', min: 15 }] }), 45);
  assert.equal(cardioMinutes({}), 0);
  assert.equal(cardioDone({ cardio: true }), true);
  assert.equal(cardioDone({ cardioLog: [{ type: 'cycle', min: 10 }] }), true);
  assert.equal(cardioDone({ cardioLog: [] }), false);
});

test('weekSummary totals cardio minutes per machine', () => {
  const st = { settings: DEFAULT_SETTINGS, days: {
    '2027-01-06': { cardioLog: [{ type: 'treadmill', min: 30 }, { type: 'cycle', min: 10 }] },
    '2027-01-07': { cardioLog: [{ type: 'treadmill', min: 40 }] },
    '2027-01-05': { cardio: true },
  } };
  const w = weekSummary(st, '2027-01-07', FOODS);
  assert.equal(w.cardioDays, 3);
  assert.deepEqual(w.cardioByType, { treadmill: 70, cycle: 10 });
});

test('lastPlan returns most recent earlier non-empty plan', () => {
  const days = { '2027-01-01': { plan: ['A', 'B'] }, '2027-01-03': { plan: [] }, '2027-01-05': { plan: ['C'] } };
  assert.deepEqual(lastPlan(days, '2027-01-05'), ['A', 'B']);
  assert.equal(lastPlan(days, '2027-01-01'), null);
});
