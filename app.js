import { FOODS, SLOTS, EXERCISES, GROUPS, CARDIO, imgUrl } from './data.js';
import { dayType, itemsForDay, food, totals, lastSession, bestSet, targetWeight, movingAverage, iso, addDays, weekSummary } from './logic.js';
import { load, save, validateImport } from './store.js';

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n) => (Math.round(n * 10) / 10).toString();

let { state, warning } = load(localStorage);
let cur = iso(new Date());
let tab = 'today';
const ui = { ex: '', adding: false };

const persist = () => save(localStorage, state);
const day = (d = cur) => (state.days[d] ||= { checked: {}, choice: {}, sets: [] });
const allEx = () => [...EXERCISES, ...state.customExercises];
const exById = (id) => allEx().find(e => e.id === id);
const setText = (s) => (s.sec != null ? `${s.sec}s` : `${s.reps} × ${fmt(s.kg)} kg`);

if (warning) { $('#banner').textContent = warning; $('#banner').hidden = false; }

function header() {
  const dt = new Date(cur + 'T00:00');
  const today = iso(new Date());
  $('#dateLabel').textContent = cur === today ? 'Today' : dt.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const t = dayType(cur);
  $('#dayBadge').textContent = t === 'gym' ? 'Gym day' : 'Rest day';
  $('#dayBadge').className = 'badge' + (t === 'gym' ? '' : ' rest');
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
}

function bar(label, val, target, unit) {
  const pct = Math.min(100, (val / target) * 100);
  return `<div class="split"><span>${label}</span><span><b>${fmt(val)}</b> / ${target} ${unit}</span></div>
    <div class="bar${val > target ? ' over' : ''}"><i style="width:${pct}%"></i></div>`;
}

function viewToday() {
  const d = day(), type = dayType(cur), ov = state.settings.foods;
  const t = totals(d, FOODS, ov);
  const items = itemsForDay(FOODS, type);
  let wake;
  if (d.wake) {
    const [h, m] = d.wake.split(':').map(Number);
    const due = new Date(2000, 0, 1, h, m + 30);
    wake = `<div class="split"><span>Up at <b>${d.wake}</b></span><span>Breakfast due <b>${due.toTimeString().slice(0, 5)}</b></span></div>
      <button class="btn ghost full" style="margin-top:8px" data-act="unwake">Undo</button>`;
  } else wake = `<button class="btn big" data-act="wake">☀️ I'm up</button>`;
  let html = `<div class="card">${wake}</div>
    <div class="card">${bar('Calories', t.kcal, state.settings.kcal, 'kcal')}${bar('Protein', t.p, state.settings.protein, 'g')}</div>`;
  for (const slot of SLOTS) {
    const list = items.filter(f => f.slot === slot);
    if (!list.length) continue;
    html += `<div class="card"><h2>${slot}</h2>`;
    for (const f of list) {
      const on = !!d.checked[f.id];
      const opt = food(FOODS, f.id, d.choice[f.id], ov);
      const sel = f.options.length > 1
        ? `<select data-choice="${f.id}">${f.options.map(o => `<option value="${o.id}"${o.id === opt.id ? ' selected' : ''}>${esc(o.name)}</option>`).join('')}</select>` : '';
      html += `<div class="row${on ? ' done' : ''}"><label><input type="checkbox" data-check="${f.id}"${on ? ' checked' : ''}>
        <span class="name">${esc(f.name)}</span></label>${sel}<span class="meta">${opt.kcal ? `${opt.kcal} kcal · ${fmt(opt.p)} g` : ''}</span></div>`;
    }
    html += `</div>`;
  }
  return html;
}

function exOptions() {
  const ex = allEx();
  return `<option value="">Choose exercise…</option>` + GROUPS.map(g => {
    const l = ex.filter(e => e.group === g);
    return l.length ? `<optgroup label="${g}">${l.map(e => `<option value="${esc(e.id)}"${e.id === ui.ex ? ' selected' : ''}>${esc(e.name)}</option>`).join('')}</optgroup>` : '';
  }).join('') + `<option value="__new">+ Add new exercise…</option>`;
}

