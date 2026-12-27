// Static plan data. kcal / p (protein g) are estimates; editable in Settings.
const one = (kcal, p) => [{ id: 'std', name: '', kcal, p }];

export const SLOTS = ['Morning', 'Breakfast', 'Lunch', 'Pre-workout', 'Gym', 'Post-workout', 'Dinner', 'Night'];

export const FOODS = [
  { id: 'water', slot: 'Morning', name: 'Hot water (1 glass)', options: one(0, 0) },
  { id: 'bcaa', slot: 'Breakfast', name: 'BCAA tablets', options: one(0, 0) },
  { id: 'omelette', slot: 'Breakfast', name: '2-egg omelette', options: one(190, 13) },
  { id: 'chia', slot: 'Breakfast', name: 'Soaked chia seeds (1 tsp)', options: one(20, 0.7) },
  { id: 'oats', slot: 'Breakfast', name: 'Oats porridge (1 tbsp)', options: one(40, 1.3) },
  { id: 'walnut2', slot: 'Breakfast', name: '2 walnuts', options: one(52, 1.2) },
  { id: 'pumpkin', slot: 'Breakfast', name: 'Pumpkin seeds (1 tsp)', options: one(18, 1) },
  { id: 'vits', slot: 'Breakfast', name: 'Vitamin D, Resveratrol, CoQ10', options: one(0, 0) },
  { id: 'lbread', slot: 'Lunch', name: '2 slices sourdough wheat', options: one(200, 8) },
  { id: 'apple', slot: 'Lunch', name: 'Apple', options: one(95, 0.5) },
  { id: 'lprotein', slot: 'Lunch', name: 'Protein', options: [
    { id: 'chk50', name: '50 g chicken', kcal: 83, p: 15.5 },
    { id: 'egg3', name: '3 eggs', kcal: 215, p: 19 },
    { id: 'chk150', name: '150 g chicken', kcal: 248, p: 46 },
  ] },
  { id: 'prewo', slot: 'Pre-workout', gymOnly: true, name: 'Citrulline, taurine, arginine, theanine, creatine', options: one(0, 0) },
  { id: 'coffee', slot: 'Gym', gymOnly: true, name: 'Coffee', options: one(5, 0.3) },
  { id: 'whey', slot: 'Post-workout', gymOnly: true, name: 'Whey protein (1 scoop)', options: one(120, 24) },
  { id: 'pbread', slot: 'Post-workout', gymOnly: true, name: '1 slice sourdough wheat', options: one(100, 4) },
  { id: 'grapes', slot: 'Post-workout', gymOnly: true, name: 'Dry grapes', options: one(45, 0.5) },
  { id: 'walnut5', slot: 'Post-workout', gymOnly: true, name: '5 walnuts', options: one(130, 3) },
  { id: 'restwhey', slot: 'Post-workout', restOnly: true, name: 'Extra whey scoop (optional)', options: one(120, 24) },
  { id: 'dprotein', slot: 'Dinner', name: 'Protein', options: [
    { id: 'chk100', name: '100 g chicken', kcal: 165, p: 31 },
    { id: 'ew3', name: '3 egg whites (boiled)', kcal: 51, p: 11 },
  ] },
  { id: 'veg', slot: 'Dinner', name: 'Veg mix 100 g (capsicum, pepper, onion, tomato, lettuce)', options: one(30, 1.5) },
  { id: 'curd', slot: 'Dinner', name: 'Lactose-free curd (1 tbsp)', options: one(15, 1) },
  { id: 'dcarb', slot: 'Dinner', name: 'Carb', options: [
    { id: 'rice50', name: '50 g rice', kcal: 65, p: 1.3 },
    { id: 'bread1', name: '1 slice sourdough', kcal: 100, p: 4 },
  ] },
  { id: 'ashwa', slot: 'Night', name: 'Ashwagandha', options: one(0, 0) },
  { id: 'mag', slot: 'Night', name: 'Magnesium', options: one(0, 0) },
];

export const GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];

// img = free-exercise-db folder id (public domain). mode: reps (reps x kg) | time (seconds)
export const EXERCISES = [
  { id: 'Dumbbell_Bench_Press', name: 'Dumbbell bench press', group: 'Chest' },
  { id: 'Incline_Dumbbell_Press', name: 'Incline dumbbell press', group: 'Chest' },
  { id: 'Cable_Crossover', name: 'Cable crossover', group: 'Chest' },
  { id: 'Wide-Grip_Lat_Pulldown', name: 'Lat pulldown (wide)', group: 'Back' },
  { id: 'Close-Grip_Front_Lat_Pulldown', name: 'Lat pulldown (close)', group: 'Back' },
  { id: 'Leverage_Iso_Row', name: 'Seated row machine', group: 'Back' },
  { id: 'One-Arm_Dumbbell_Row', name: 'One-arm dumbbell row', group: 'Back' },
  { id: 'Pullups', name: 'Pull-ups', group: 'Back' },
  { id: 'Dumbbell_Shrug', name: 'Dumbbell shrug', group: 'Back' },
  { id: 'Leg_Extensions', name: 'Leg extension', group: 'Legs' },
  { id: 'Lying_Leg_Curls', name: 'Lying leg curl', group: 'Legs' },
  { id: 'Dumbbell_Lunges', name: 'Dumbbell lunges', group: 'Legs' },
  { id: 'Standing_Calf_Raises', name: 'Standing calf raise', group: 'Legs' },
  { id: 'Dumbbell_Shoulder_Press', name: 'Dumbbell shoulder press', group: 'Shoulders' },
  { id: 'Machine_Shoulder_Military_Press', name: 'Machine shoulder press', group: 'Shoulders' },
  { id: 'Side_Lateral_Raise', name: 'Lateral raise', group: 'Shoulders' },
  { id: 'Reverse_Flyes', name: 'Reverse fly', group: 'Shoulders' },
  { id: 'Face_Pull', name: 'Face pull', group: 'Shoulders' },
  { id: 'Dumbbell_Bicep_Curl', name: 'Dumbbell bicep curl', group: 'Arms' },
  { id: 'Hammer_Curls', name: 'Hammer curl', group: 'Arms' },
  { id: 'Triceps_Pushdown_-_Rope_Attachment', name: 'Triceps pushdown (rope)', group: 'Arms' },
  { id: 'Flat_Bench_Lying_Leg_Raise', name: 'Bench leg raise', group: 'Core' },
  { id: 'bear-hold', name: 'Bear hold', group: 'Core', mode: 'time', noImg: true },
  { id: 'Battling_Ropes', name: 'Battle ropes', group: 'Core', mode: 'time' },
];

export const imgUrl = (id) => `https://cdn.jsdelivr.net/gh/yuhonas/free-exercise-db@main/exercises/${id}/0.jpg`;

export const GYM_DAYS = [1, 3, 5, 6]; // Mon Wed Fri Sat
export const CARDIO = { gym: 30, rest: 40, note: '10% incline, speed 3.5' };
export const CARDIO_TYPES = [
  { id: 'treadmill', name: 'Treadmill', treadmill: true },
  { id: 'cycle', name: 'Cycle' },
  { id: 'crosstrainer', name: 'Cross trainer' },
  { id: 'stairs', name: 'Stair climber' },
  { id: 'rowing', name: 'Rowing machine' },
  { id: 'skipping', name: 'Skipping' },
];

export const DEFAULT_SETTINGS = {
  kcal: 1800, protein: 150,
  startKg: 107, goalKg: 87, startDate: '2026-12-29', goalDate: '2027-05-29',
  foods: {}, // overrides: { "itemId:optionId": {kcal, p} }
};
