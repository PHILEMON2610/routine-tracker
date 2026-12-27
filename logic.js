import { GYM_DAYS } from './data.js';

const parse = (d) => { const [y, m, dd] = d.split('-').map(Number); return new Date(y, m - 1, dd); };
const DAY = 86400000;
export const iso = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
export const addDays = (d, n) => iso(new Date(parse(d).getTime() + n * DAY + 3600000)); // +1h guards DST-free rounding

export const dayType = (d) => (GYM_DAYS.includes(parse(d).getDay()) ? 'gym' : 'rest');

export const itemsForDay = (foods, type) =>
  foods.filter(f => !(type === 'rest' && f.gymOnly) && !(type === 'gym' && f.restOnly));

export function food(foods, itemId, optionId, overrides) {
  const item = foods.find(f => f.id === itemId);
  if (!item) return null;
  const opt = item.options.find(o => o.id === optionId) || item.options[0];
  return { ...opt, ...(overrides[`${itemId}:${opt.id}`] || {}) };
}

export function totals(day, foods, overrides) {
  let kcal = 0, p = 0;
  for (const [id, on] of Object.entries(day.checked || {})) {
    if (!on) continue;
    const f = food(foods, id, (day.choice || {})[id], overrides);
    if (f) { kcal += f.kcal; p += f.p; }
  }
  return { kcal: Math.round(kcal), p: Math.round(p * 10) / 10 };
}

export function lastSession(days, exId, beforeDate) {
  const dates = Object.keys(days).filter(d => d < beforeDate).sort().reverse();
  for (const d of dates) {
    const sets = (days[d].sets || []).filter(s => s.ex === exId);
    if (sets.length) return { date: d, sets };
  }
  return null;
}

export function bestSet(days, exId, from = '', to = '9999') {
  let best = null;
  for (const [d, day] of Object.entries(days)) {
    if (d < from || d > to) continue;
    for (const s of day.sets || []) {
      if (s.ex !== exId) continue;
      const better = !best ||
        (s.sec != null ? s.sec > best.sec : (s.kg > best.kg || (s.kg === best.kg && s.reps > best.reps)));
      if (better) best = { ...s, date: d };
    }
  }
  return best;
}

export function targetWeight(s, d) {
  const t0 = parse(s.startDate), t1 = parse(s.goalDate), t = parse(d);
  const f = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
  return Math.round((s.startKg + (s.goalKg - s.startKg) * f) * 10) / 10;
}

export function movingAverage(days, d, n = 7) {
  const from = addDays(d, -(n - 1));
  const w = Object.entries(days).filter(([k, v]) => k >= from && k <= d && v.weight != null).map(([, v]) => v.weight);
  return w.length ? Math.round((w.reduce((a, b) => a + b, 0) / w.length) * 10) / 10 : null;
}

export function weekSummary(state, end, foods) {
  const from = addDays(end, -6), prevFrom = addDays(end, -13), prevTo = addDays(end, -7);
  const dates = Array.from({ length: 7 }, (_, i) => addDays(from, i));
  const days = dates.map(d => [d, state.days[d] || {}]);
  const weighed = days.filter(([, v]) => v.weight != null);
  const weightStart = weighed[0]?.[1].weight ?? null, weightEnd = weighed.at(-1)?.[1].weight ?? null;
  const eaten = days.filter(([, v]) => Object.values(v.checked || {}).some(Boolean)).map(([, v]) => totals(v, foods, state.settings.foods));
  let planned = 0, ticked = 0;
  for (const [d, v] of days) {
    const ids = itemsForDay(foods, dayType(d)).map(f => f.id);
    planned += ids.length; ticked += ids.filter(id => v.checked?.[id]).length;
  }
  const exIds = [...new Set(days.flatMap(([, v]) => (v.sets || []).map(s => s.ex)))];
  return {
    from, to: end, weightStart, weightEnd,
    weightChange: weightStart != null && weightEnd != null ? Math.round((weightEnd - weightStart) * 10) / 10 : null,
    avg7: movingAverage(state.days, end, 7), target: targetWeight(state.settings, end),
    cardioDays: days.filter(([, v]) => cardioDone(v)).length,
    cardioByType: days.flatMap(([, v]) => v.cardioLog || []).reduce((a, c) => ({ ...a, [c.type]: (a[c.type] || 0) + c.min }), {}),
    gymSessions: days.filter(([, v]) => (v.sets || []).length).length,
    gymPlanned: dates.filter(d => dayType(d) === 'gym').length,
    avg: eaten.length ? {
      kcal: Math.round(eaten.reduce((a, t) => a + t.kcal, 0) / eaten.length),
      p: Math.round((eaten.reduce((a, t) => a + t.p, 0) / eaten.length) * 10) / 10,
    } : null,
    adherence: planned ? Math.round((ticked / planned) * 100) : 0,
    lifts: exIds.map(ex => ({ ex, best: bestSet(state.days, ex, from, end), prev: bestSet(state.days, ex, prevFrom, prevTo) })),
  };
}

export const cardioMinutes = (day) => (day.cardioLog || []).reduce((a, c) => a + c.min, 0);
export const cardioDone = (day) => !!day.cardio || (day.cardioLog || []).length > 0;

export function lastPlan(days, beforeDate) {
  const d = Object.keys(days).filter(k => k < beforeDate && (days[k].plan || []).length).sort().at(-1);
  return d ? days[d].plan : null;
}
