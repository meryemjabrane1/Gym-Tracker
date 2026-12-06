/* ============================================================
   PROGRAM DATA
   ------------------------------------------------------------
   This is the only file you should need to edit to change your
   program. Everything else (index.html, style.css, app.js)
   just reads from this file.

   To edit an exercise: change the text inside the quotes.
   To add a set: increase "sets". To add a whole exercise: copy
   an existing { ... } block inside an "exercises" array and
   edit it.

   lib: "..." links an exercise to its how-to page, pictures and
   swaps in library.js. If you add a new exercise without a lib,
   it still works — it just won't have a picture.

   Do not delete the commas between items or the quote marks —
   everything else is safe to change.
   ============================================================ */

const PROGRAM = {

  programName: "3-Day Full Body",
  subtitle: "Built around football + piriformis & PCOS-aware training",

  // Shown on the Overview tab
  aboutCards: [
    {
      title: "Piriformis syndrome",
      icon: "hip",
      text: "Exercise order and cues throughout this program are chosen to avoid loaded deep hip flexion combined with external rotation, and to build the internal rotators and glute med/min that tend to be inhibited. Your left leg gets an extra rotation cue on unilateral moves — that's not a mistake, it's on purpose."
    },
    {
      title: "PCOS",
      icon: "leaf",
      text: "Moderate-intensity resistance training in the 8–15 rep range supports insulin sensitivity without adding extra high-intensity stress — your matches already cover that. Rest periods are built in; there's no reason to rush through this."
    },
    {
      title: "Desk job + football",
      icon: "chair",
      text: "This is a full-body split, not a leg-crushing day before or after football. If a match lands within a day of a lower-body-heavy session, swap in Day 2 (Upper & Core) that week instead, or drop the load about 20%."
    }
  ],

  // General rules shown on the Overview tab
  guidelines: [
    "Aim for RPE 6–8 on working sets — roughly 2–3 reps left in the tank, not grinding to failure.",
    "Only add weight once you hit the top of the rep range on every set with clean form.",
    "Sharp, shooting, or radiating pain down the leg means stop that exercise and swap to the regression noted, not push through.",
    "It's normal for your left leg to feel or perform differently on unilateral work — track it, don't force it to match the right side.",
    "3 sessions a week is the target, not a minimum — a missed day doesn't need to be made up, just picked back up next session."
  ],

  // The same warm-up runs before every session
  warmup: {
    title: "Warm-Up",
    duration: "~8 min, every session",
    exercises: [
      { lib: "bike", name: "Easy bike or row", detail: "3–4 min, easy pace", note: "Just raise your heart rate, nothing hard yet." },
      { lib: "cat-cow", name: "Cat–Cow", detail: "10 slow reps", note: "" },
      { lib: "hip-90-90", name: "90/90 Hip Switches", detail: "6 reps per side", note: "Move slow and controlled — stay pain-free." },
      { lib: "worlds-greatest", name: "World's Greatest Stretch", detail: "5 reps per side", note: "" },
      { lib: "glute-bridge", name: "Glute Bridge", detail: "15 reps", note: "Wake the glutes up before anything hip-dominant." },
      { lib: "band-lateral-walk", name: "Band Lateral Walk", detail: "10 steps each direction", note: "Light band, stay low." },
      { lib: "bird-dog", name: "Bird Dog", detail: "8 reps per side", note: "" }
    ]
  },

  // The same cooldown runs after every session
  cooldown: {
    title: "Cool-Down",
    duration: "~8–10 min, every session",
    exercises: [
      { lib: "kneeling-hip-flexor", name: "Kneeling Hip Flexor Stretch", detail: "45 sec per side", note: "Couch-stretch style — this is the important one for you." },
      { lib: "standing-quad", name: "Standing Quad Stretch", detail: "30 sec per side", note: "" },
      { lib: "figure-4", name: "Supine Figure-4 Stretch", detail: "30–45 sec per side", note: "Gentle only — back off if it aggravates anything." },
      { lib: "hamstring-stretch", name: "Hamstring Stretch", detail: "30 sec per side", note: "Seated or standing, whichever feels better today." },
      { lib: "childs-pose", name: "Child's Pose with Side Reach", detail: "30 sec per side", note: "" },
      { lib: "breathing", name: "Diaphragmatic Breathing", detail: "1 min", note: "Slow nasal breathing, let the hip flexors let go." }
    ]
  },

  // The three training days
  days: [
    {
      id: "day1",
      label: "Day 1",
      focus: "Posterior Chain & Glutes",
      icon: "hip",
      exercises: [
        { lib: "hip-thrust", name: "Barbell Hip Thrust", sets: 4, reps: "10–12", rest: "90s", note: "" },
        { lib: "back-squat", name: "Back Squat", sets: 3, reps: "8–10", rest: "90s", note: "Only as deep as feels pain-free today." },
        { lib: "sl-rdl", name: "Single-Leg Romanian Deadlift", sets: 3, reps: "8 / side", rest: "60s", note: "Left leg: keep the hip square, resist rotating out." },
        { lib: "chest-supported-row", name: "Chest-Supported Row", sets: 3, reps: "10–12", rest: "60s", note: "" },
        { lib: "cable-pull-through", name: "Cable Pull-Through", sets: 3, reps: "12", rest: "60s", note: "" },
        { lib: "clamshell", name: "Weighted Side-Lying Clamshell", sets: 3, reps: "12 / side", rest: "45s", note: "Extra focus on the left hip." },
        { lib: "plank", name: "Plank", sets: 3, reps: "30–45s", rest: "45s", note: "" }
      ]
    },
    {
      id: "day2",
      label: "Day 2",
      focus: "Upper Body & Core Stability",
      icon: "arm",
      exercises: [
        { lib: "db-bench", name: "Dumbbell Bench Press", sets: 4, reps: "8–10", rest: "90s", note: "Flat or incline." },
        { lib: "lat-pulldown", name: "Lat Pulldown", sets: 3, reps: "10–12", rest: "60s", note: "" },
        { lib: "seated-cable-row", name: "Seated Cable Row", sets: 3, reps: "10–12", rest: "60s", note: "" },
        { lib: "db-shoulder-press", name: "Standing Dumbbell Shoulder Press", sets: 3, reps: "8–10", rest: "90s", note: "" },
        { lib: "suitcase-carry", name: "Suitcase Carry", sets: 3, reps: "20–30m / side", rest: "60s", note: "Heavy dumbbell, one side — resist leaning." },
        { lib: "pallof-press", name: "Cable Pallof Press", sets: 3, reps: "10 / side", rest: "45s", note: "" },
        { lib: "dead-bug", name: "Dead Bug", sets: 3, reps: "10 / side", rest: "45s", note: "" }
      ]
    },
    {
      id: "day3",
      label: "Day 3",
      focus: "Lower Body & Balance",
      icon: "balance",
      exercises: [
        { lib: "bulgarian-split-squat", name: "Bulgarian Split Squat", sets: 3, reps: "8–10 / side", rest: "90s", note: "Left leg: watch the knee doesn't drift outward." },
        { lib: "leg-press", name: "Leg Press", sets: 3, reps: "10–12", rest: "90s", note: "Controlled depth, no pain at the bottom." },
        { lib: "sl-glute-bridge", name: "Single-Leg Glute Bridge", sets: 3, reps: "10 / side", rest: "60s", note: "" },
        { lib: "cable-hip-ir", name: "Standing Cable Hip Internal Rotation", sets: 3, reps: "12 / side", rest: "45s", note: "This one is directly for you — especially the left." },
        { lib: "cable-hip-abduction", name: "Standing Cable Hip Abduction", sets: 3, reps: "12 / side", rest: "45s", note: "" },
        { lib: "half-kneeling-row", name: "Half-Kneeling Single-Arm Cable Row", sets: 3, reps: "10 / side", rest: "60s", note: "" },
        { lib: "side-plank-abduction", name: "Side Plank with Hip Abduction", sets: 3, reps: "8 / side", rest: "45s", note: "" }
      ]
    }
  ]
};
