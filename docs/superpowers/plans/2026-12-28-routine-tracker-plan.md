# Routine Tracker — Build Plan

Spec: `docs/superpowers/specs/2026-12-28-routine-tracker-design.md`. TDD for logic; manual check for UI.

1. **data.js** — foods (with options), exercises (DB ids + custom-capable), schedule.
2. **logic.js (tests first)** — `dayType(date)`, `itemsForDay(date)`, `totals(day, foods)`, `lastSession(days, exId, beforeDate)`, `bestSet(days, exId)`, `targetWeight(settings, date)`, `movingAverage(days, date, n)`.
3. **store.js (tests first)** — `load/save`, corrupt → backup + fresh, `validateImport`.
4. **index.html + app.js + style** — 4 tabs: Today, Workout, Progress, Settings. Phone-first.
5. **PWA** — manifest, icon, service worker (app shell cache + image cache).
6. **Verify** — `node --test` green; open in browser at 375 px; tick items, log sets, log weight, export/import.
7. **Ship** — create public repo `PHILEMON2610/routine-tracker`, push, enable Pages, open the live URL to confirm.

Execution: inline in this session, one commit per step.