function viewWorkout() {
  const d = day(), type = dayType(cur), mins = CARDIO[type];
  let html = `<div class="card"><div class="row"><label><input type="checkbox" data-act="cardio"${d.cardio ? ' checked' : ''}>
    <span class="name">Cardio ${mins} min · ${CARDIO.note}</span></label></div></div>`;
  if (type === 'rest') html += `<p class="muted" style="margin:0 4px 12px">Rest day: cardio only. You can still log strength below.</p>`;
  html += `<div class="card"><h2>Strength</h2><select id="exSel" class="full">${exOptions()}</select>`;
  if (ui.adding) {
    html += `<div style="margin-top:10px;display:grid;gap:8px">
      <input type="text" id="newName" placeholder="Exercise name" maxlength="60">
      <select id="newGroup">${GROUPS.map(g => `<option>${g}</option>`).join('')}</select>
      <select id="newMode"><option value="reps">Reps × kg</option><option value="time">Seconds (timed)</option></select>
      <div class="inputs"><button class="btn" data-act="saveEx" style="flex:1">Save exercise</button><button class="btn ghost" data-act="cancelEx">Cancel</button></div>
      <span id="newErr" class="muted" style="color:var(--bad)"></span></div>`;
  }
  const ex = exById(ui.ex);
  if (ex) {
    const timed = ex.mode === 'time';
    const last = lastSession(state.days, ex.id, cur);
    const prev = (d.sets.filter(s => s.ex === ex.id).at(-1)) || last?.sets.at(-1);
    html += ex.noImg || ex.custom ? `<div class="exImg noImg">🏋️</div>`
      : `<img class="exImg" src="${imgUrl(ex.id)}" alt="${esc(ex.name)}" onerror="this.outerHTML='<div class=&quot;exImg noImg&quot;>🏋️</div>'">`;
    html += `<p class="muted" style="margin:0 0 8px">${last ? `Last time (${last.date}): ${last.sets.map(setText).join(', ')}` : 'First time logging this one.'}</p>`;
    html += timed
      ? `<div class="inputs"><div><small>Seconds</small><input type="number" id="inSec" inputmode="numeric" min="1" value="${prev?.sec ?? ''}"></div><button class="btn" data-act="addSet">Add set</button></div>`
      : `<div class="inputs"><div><small>Reps</small><input type="number" id="inReps" inputmode="numeric" min="1" value="${prev?.reps ?? ''}"></div>
         <div><small>kg</small><input type="number" id="inKg" inputmode="decimal" min="0" step="0.5" value="${prev?.kg ?? ''}"></div><button class="btn" data-act="addSet">Add set</button></div>`;
    html += `<span id="setErr" class="muted" style="color:var(--bad)"></span>`;
  }
  html += `</div>`;
  const done = [...new Set(d.sets.map(s => s.ex))];
  if (done.length) {
    html += `<div class="card"><h2>Logged today</h2>`;
    for (const id of done) {
      html += `<div style="margin-top:8px"><b>${esc(exById(id)?.name || id)}</b>`;
      d.sets.forEach((s, i) => { if (s.ex === id) html += `<div class="set"><span>${setText(s)}</span><button class="x" data-del="${i}" aria-label="Delete set">×</button></div>`; });
      html += `</div>`;
    }
    html += `</div>`;
  }
  return html;
}

