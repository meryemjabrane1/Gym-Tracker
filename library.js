/* ============================================================
   EXERCISE LIBRARY
   ------------------------------------------------------------
   How-to details for every exercise the app knows about.
   data.js points at these with  lib: "key".

   photo:  folder name inside img/exercises/ (has 0.jpg = start,
           1.jpg = finish). Photos come from the public-domain
           Free Exercise DB (github.com/yuhonas/free-exercise-db).
   illus:  name of a drawn illustration in illustrations.js,
           used when no matching photo exists.
   caption: shown under the picture when the photo differs a
           little from how YOU do it.
   type:   "reps" (default), "time" (seconds) or "distance" (m)
   inc:    how much weight to add when you progress (kg)
   hip:    true = can irritate the piriformis; the app suggests
           a swap on flare days.
   swaps:  keys of easier / hip-friendlier alternatives.
   ============================================================ */

const LIBRARY = {

  /* ---------------- WARM-UP ---------------- */

  "bike": {
    name: "Easy Bike or Row",
    photo: "Bicycling_Stationary",
    category: "Warm-up",
    muscles: ["Heart & lungs", "Legs"],
    equipment: "Bike or rowing machine",
    type: "time",
    steps: [
      "Set the seat so your knee is slightly bent at the bottom of the pedal stroke.",
      "Pedal at an easy, conversational pace for 3–4 minutes.",
      "Build the pace a little in the last minute so you feel warm, not tired."
    ],
    cues: ["You should be able to talk", "Sit tall — don't slump over the handles"],
    mistakes: ["Going hard — this is a warm-up, not a workout", "Seat too low (deep hip bend every stroke)"],
    forYou: "A seat that's too low means deep hip flexion on every stroke. Raise it a notch if your left hip or buttock feels pinchy. Rowing is fine too; keep the catch short if it bothers the hip."
  },

  "cat-cow": {
    name: "Cat–Cow",
    photo: "Cat_Stretch",
    category: "Warm-up",
    muscles: ["Spine", "Core"],
    equipment: "Mat",
    steps: [
      "Start on hands and knees: hands under shoulders, knees under hips.",
      "Breathe in: let your belly drop, lift your chest and tailbone (cow).",
      "Breathe out: round your back up toward the ceiling, tuck your chin and tailbone (cat).",
      "Move slowly, one breath per position."
    ],
    cues: ["Move one vertebra at a time", "Push the floor away on the cat"],
    mistakes: ["Rushing", "Only moving the neck"],
    forYou: "Great for unsticking your lower back after a day at the desk."
  },

  "hip-90-90": {
    name: "90/90 Hip Switches",
    illus: "hip9090",
    category: "Warm-up",
    muscles: ["Hip rotators", "Glutes"],
    equipment: "Mat",
    hip: true,
    steps: [
      "Sit on the floor, knees bent about 90°, feet wider than hip-width, hands behind you for support.",
      "Let both knees fall to one side, so the front leg and back leg both make a 90° angle.",
      "Lift the knees and rotate them over to the other side.",
      "Keep the movement slow; go only as far as is comfortable."
    ],
    cues: ["Sit tall through the chest", "Lead with the knees, not the feet"],
    mistakes: ["Forcing range", "Collapsing the lower back"],
    forYou: "Move slow and stay pain-free. If your left side feels sharp or nervy, keep your hands back further for support and shrink the range — or skip it on flare days."
  },

  "worlds-greatest": {
    name: "World's Greatest Stretch",
    photo: "Worlds_Greatest_Stretch",
    category: "Warm-up",
    muscles: ["Hip flexors", "Hamstrings", "Upper back"],
    equipment: "None",
    hip: true,
    steps: [
      "Step into a long lunge, back knee off or on the floor.",
      "Put both hands on the floor inside your front foot.",
      "Rotate your chest and reach the arm on the front-leg side to the ceiling, then bring it back down.",
      "Shift your hips back to straighten the front leg for a hamstring stretch. Switch sides."
    ],
    cues: ["Squeeze the back glute", "Follow your top hand with your eyes"],
    mistakes: ["Rushing the reps", "Letting the front knee cave in"],
    forYou: "Squeezing the back-leg glute turns this into a great hip-flexor opener for desk days."
  },

  "glute-bridge": {
    name: "Glute Bridge",
    photo: "Butt_Lift_Bridge",
    category: "Warm-up",
    muscles: ["Glutes", "Hamstrings"],
    equipment: "Mat",
    steps: [
      "Lie on your back, knees bent, feet flat and hip-width apart, arms by your sides.",
      "Brace your stomach lightly and push through your heels to lift your hips.",
      "Squeeze your glutes hard at the top for 1–2 seconds — knees, hips and shoulders in a line.",
      "Lower slowly."
    ],
    cues: ["Ribs down", "Push through the heels", "Squeeze at the top"],
    mistakes: ["Arching the lower back to get higher", "Feeling it mostly in the hamstrings (move feet closer)"],
    forYou: "Wakes up the glutes before hip-dominant work. Your glutes doing their job takes load off the piriformis."
  },

  "band-lateral-walk": {
    name: "Band Lateral Walk",
    photo: "Monster_Walk",
    caption: "Photo shows a forward band walk — you step sideways.",
    category: "Warm-up",
    muscles: ["Glute med", "Hip abductors"],
    equipment: "Mini band",
    steps: [
      "Put a light mini band around your legs just above the knees (or around the ankles for harder).",
      "Feet hip-width, slight squat, chest up.",
      "Step sideways with control, keeping tension on the band the whole time.",
      "Take 10 steps one way, then 10 back."
    ],
    cues: ["Stay low", "Toes forward", "Don't let the feet snap together"],
    mistakes: ["Rocking the upper body side to side", "Band too heavy"],
    forYou: "Builds the glute med/min, the muscles that help stabilise the hip so the piriformis doesn't have to overwork."
  },

  "bird-dog": {
    name: "Bird Dog",
    illus: "birddog",
    category: "Warm-up",
    muscles: ["Core", "Glutes", "Lower back"],
    equipment: "Mat",
    steps: [
      "Start on hands and knees, back flat.",
      "Slowly reach one arm forward and the opposite leg back until both are in line with your body.",
      "Hold for 2 seconds without letting your hips rotate.",
      "Return and switch sides."
    ],
    cues: ["Imagine a glass of water on your lower back", "Reach long, not high"],
    mistakes: ["Lifting the leg too high and arching", "Hips tilting open"],
    forYou: "Teaches your core and glutes to hold the pelvis steady — useful for football and for the hip."
  },

  /* ---------------- COOL-DOWN ---------------- */

  "kneeling-hip-flexor": {
    name: "Kneeling Hip Flexor Stretch",
    photo: "Kneeling_Hip_Flexor",
    category: "Cool-down",
    muscles: ["Hip flexors", "Quads"],
    equipment: "Mat or pad under the knee",
    type: "time",
    steps: [
      "Kneel on one knee (pad under it), other foot flat in front.",
      "Tuck your tailbone under and squeeze the glute of the back leg.",
      "Shift your hips forward slightly until you feel a stretch at the front of the back hip.",
      "Couch-stretch style: put the back foot up on a bench or wall to stretch the quad too."
    ],
    cues: ["Tuck the pelvis first, then move forward", "Stay tall"],
    mistakes: ["Arching the lower back instead of stretching the hip", "Leaning forward too far"],
    forYou: "This is the important one for you — hours of sitting shorten the hip flexors, which changes how your pelvis and glutes work."
  },

  "standing-quad": {
    name: "Standing Quad Stretch",
    illus: "quadstretch",
    category: "Cool-down",
    muscles: ["Quads", "Hip flexors"],
    equipment: "Wall or rack for balance",
    type: "time",
    steps: [
      "Stand tall, holding something for balance.",
      "Bend one knee and hold the ankle behind you.",
      "Keep the knees together and gently tuck the pelvis under.",
      "Hold, breathing slowly, then switch."
    ],
    cues: ["Knees side by side", "Squeeze the glute of the stretching leg"],
    mistakes: ["Knee drifting forward or out", "Arching the back"],
    forYou: "Football is quad-heavy — this helps after matches too."
  },

  "figure-4": {
    name: "Supine Figure-4 Stretch",
    illus: "figure4",
    category: "Cool-down",
    muscles: ["Glutes", "Piriformis"],
    equipment: "Mat",
    type: "time",
    hip: true,
    swaps: ["knee-to-chest"],
    steps: [
      "Lie on your back, knees bent, feet flat.",
      "Cross one ankle over the opposite knee (making a '4').",
      "Gently pull the bottom thigh toward your chest until you feel a stretch in the buttock of the crossed leg.",
      "Hold and breathe. Switch sides."
    ],
    cues: ["Gentle — 3/10 stretch, not 7/10", "Keep your head down and relaxed"],
    mistakes: ["Pulling hard", "Holding through tingling or nerve pain"],
    forYou: "Gentle only. An irritated piriformis can get angrier when stretched hard. Back off if you feel tingling, numbness or pain down the leg — use Knee-to-Chest instead that day."
  },

  "knee-to-chest": {
    name: "Knee-to-Chest Stretch",
    photo: "One_Knee_To_Chest",
    category: "Alternative",
    muscles: ["Glutes", "Lower back"],
    equipment: "Mat",
    type: "time",
    steps: [
      "Lie on your back with both legs straight or knees bent.",
      "Hug one knee gently toward your chest.",
      "Hold and breathe slowly, then switch."
    ],
    cues: ["Relax the shoulders", "Keep the other leg relaxed"],
    mistakes: ["Yanking the knee in"],
    forYou: "A gentler glute stretch for days when the figure-4 is too much."
  },

  "hamstring-stretch": {
    name: "Hamstring Stretch",
    photo: "Hamstring_Stretch",
    category: "Cool-down",
    muscles: ["Hamstrings", "Calves"],
    equipment: "Strap or band (optional)",
    type: "time",
    steps: [
      "Lie on your back, loop a strap around one foot.",
      "Lift the leg up with the knee nearly straight until you feel a stretch behind the thigh.",
      "Keep the other leg relaxed on the floor. Hold, then switch.",
      "Or do it seated/standing — whichever feels better today."
    ],
    cues: ["Slight bend in the knee is fine", "Breathe out to relax into it"],
    mistakes: ["Rounding the back to get further", "Bouncing"],
    forYou: "If you feel it more in the buttock or as a nervy pull down the leg, reduce range — that's nerve tension, not a tight hamstring."
  },

  "childs-pose": {
    name: "Child's Pose with Side Reach",
    photo: "Childs_Pose",
    category: "Cool-down",
    muscles: ["Lats", "Lower back", "Hips"],
    equipment: "Mat",
    type: "time",
    steps: [
      "Kneel, sit back toward your heels and reach your arms forward on the floor.",
      "Walk both hands over to one side to stretch the opposite side of your body.",
      "Hold, breathe into your ribs, then walk the hands to the other side."
    ],
    cues: ["Sink the hips back", "Let the head rest"],
    mistakes: ["Forcing the hips down if knees or hips complain (use a cushion)"],
    forYou: "Widen the knees if sitting back pinches the hip."
  },

  "breathing": {
    name: "Diaphragmatic Breathing",
    illus: "breathing",
    category: "Cool-down",
    muscles: ["Diaphragm", "Nervous system"],
    equipment: "Mat",
    type: "time",
    steps: [
      "Lie on your back, knees bent, one hand on your chest and one on your belly.",
      "Breathe in slowly through your nose for ~4 seconds — the belly hand rises, the chest hand stays still.",
      "Breathe out slowly for ~6 seconds and let your hips and legs go heavy.",
      "Repeat for a minute."
    ],
    cues: ["Long exhale", "Belly rises, chest stays quiet"],
    mistakes: ["Forcing big breaths", "Shrugging the shoulders"],
    forYou: "Long exhales shift your body into 'rest' mode — good for recovery and for stress, which matters with PCOS."
  },

  /* ---------------- DAY 1 ---------------- */

  "hip-thrust": {
    name: "Barbell Hip Thrust",
    photo: "Barbell_Hip_Thrust",
    category: "Glutes",
    muscles: ["Glutes", "Hamstrings", "Core"],
    equipment: "Barbell, bench, bar pad",
    inc: 5,
    swaps: ["barbell-glute-bridge", "glute-bridge"],
    steps: [
      "Sit on the floor with your upper back (just below the shoulder blades) against a bench. Roll a padded bar over your hips.",
      "Feet flat, hip-width apart, so that at the top your shins are vertical.",
      "Tuck your chin, brace, and drive through your heels to lift the hips until your body is flat from knees to shoulders.",
      "Squeeze the glutes hard for a second, then lower under control."
    ],
    cues: ["Chin tucked, eyes forward", "Ribs down at the top", "Drive through the heels"],
    mistakes: ["Over-arching the lower back at the top", "Feet too far out (all hamstrings)", "Feet too close (all quads)"],
    forYou: "Your main glute builder. Strong glute max = less work for the piriformis. Keep the knees pointing straight forward — don't let them flare out at the top."
  },

  "barbell-glute-bridge": {
    name: "Barbell Glute Bridge",
    photo: "Barbell_Glute_Bridge",
    category: "Alternative",
    muscles: ["Glutes", "Hamstrings"],
    equipment: "Barbell, bar pad",
    inc: 5,
    steps: [
      "Lie on the floor with a padded bar across your hips, knees bent, feet flat.",
      "Brace and push through the heels to lift the hips.",
      "Squeeze at the top, lower slowly."
    ],
    cues: ["Ribs down", "Squeeze, don't arch"],
    mistakes: ["Arching the lower back"],
    forYou: "Less hip bend than the hip thrust — a good option on flare days."
  },

  "back-squat": {
    name: "Back Squat",
    photo: "Barbell_Squat",
    category: "Legs",
    muscles: ["Quads", "Glutes", "Adductors", "Core"],
    equipment: "Barbell, squat rack",
    inc: 2.5,
    hip: true,
    swaps: ["box-squat", "goblet-squat", "leg-press"],
    steps: [
      "Set the bar in the rack at mid-chest height. Step under and rest it on your upper back (not your neck).",
      "Stand up to unrack, take 2–3 steps back. Feet shoulder-width, toes turned out slightly.",
      "Breathe in, brace your stomach, and sit down between your heels — knees track over your toes.",
      "Go only as deep as you can with a neutral back and no hip pain, then drive up through the whole foot."
    ],
    cues: ["Big breath, brace, then go", "Knees follow the toes", "Chest and hips rise together"],
    mistakes: ["Knees caving in", "Heels lifting", "Lower back rounding at the bottom ('butt wink')"],
    forYou: "Only as deep as feels pain-free today. If the bottom position pinches or sends anything down the leg, use a Box Squat to set a consistent depth."
  },

  "box-squat": {
    name: "Box Squat",
    photo: "Box_Squat",
    category: "Alternative",
    muscles: ["Quads", "Glutes"],
    equipment: "Barbell, box or bench",
    inc: 2.5,
    steps: [
      "Set a box behind you at a height you can reach pain-free.",
      "Squat back until you lightly touch the box, pause without relaxing.",
      "Drive back up."
    ],
    cues: ["Touch, don't crash", "Stay braced on the box"],
    mistakes: ["Dropping onto the box", "Rocking back to stand"],
    forYou: "The box controls your depth so you don't drift into the range that irritates your hip."
  },

  "goblet-squat": {
    name: "Goblet Squat",
    photo: "Goblet_Squat",
    category: "Alternative",
    muscles: ["Quads", "Glutes", "Core"],
    equipment: "Dumbbell or kettlebell",
    inc: 2,
    steps: [
      "Hold a dumbbell or kettlebell at your chest, elbows pointing down.",
      "Feet shoulder-width, toes slightly out.",
      "Sit down between your heels, chest tall, then stand back up."
    ],
    cues: ["Elbows inside the knees", "Chest proud"],
    mistakes: ["Letting the weight pull you forward"],
    forYou: "Lighter and easier to control than a back squat — a good flare-day option."
  },

  "sl-rdl": {
    name: "Single-Leg Romanian Deadlift",
    photo: "Kettlebell_One-Legged_Deadlift",
    category: "Hamstrings",
    muscles: ["Hamstrings", "Glutes", "Glute med (balance)"],
    equipment: "Dumbbell or kettlebell",
    inc: 2,
    hip: true,
    swaps: ["db-stiff-leg-deadlift"],
    steps: [
      "Stand on one leg with a soft knee, weight in the opposite hand (or both hands).",
      "Hinge at the hip: your chest goes forward as the free leg goes back, in one straight line.",
      "Lower until you feel a strong hamstring stretch (weight around mid-shin).",
      "Drive the standing hip forward to come back up. Touch the free foot down if you need to."
    ],
    cues: ["Hips square to the floor", "Long line from head to back heel", "Push the floor away to stand"],
    mistakes: ["Rotating the hip open", "Rounding the back", "Bending the standing knee into a squat"],
    forYou: "Left leg: keep the hip square, resist rotating out. Hold onto a rack with the free hand if balance is limiting — it's the hip control that matters, not the balance."
  },

  "db-stiff-leg-deadlift": {
    name: "Dumbbell Romanian Deadlift",
    photo: "Stiff-Legged_Dumbbell_Deadlift",
    category: "Alternative",
    muscles: ["Hamstrings", "Glutes"],
    equipment: "Dumbbells",
    inc: 2,
    steps: [
      "Stand with feet hip-width, dumbbells in front of the thighs.",
      "Soft knees, push the hips back and slide the weights down the legs.",
      "Stop when you feel a strong hamstring stretch, then drive the hips forward to stand."
    ],
    cues: ["Hips back, not down", "Weights close to the legs"],
    mistakes: ["Rounding the back", "Squatting the weight down"],
    forYou: "Two-legged version — removes the balance and rotation demand on the left hip."
  },

  "chest-supported-row": {
    name: "Chest-Supported Row",
    photo: "Dumbbell_Incline_Row",
    category: "Back",
    muscles: ["Upper back", "Lats", "Rear shoulders"],
    equipment: "Incline bench, dumbbells",
    inc: 2,
    swaps: ["seated-cable-row", "one-arm-seated-row"],
    steps: [
      "Set a bench to ~30–45°. Lie face down with your chest on the pad, a dumbbell in each hand.",
      "Let the arms hang straight down.",
      "Squeeze your shoulder blades back and row the dumbbells to the sides of your ribs.",
      "Pause, then lower slowly."
    ],
    cues: ["Elbows to back pockets", "Chest stays on the pad"],
    mistakes: ["Shrugging up to the ears", "Lifting the chest off the pad"],
    forYou: "The bench supports you, so there's no load on your lower back or hips. Counteracts desk posture."
  },

  "cable-pull-through": {
    name: "Cable Pull-Through",
    photo: "Pull_Through",
    category: "Glutes",
    muscles: ["Glutes", "Hamstrings"],
    equipment: "Cable with rope",
    inc: 2.5,
    swaps: ["glute-bridge", "db-stiff-leg-deadlift"],
    steps: [
      "Attach a rope to a low cable. Face away, holding the rope between your legs.",
      "Walk out a couple of steps, feet a little wider than hips.",
      "Hinge: push your hips back, letting the rope travel between your legs.",
      "Drive your hips forward and squeeze your glutes to stand tall."
    ],
    cues: ["Hips back like closing a car door with your butt", "Arms are just hooks"],
    mistakes: ["Squatting instead of hinging", "Pulling with the arms", "Leaning back at the top"],
    forYou: "Teaches a strong hip hinge with very low spinal load."
  },

  "clamshell": {
    name: "Weighted Side-Lying Clamshell",
    illus: "clamshell",
    category: "Glutes",
    muscles: ["Glute med", "Hip rotators"],
    equipment: "Mini band or small plate",
    swaps: ["band-lateral-walk"],
    steps: [
      "Lie on your side, hips and knees bent about 45°, feet together, head resting on your arm.",
      "Put a mini band above the knees or rest a small plate on the top knee.",
      "Keeping your feet together and pelvis still, lift the top knee up.",
      "Pause at the top, then lower slowly."
    ],
    cues: ["Don't let the top hip roll back", "Slow on the way down"],
    mistakes: ["Rolling the pelvis backwards to fake range", "Rushing reps"],
    forYou: "Extra focus on the left hip. Stop if the move recreates your piriformis pain — use a lighter band or a smaller range."
  },

  "plank": {
    name: "Plank",
    photo: "Plank",
    category: "Core",
    muscles: ["Abs", "Core", "Shoulders"],
    equipment: "Mat",
    type: "time",
    swaps: ["dead-bug"],
    steps: [
      "Forearms on the floor, elbows under the shoulders.",
      "Step your feet back so your body is a straight line from head to heels.",
      "Squeeze glutes, brace your stomach, and hold while breathing."
    ],
    cues: ["Tuck the tailbone slightly", "Push the floor away"],
    mistakes: ["Hips sagging", "Hips piking up", "Holding your breath"],
    forYou: "Quality over time. Stop the set when your form slips, not when the timer says."
  },

  /* ---------------- DAY 2 ---------------- */

  "db-bench": {
    name: "Dumbbell Bench Press",
    photo: "Dumbbell_Bench_Press",
    category: "Chest",
    muscles: ["Chest", "Triceps", "Front shoulders"],
    equipment: "Flat or incline bench, dumbbells",
    inc: 2,
    swaps: ["incline-db-press"],
    steps: [
      "Sit on the bench with the dumbbells on your thighs, then lie back and bring them to chest level.",
      "Feet flat, shoulder blades pinched back and down.",
      "Press the dumbbells up until arms are straight over your chest.",
      "Lower slowly until the elbows are a little below the bench."
    ],
    cues: ["Elbows ~45° from your body", "Shoulder blades in your back pockets"],
    mistakes: ["Elbows flared straight out", "Bouncing at the bottom"],
    forYou: "Flat or incline — both are fine."
  },

  "incline-db-press": {
    name: "Incline Dumbbell Press",
    photo: "Incline_Dumbbell_Press",
    category: "Alternative",
    muscles: ["Upper chest", "Shoulders", "Triceps"],
    equipment: "Incline bench, dumbbells",
    inc: 2,
    steps: [
      "Set the bench to ~30°. Lie back with dumbbells at your shoulders.",
      "Press up and slightly back over your upper chest.",
      "Lower under control."
    ],
    cues: ["Low incline, not steep"],
    mistakes: ["Bench too steep (turns into shoulder press)"],
    forYou: "Often more shoulder-friendly than flat."
  },

  "lat-pulldown": {
    name: "Lat Pulldown",
    photo: "Wide-Grip_Lat_Pulldown",
    category: "Back",
    muscles: ["Lats", "Upper back", "Biceps"],
    equipment: "Cable pulldown machine",
    inc: 2.5,
    swaps: ["close-grip-pulldown"],
    steps: [
      "Set the knee pad so your thighs are snug. Grab the bar a little wider than shoulders.",
      "Sit tall, lean back very slightly.",
      "Pull the bar to your upper chest, driving the elbows down to your sides.",
      "Let the bar rise slowly until the arms are straight."
    ],
    cues: ["Elbows to back pockets", "Chest up to meet the bar"],
    mistakes: ["Leaning way back and swinging", "Pulling behind the neck"],
    forYou: "Builds the back muscles that a desk job lets go weak."
  },

  "close-grip-pulldown": {
    name: "Close-Grip Pulldown",
    photo: "Close-Grip_Front_Lat_Pulldown",
    category: "Alternative",
    muscles: ["Lats", "Biceps"],
    equipment: "Cable pulldown machine",
    inc: 2.5,
    steps: ["Use a close or neutral grip handle.", "Pull to the upper chest, elbows down and close.", "Return slowly."],
    cues: ["Elbows tight to the body"],
    mistakes: ["Swinging the torso"],
    forYou: "Often easier on the shoulders."
  },

  "seated-cable-row": {
    name: "Seated Cable Row",
    photo: "Seated_Cable_Rows",
    category: "Back",
    muscles: ["Mid back", "Lats", "Biceps"],
    equipment: "Seated row machine",
    inc: 2.5,
    swaps: ["chest-supported-row", "one-arm-seated-row"],
    steps: [
      "Sit with your feet on the platform, knees slightly bent, holding the handle.",
      "Sit tall with a neutral back — arms straight.",
      "Pull the handle to your lower ribs, squeezing your shoulder blades together.",
      "Return slowly until the arms are straight, without rounding forward."
    ],
    cues: ["Sit tall, chest up", "Squeeze the shoulder blades"],
    mistakes: ["Rocking back and forth", "Rounding the back to reach"],
    forYou: "If sitting with legs out pulls on the back of your leg (nerve tension), bend your knees more."
  },

  "one-arm-seated-row": {
    name: "One-Arm Seated Cable Row",
    photo: "Seated_One-arm_Cable_Pulley_Rows",
    category: "Alternative",
    muscles: ["Lats", "Mid back"],
    equipment: "Cable row machine",
    inc: 2.5,
    steps: ["Sit tall with one handle.", "Row to the side of your ribs.", "Return slowly, resisting the rotation."],
    cues: ["Don't twist"],
    mistakes: ["Rotating the torso to pull"],
    forYou: "Trains the anti-rotation you need in football."
  },

  "db-shoulder-press": {
    name: "Standing Dumbbell Shoulder Press",
    photo: "Dumbbell_Shoulder_Press",
    caption: "Photo shows the seated version — you stand.",
    category: "Shoulders",
    muscles: ["Shoulders", "Triceps", "Core"],
    equipment: "Dumbbells",
    inc: 1,
    swaps: ["machine-shoulder-press"],
    steps: [
      "Stand tall, feet hip-width, dumbbells at shoulder height, palms forward or facing in.",
      "Squeeze your glutes and brace your stomach.",
      "Press straight up until the arms are straight overhead.",
      "Lower slowly to shoulder height."
    ],
    cues: ["Glutes tight, ribs down", "Biceps finish by the ears"],
    mistakes: ["Leaning back / arching", "Pushing the weights forward"],
    forYou: "Standing makes your core and glutes work too. If your back arches, go lighter."
  },

  "machine-shoulder-press": {
    name: "Machine Shoulder Press",
    photo: "Leverage_Shoulder_Press",
    category: "Alternative",
    muscles: ["Shoulders", "Triceps"],
    equipment: "Shoulder press machine",
    inc: 2.5,
    steps: ["Adjust the seat so handles are at shoulder height.", "Press up until arms are straight.", "Lower slowly."],
    cues: ["Back against the pad"],
    mistakes: ["Seat too low"],
    forYou: "Seated and supported — easier on a tired day."
  },

  "suitcase-carry": {
    name: "Suitcase Carry",
    photo: "Farmers_Walk",
    caption: "Photo shows a farmer's walk (two weights) — you carry ONE weight on one side.",
    category: "Core",
    muscles: ["Obliques", "Glute med", "Grip"],
    equipment: "One heavy dumbbell or kettlebell",
    type: "distance",
    inc: 2,
    steps: [
      "Pick up one heavy dumbbell in one hand, like a suitcase.",
      "Stand perfectly tall — shoulders level, don't lean away from the weight.",
      "Walk slowly for 20–30 m, then switch hands."
    ],
    cues: ["Be a pillar", "Short, controlled steps", "Shoulders level"],
    mistakes: ["Leaning to one side", "Shrugging the weight up"],
    forYou: "Trains the side-hip muscles and core together — the stability you need when one leg is planted in football."
  },

  "pallof-press": {
    name: "Cable Pallof Press",
    photo: "Pallof_Press",
    category: "Core",
    muscles: ["Obliques", "Deep core"],
    equipment: "Cable or band",
    inc: 1,
    swaps: ["dead-bug"],
    steps: [
      "Set a cable handle at chest height. Stand side-on to the machine, holding the handle at your chest with both hands.",
      "Step away until there's tension. Feet hip-width, soft knees.",
      "Press the handle straight out in front of your chest — don't let it pull you round.",
      "Hold 1–2 seconds, bring it back. Do all reps, then face the other way."
    ],
    cues: ["Resist the twist", "Squeeze the glutes"],
    mistakes: ["Rotating toward the machine", "Too much weight"],
    forYou: "Anti-rotation core strength — protects your back and hips when you change direction on the pitch."
  },

  "dead-bug": {
    name: "Dead Bug",
    photo: "Dead_Bug",
    category: "Core",
    muscles: ["Deep abs", "Core"],
    equipment: "Mat",
    swaps: ["bird-dog"],
    steps: [
      "Lie on your back, arms pointing at the ceiling, hips and knees bent at 90°.",
      "Press your lower back gently into the floor.",
      "Slowly lower one arm overhead and the opposite leg toward the floor.",
      "Return and switch sides. Breathe out as you extend."
    ],
    cues: ["Lower back stays down", "Slow and controlled"],
    mistakes: ["Back arching off the floor", "Moving too fast"],
    forYou: "Core control without any load on the hips or spine."
  },

  /* ---------------- DAY 3 ---------------- */

  "bulgarian-split-squat": {
    name: "Bulgarian Split Squat",
    photo: "Split_Squat_with_Dumbbells",
    category: "Legs",
    muscles: ["Quads", "Glutes", "Adductors"],
    equipment: "Bench, dumbbells",
    inc: 2,
    hip: true,
    swaps: ["split-squat", "db-rear-lunge", "leg-press"],
    steps: [
      "Stand ~2 big steps in front of a bench. Put the top of your back foot on the bench.",
      "Hold dumbbells at your sides. Front foot flat, most weight on the front leg.",
      "Lower straight down until the front thigh is about parallel, back knee towards the floor.",
      "Push through the front heel to stand back up."
    ],
    cues: ["Straight down, like an elevator", "Front knee tracks over the middle toes"],
    mistakes: ["Front knee caving in", "Front foot too close (heel lifts)", "Bouncing off the bottom"],
    forYou: "Left leg: watch the knee doesn't drift outward. Use a mirror or film a set. A slight forward lean is fine and is more glute-focused."
  },

  "split-squat": {
    name: "Split Squat (back foot on floor)",
    photo: "Split_Squats",
    category: "Alternative",
    muscles: ["Quads", "Glutes"],
    equipment: "Bodyweight or dumbbells",
    inc: 2,
    steps: ["Take a long stride stance.", "Lower the back knee towards the floor.", "Stand back up through the front heel."],
    cues: ["Torso tall", "Knee over toes"],
    mistakes: ["Stance too short"],
    forYou: "Less range and balance demand than the Bulgarian — good for flare days."
  },

  "db-rear-lunge": {
    name: "Dumbbell Reverse Lunge",
    photo: "Dumbbell_Rear_Lunge",
    category: "Alternative",
    muscles: ["Quads", "Glutes"],
    equipment: "Dumbbells",
    inc: 2,
    steps: ["Stand tall with dumbbells.", "Step one foot back and lower the back knee.", "Push through the front foot to return."],
    cues: ["Front shin stays fairly vertical"],
    mistakes: ["Short step"],
    forYou: "Stepping back is usually kinder to hips and knees than stepping forward."
  },

  "leg-press": {
    name: "Leg Press",
    photo: "Leg_Press",
    category: "Legs",
    muscles: ["Quads", "Glutes"],
    equipment: "Leg press machine",
    inc: 5,
    hip: true,
    swaps: ["goblet-squat", "box-squat"],
    steps: [
      "Sit with your back and hips flat against the pad. Feet hip-width in the middle of the platform.",
      "Release the safety handles.",
      "Lower the platform under control until your knees reach about 90°.",
      "Press back up without locking the knees."
    ],
    cues: ["Lower back glued to the pad", "Push through the whole foot"],
    mistakes: ["Going so deep that the hips curl up off the pad", "Locking out the knees hard"],
    forYou: "Controlled depth, no pain at the bottom. If deep flexion pinches, stop a few cm higher and/or place feet a little higher on the platform."
  },

  "sl-glute-bridge": {
    name: "Single-Leg Glute Bridge",
    photo: "Single_Leg_Glute_Bridge",
    category: "Glutes",
    muscles: ["Glutes", "Hamstrings"],
    equipment: "Mat",
    swaps: ["glute-bridge"],
    steps: [
      "Lie on your back, one foot flat, the other leg straight up or knee hugged to chest.",
      "Push through the heel of the planted foot to lift your hips.",
      "Keep the pelvis level — don't let the free side drop.",
      "Lower slowly. Do all reps, then switch."
    ],
    cues: ["Hips level like a tray", "Squeeze at the top"],
    mistakes: ["Pelvis twisting", "Pushing through the toes"],
    forYou: "Compare sides honestly — note in the app if the left feels weaker."
  },

  "cable-hip-ir": {
    name: "Standing Cable Hip Internal Rotation",
    illus: "hipir",
    category: "Hip",
    muscles: ["Hip internal rotators", "Glute med/min (front fibres)"],
    equipment: "Low cable with ankle cuff (or band)",
    inc: 1,
    hip: true,
    steps: [
      "Attach an ankle cuff to a low cable. Stand side-on with the working leg FURTHEST from the machine, so the cable pulls that foot inward across your body.",
      "Hold the machine for balance and lift the working knee to hip height (thigh level, shin hanging down).",
      "Keep the knee still and swing your foot OUTWARD, away from your other leg — that's internal rotation of the hip.",
      "Return slowly. Can't balance? Do it sitting on a bench with the same shin movement."
    ],
    cues: ["The knee is the pivot — it doesn't move", "Small, slow, controlled"],
    mistakes: ["Moving the whole leg instead of rotating", "Going too heavy", "Leaning the torso"],
    forYou: "This one is directly for you — especially the left. Internal rotators are often weak with piriformis issues. Very light weight; it should feel like 'work', never pain."
  },

  "cable-hip-abduction": {
    name: "Standing Cable Hip Abduction",
    illus: "hipabd",
    category: "Hip",
    muscles: ["Glute med", "Glute min", "TFL"],
    equipment: "Low cable with ankle cuff",
    inc: 1,
    swaps: ["band-lateral-walk", "clamshell"],
    steps: [
      "Attach the ankle cuff to the leg FURTHEST from the machine.",
      "Stand tall, hold the machine for balance.",
      "Keeping your toes pointing forward, lift the leg out to the side.",
      "Lower slowly, letting it cross slightly in front of the other leg."
    ],
    cues: ["Toes forward, not up", "Stay tall — don't lean away"],
    mistakes: ["Leaning the torso to lift higher", "Turning the toes up (hip flexors take over)"],
    forYou: "Strengthens the glute med, a key hip stabiliser. Keep it strict — height doesn't matter."
  },

  "half-kneeling-row": {
    name: "Half-Kneeling Single-Arm Cable Row",
    illus: "hkrow",
    category: "Back",
    muscles: ["Lats", "Mid back", "Core", "Glutes"],
    equipment: "Cable with single handle, pad for the knee",
    inc: 2.5,
    swaps: ["one-arm-seated-row"],
    steps: [
      "Set the cable around chest height. Kneel on one knee (pad underneath), other foot forward.",
      "Hold the handle with the arm on the same side as the down knee.",
      "Squeeze the glute of the down leg and stay tall.",
      "Row the handle to your ribs, then return slowly — no twisting."
    ],
    cues: ["Squeeze the back glute", "Hips square to the machine"],
    mistakes: ["Twisting the torso", "Sitting back on the heel"],
    forYou: "The half-kneeling position gives a gentle hip-flexor stretch on the down leg while you train your back. A double win for desk days."
  },

  "side-plank-abduction": {
    name: "Side Plank with Hip Abduction",
    illus: "sideplank",
    category: "Core",
    muscles: ["Obliques", "Glute med"],
    equipment: "Mat",
    swaps: ["side-plank"],
    steps: [
      "Lie on your side, forearm under the shoulder, legs straight and stacked.",
      "Lift your hips so your body is in a straight line.",
      "Holding that position, lift the top leg up a little, then lower it.",
      "Do all reps, then switch sides. Too hard? Bend the bottom knee."
    ],
    cues: ["Hips high and forward", "Toes of the top leg point forward"],
    mistakes: ["Hips sagging", "Rolling backwards"],
    forYou: "Both sides of the hip working at once — the bottom leg's glute med holds you up, the top one lifts."
  },

  "side-plank": {
    name: "Side Plank",
    photo: "Side_Bridge",
    category: "Alternative",
    muscles: ["Obliques", "Glute med"],
    equipment: "Mat",
    type: "time",
    steps: ["Forearm under shoulder, legs stacked.", "Lift your hips into a straight line.", "Hold, breathing."],
    cues: ["Hips forward"],
    mistakes: ["Hips sagging"],
    forYou: "Do it from the knees if the full version is too much."
  }
};
