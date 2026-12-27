# Routine Tracker — Design Spec (2026-12-28)

## Goal
Phone web app to follow a daily diet + workout routine while losing 107 → 87 kg in 5 months.
Success = ticking the day takes < 1 min, and progress (weight trend, lifts) is visible.

## User facts
- Male, 32, 178 cm, 107 kg on 2026-12-29. Goal 87 kg by 2027-05-29. Timezone IST.
- Targets: 1,800 kcal/day, 150 g protein/day (Mifflin estimate, editable).
- Android phone. Reminders live in Google Calendar (already imported) — not in the app.

## Platform
- Static site: `index.html` + ES modules, no build step, no framework, no backend.
- PWA: `manifest.webmanifest` + service worker → installable, works offline.
- Data: `localStorage` on the phone. Backup = export/import JSON file.
- Host: GitHub Pages, public repo `PHILEMON2610/routine-tracker`.
- Exercise images: free-exercise-db (public domain) via `cdn.jsdelivr.net`; cached by the service worker after first view.

## Day types
| Day | Type | Cardio |
|---|---|---|
| Mon, Wed, Fri, Sat | Gym | 30 min, 10% incline, 3.5 speed + strength |
| Tue, Thu, Sun | Rest | 40 min, 10% incline, 3.5 speed |

## Screens
1. **Today**
   - "I'm up" button → stores wake time, shows "breakfast due at wake+30".
   - Checklist grouped by slot (Morning, Breakfast, Lunch, Pre-workout*, Gym*, Post-workout*, Dinner, Night). *Gym days only.
   - Items with alternatives show a swap selector; totals use the chosen option.
   - Bar: kcal and protein eaten vs target.
2. **Workout**
   - Cardio check box (minutes pre-filled by day type).
   - Gym days: dropdown grouped by muscle → shows picture → log sets (reps × kg, or seconds for timed).
   - Shows last session's sets for that exercise.
   - "+ Add new exercise": name, muscle group, reps×kg or seconds. Saved permanently; no picture (icon).
3. **Progress**
   - Log weight. Chart: daily weights, 7-day average, target line 107 → 87.
   - Best set per exercise (max kg × reps, or max seconds).
4. **Settings**
   - Edit targets and food values. Export / import backup JSON.

## Diet items (kcal / protein g — estimates, editable)
| Slot | Item | Options |
|---|---|---|
| Morning | Hot water | 0 / 0 |
| Breakfast | BCAA tablets | 0 / 0 |
| Breakfast | 2-egg omelette | 190 / 13 |
| Breakfast | Chia seeds 1 tsp | 20 / 0.7 |
| Breakfast | Oats porridge 1 tbsp | 40 / 1.3 |
| Breakfast | 2 walnuts | 52 / 1.2 |
| Breakfast | Pumpkin seeds 1 tsp | 18 / 1 |
| Breakfast | Vitamin D, Resveratrol, CoQ10 | 0 / 0 |
| Lunch | 2 slices sourdough wheat | 200 / 8 |
| Lunch | Apple | 95 / 0.5 |
| Lunch | Protein | 50 g chicken 83/15.5 · 3 eggs 215/19 · 150 g chicken 248/46 |
| Pre-workout* | Citrulline, taurine, arginine, theanine, creatine | 0 / 0 |
| Gym* | Coffee | 5 / 0.3 |
| Post-workout* | Whey 1 scoop | 120 / 24 |
| Post-workout* | 1 slice sourdough | 100 / 4 |
| Post-workout* | Dry grapes | 45 / 0.5 |
| Post-workout* | 5 walnuts | 130 / 3 |
| Rest day | Extra whey scoop (optional) | 120 / 24 |
| Dinner | Protein | 100 g chicken 165/31 · 3 egg whites boiled 51/11 |
| Dinner | Veg mix (capsicum, bell pepper, onion, tomato, lettuce) — 100 g total | 30 / 1.5 |
| Dinner | Lactose-free curd 1 tbsp | 15 / 1 |
| Dinner | Carb | 50 g rice 65/1.3 · 1 slice sourdough 100/4 |
| Night | Ashwagandha | 0 / 0 |
| Night | Magnesium | 0 / 0 |

Base plan totals ≈ 1,370 kcal / 108 g protein (gym day). App shows the gap to target.

## Exercises (preloaded)
- Chest: Dumbbell bench press, Incline dumbbell press, Cable crossover
- Back: Wide-grip lat pulldown, Close-grip lat pulldown, Seated row machine, One-arm dumbbell row, Pull-ups, Dumbbell shrug
- Legs: Leg extension, Lying leg curl, Dumbbell lunges, Standing calf raise
- Shoulders: Dumbbell shoulder press, Machine shoulder press, Lateral raise, Reverse fly, Face pull
- Arms: Dumbbell bicep curl, Hammer curl, Triceps pushdown (rope)
- Core: Bench leg raise (reps), Bear hold (seconds, no image), Battle ropes (seconds)

## Data model (localStorage key `rt.v1`)
```
{ settings:{kcal,protein,startKg,goalKg,startDate,goalDate,foods:{...overrides}},
  customExercises:[{id,name,group,mode:"reps"|"time"}],
  days:{ "2026-12-29":{ wake:"07:12", checked:{itemId:true}, choice:{itemId:optionId},
        cardio:true, weight:106.4,
        sets:[{ex:"Leg_Press",reps:12,kg:40}|{ex:"bear-hold",sec:45}] } } }
```

## Units
- `data.js` — foods, exercises, schedule (static).
- `logic.js` — pure functions: dayType, itemsForDay, totals, lastSession, bestSet, targetWeight, movingAverage.
- `store.js` — load/save/export/import.
- `app.js` — rendering + events.
- `sw.js`, `manifest.webmanifest`, `icon.svg`.

## Errors
- Corrupt storage → keep a raw copy under `rt.v1.bak`, start fresh, show a banner.
- Import validates shape before replacing data.
- Image fails to load → icon placeholder.

## Testing
- `node --test` on `logic.js` and `store.js` (import validation).
- Manual browser check at phone size before pushing.

## Out of scope (YAGNI)
Accounts, sync, in-app notifications, APK, barcode/food search, photos for custom exercises.