function chart() {
  const s = state.settings, W = 320, H = 170, P = 26;
  const t0 = new Date(s.startDate + 'T00:00').getTime(), t1 = new Date(s.goalDate + 'T00:00').getTime();
  const pts = Object.entries(state.days).filter(([, v]) => v.weight != null).sort(([a], [b]) => (a < b ? -1 : 1));
  const ws = pts.map(([, v]) => v.weight);
  const lo = Math.floor(Math.min(s.goalKg, ...ws) - 1), hi = Math.ceil(Math.max(s.startKg, ...ws) + 1);
  const x = (d) => P + ((new Date(d + 'T00:00').getTime() - t0) / (t1 - t0)) * (W - P - 6);
  const y = (kg) => 6 + ((hi - kg) / (hi - lo)) * (H - P - 6);
  const avg = pts.map(([d]) => `${x(d)},${y(movingAverage(state.days, d, 7))}`).join(' ');
  const ticks = [hi, Math.round((hi + lo) / 2), lo];
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight vs target">
    ${ticks.map(k => `<line x1="${P}" x2="${W}" y1="${y(k)}" y2="${y(k)}" stroke="var(--line)"/><text x="0" y="${y(k) + 4}" font-size="10" fill="var(--muted)">${k}</text>`).join('')}
    <line x1="${x(s.startDate)}" y1="${y(s.startKg)}" x2="${x(s.goalDate)}" y2="${y(s.goalKg)}" stroke="var(--muted)" stroke-dasharray="4 4"/>
    ${pts.map(([d, v]) => `<circle cx="${x(d)}" cy="${y(v.weight)}" r="2.5" fill="var(--muted)"/>`).join('')}
    ${pts.length > 1 ? `<polyline points="${avg}" fill="none" stroke="var(--acc)" stroke-width="2.5"/>` : ''}
    <text x="${P}" y="${H - 6}" font-size="10" fill="var(--muted)">${s.startDate}</text>
    <text x="${W}" y="${H - 6}" font-size="10" fill="var(--muted)" text-anchor="end">${s.goalDate}</text></svg>
    <p class="muted" style="margin:6px 0 0">Dots = weigh-ins · green = 7-day average · dashed = target</p>`;
}

function viewProgress() {
  const d = day(), s = state.settings;
  const latest = Object.entries(state.days).filter(([k, v]) => v.weight != null && k <= cur).sort().at(-1);
  const avg = movingAverage(state.days, cur, 7), tgt = targetWeight(s, cur);
  const diff = avg != null ? Math.round((avg - tgt) * 10) / 10 : null;
  let html = `<div class="card"><h2>Weight for this day</h2><div class="inputs"><div><input type="number" id="inW" inputmode="decimal" step="0.1" placeholder="kg" value="${d.weight ?? ''}"></div>
    <button class="btn" data-act="saveW">Save</button></div><span id="wErr" class="muted" style="color:var(--bad)"></span></div>
    <div class="card grid">
      <div class="stat"><b>${s.startKg}</b><span>Start kg</span></div>
      <div class="stat"><b>${latest ? fmt(latest[1].weight) : '–'}</b><span>Latest kg</span></div>
      <div class="stat"><b>${avg ?? '–'}</b><span>7-day average</span></div>
      <div class="stat"><b>${tgt}</b><span>Target for this day</span></div>
    </div>`;
  if (diff != null) html += `<p class="${diff <= 0 ? 'good' : 'behind'}" style="margin:0 4px 12px">${diff <= 0 ? `✅ ${Math.abs(diff)} kg ahead of plan` : `⚠️ ${diff} kg behind plan`} · ${fmt(s.startKg - (avg ?? s.startKg))} kg lost so far</p>`;
  html += `<div class="card"><button class="btn big" data-act="report">📄 Weekly report for trainer (PDF)</button>
    <p class="muted" style="margin:8px 0 0">Covers the 7 days ending on this date. In the print screen choose “Save as PDF”, then share it.</p></div>`;
  html += `<div class="card">${chart()}</div>`;
  const rows = allEx().map(e => [e, bestSet(state.days, e.id)]).filter(([, b]) => b);
  html += `<div class="card"><h2>Best sets</h2>${rows.length ? `<table>${rows.map(([e, b]) => `<tr><td>${esc(e.name)}</td><td>${setText(b)}</td></tr>`).join('')}</table>` : '<p class="muted">Log some sets to see your bests.</p>'}</div>`;
  return html;
}

function viewSettings() {
  const s = state.settings;
  const num = (k, label, step = 1) => `<div><small>${label}</small><input type="number" step="${step}" data-set="${k}" value="${s[k]}"></div>`;
  const dt = (k, label) => `<div><small>${label}</small><input type="date" data-set="${k}" value="${s[k]}"></div>`;
  let foods = '';
  for (const f of FOODS) for (const o of f.options) {
    const v = food(FOODS, f.id, o.id, s.foods);
    if (!o.kcal && !v.kcal) continue;
    foods += `<div class="row"><span style="flex:1;font-size:14px">${esc(f.name)}${o.name ? ` – ${esc(o.name)}` : ''}</span>
      <input type="number" style="width:76px" data-food="${f.id}:${o.id}:kcal" value="${v.kcal}" aria-label="kcal"><input type="number" style="width:64px" step="0.1" data-food="${f.id}:${o.id}:p" value="${v.p}" aria-label="protein g"></div>`;
  }
  return `<div class="card"><h2>Daily targets</h2><div class="inputs">${num('kcal', 'kcal')}${num('protein', 'Protein g')}</div></div>
    <div class="card"><h2>Weight goal</h2><div class="inputs">${num('startKg', 'Start kg', 0.1)}${num('goalKg', 'Goal kg', 0.1)}</div>
      <div class="inputs" style="margin-top:8px">${dt('startDate', 'Start date')}${dt('goalDate', 'Goal date')}</div></div>
    <div class="card"><details><summary>Food values (kcal · protein g)</summary>${foods}</details></div>
    <div class="card"><h2>Backup</h2><p class="muted" style="margin-top:0">Your data lives only on this phone. Export a backup weekly.</p>
      <div class="inputs"><button class="btn" data-act="export" style="flex:1">Export backup</button>
      <label class="btn ghost" style="flex:1;text-align:center">Import<input type="file" id="importFile" accept="application/json" hidden></label></div>
      <span id="impMsg" class="muted"></span></div>`;
}

function reportHtml() {
  const w = weekSummary(state, cur, FOODS), s = state.settings;
  const d = (x) => new Date(x + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const kg = (v) => (v == null ? '–' : `${fmt(v)} kg`);
  const vs = w.avg7 != null ? Math.round((w.avg7 - w.target) * 10) / 10 : null;
  const lifts = w.lifts.map(l => {
    const e = exById(l.ex);
    const up = l.prev && (l.best.sec != null ? l.best.sec > l.prev.sec : l.best.kg > l.prev.kg || (l.best.kg === l.prev.kg && l.best.reps > l.prev.reps));
    return `<tr><td>${esc(e?.name || l.ex)}</td><td>${setText(l.best)}</td><td>${l.prev ? setText(l.prev) : '–'}</td><td>${up ? '▲' : ''}</td></tr>`;
  }).join('');
  return `<h1>Weekly report · ${d(w.from)} – ${d(w.to)}</h1>
    <p class="sub">Goal: ${s.startKg} → ${s.goalKg} kg by ${d(s.goalDate)} · Targets ${s.kcal} kcal, ${s.protein} g protein/day</p>
    <h2>Weight</h2><table><tr><td>Start of week</td><td>${kg(w.weightStart)}</td><td>End of week</td><td>${kg(w.weightEnd)}</td></tr>
      <tr><td>Change</td><td>${w.weightChange == null ? '–' : (w.weightChange > 0 ? '+' : '') + fmt(w.weightChange) + ' kg'}</td><td>7-day avg vs plan</td><td>${kg(w.avg7)} vs ${kg(w.target)}${vs == null ? '' : vs <= 0 ? ' (on track)' : ` (+${vs} behind)`}</td></tr></table>
    <h2>Training</h2><table><tr><td>Cardio days</td><td>${w.cardioDays} / 7</td><td>Strength sessions</td><td>${w.gymSessions} / ${w.gymPlanned} planned</td></tr></table>
    <h2>Strength — best set per exercise</h2>${lifts ? `<table class="lifts"><tr><th>Exercise</th><th>This week</th><th>Last week</th><th></th></tr>${lifts}</table>` : '<p>No sets logged this week.</p>'}
    <h2>Diet</h2><table><tr><td>Avg calories</td><td>${w.avg ? w.avg.kcal + ' kcal' : '–'}</td><td>Avg protein</td><td>${w.avg ? fmt(w.avg.p) + ' g' : '–'}</td></tr>
      <tr><td>Plan items ticked</td><td>${w.adherence}%</td><td></td><td></td></tr></table>
    <p class="sub">Calorie and protein figures are estimates from the meal plan.</p>`;
}

function render() {
  header();
  $('#view').innerHTML = { today: viewToday, workout: viewWorkout, progress: viewProgress, settings: viewSettings }[tab]();
}

const err = (id, msg) => { const e = $(id); if (e) e.textContent = msg; };

document.addEventListener('click', (e) => {
  const t = e.target.closest('[data-tab],[data-act],[data-del],#prev,#next');
  if (!t) return;
  if (t.id === 'prev' || t.id === 'next') { cur = addDays(cur, t.id === 'prev' ? -1 : 1); return render(); }
  if (t.dataset.tab) { tab = t.dataset.tab; return render(); }
  if (t.dataset.del != null) { day().sets.splice(+t.dataset.del, 1); persist(); return render(); }
  const d = day();
  switch (t.dataset.act) {
    case 'wake': d.wake = new Date().toTimeString().slice(0, 5); d.checked.water = true; break;
    case 'unwake': delete d.wake; break;
    case 'cardio': d.cardio = t.checked; break;
    case 'cancelEx': ui.adding = false; break;
    case 'saveEx': {
      const name = $('#newName').value.trim();
      if (!name) return err('#newErr', 'Enter a name first');
      if (allEx().some(x => x.name.toLowerCase() === name.toLowerCase())) return err('#newErr', 'That exercise already exists');
      const ex = { id: 'c-' + Date.now(), name, group: $('#newGroup').value, mode: $('#newMode').value, custom: true };
      state.customExercises.push(ex); ui.ex = ex.id; ui.adding = false; break;
    }
    case 'addSet': {
      const ex = exById(ui.ex);
      if (ex.mode === 'time') {
        const sec = +$('#inSec').value;
        if (!(sec > 0)) return err('#setErr', 'Enter seconds');
        d.sets.push({ ex: ex.id, sec });
      } else {
        const reps = +$('#inReps').value, kg = +$('#inKg').value;
        if (!(reps > 0) || !(kg >= 0) || $('#inKg').value === '') return err('#setErr', 'Enter reps and kg (0 for bodyweight)');
        d.sets.push({ ex: ex.id, reps, kg });
      }
      break;
    }
    case 'saveW': {
      const w = +$('#inW').value;
      if (!(w > 30 && w < 300)) return err('#wErr', 'Enter a weight in kg');
      d.weight = w; break;
    }
    case 'report': {
      const r = $('#report') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'report' }));
      r.innerHTML = reportHtml();
      document.title = `Weekly report ${cur}`;
      window.print();
      document.title = 'Routine Tracker';
      return;
    }
    case 'export': {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 1)], { type: 'application/json' }));
      a.download = `routine-backup-${iso(new Date())}.json`; a.click(); return;
    }
    default: return;
  }
  persist(); render();
});

document.addEventListener('change', (e) => {
  const t = e.target, d = day();
  if (t.dataset.check) { d.checked[t.dataset.check] = t.checked; }
  else if (t.dataset.choice) { d.choice[t.dataset.choice] = t.value; }
  else if (t.id === 'exSel') { if (t.value === '__new') { ui.adding = true; } else { ui.ex = t.value; ui.adding = false; } return render(); }
  else if (t.dataset.set) { const k = t.dataset.set; state.settings[k] = t.type === 'date' ? t.value : +t.value; persist(); return; }
  else if (t.dataset.food) {
    const [id, opt, field] = t.dataset.food.split(':'); const key = `${id}:${opt}`;
    state.settings.foods[key] = { ...food(FOODS, id, opt, state.settings.foods), ...state.settings.foods[key], [field]: +t.value };
    delete state.settings.foods[key].id; delete state.settings.foods[key].name; persist(); return;
  } else if (t.id === 'importFile' && t.files[0]) {
    t.files[0].text().then(txt => {
      let data; try { data = JSON.parse(txt); } catch { data = null; }
      if (!validateImport(data)) return err('#impMsg', '❌ Not a valid backup file');
      state = load({ getItem: () => JSON.stringify(data), setItem() {} }).state; persist(); render();
      err('#impMsg', '✅ Backup restored');
    });
    return;
  } else return;
  persist(); render();
});

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
