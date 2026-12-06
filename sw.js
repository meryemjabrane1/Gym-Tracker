/* Service worker: makes the app work offline at the gym.
   Bump VERSION whenever you change files so phones pick up the update. */
const VERSION = "gt-v1";
const PRECACHE = [
  "./",
  "index.html",
  "style.css",
  "data.js",
  "library.js",
  "illustrations.js",
  "app.js",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/apple-touch-icon.png",
  "icons/favicon-64.png",
  "img/exercises/Barbell_Glute_Bridge/0.jpg",
  "img/exercises/Barbell_Glute_Bridge/1.jpg",
  "img/exercises/Barbell_Hip_Thrust/0.jpg",
  "img/exercises/Barbell_Hip_Thrust/1.jpg",
  "img/exercises/Barbell_Squat/0.jpg",
  "img/exercises/Barbell_Squat/1.jpg",
  "img/exercises/Bicycling_Stationary/0.jpg",
  "img/exercises/Bicycling_Stationary/1.jpg",
  "img/exercises/Box_Squat/0.jpg",
  "img/exercises/Box_Squat/1.jpg",
  "img/exercises/Butt_Lift_Bridge/0.jpg",
  "img/exercises/Butt_Lift_Bridge/1.jpg",
  "img/exercises/Cat_Stretch/0.jpg",
  "img/exercises/Cat_Stretch/1.jpg",
  "img/exercises/Childs_Pose/0.jpg",
  "img/exercises/Childs_Pose/1.jpg",
  "img/exercises/Close-Grip_Front_Lat_Pulldown/0.jpg",
  "img/exercises/Close-Grip_Front_Lat_Pulldown/1.jpg",
  "img/exercises/Dead_Bug/0.jpg",
  "img/exercises/Dead_Bug/1.jpg",
  "img/exercises/Dumbbell_Bench_Press/0.jpg",
  "img/exercises/Dumbbell_Bench_Press/1.jpg",
  "img/exercises/Dumbbell_Incline_Row/0.jpg",
  "img/exercises/Dumbbell_Incline_Row/1.jpg",
  "img/exercises/Dumbbell_Rear_Lunge/0.jpg",
  "img/exercises/Dumbbell_Rear_Lunge/1.jpg",
  "img/exercises/Dumbbell_Shoulder_Press/0.jpg",
  "img/exercises/Dumbbell_Shoulder_Press/1.jpg",
  "img/exercises/Farmers_Walk/0.jpg",
  "img/exercises/Farmers_Walk/1.jpg",
  "img/exercises/Goblet_Squat/0.jpg",
  "img/exercises/Goblet_Squat/1.jpg",
  "img/exercises/Hamstring_Stretch/0.jpg",
  "img/exercises/Hamstring_Stretch/1.jpg",
  "img/exercises/Incline_Dumbbell_Press/0.jpg",
  "img/exercises/Incline_Dumbbell_Press/1.jpg",
  "img/exercises/Kettlebell_One-Legged_Deadlift/0.jpg",
  "img/exercises/Kettlebell_One-Legged_Deadlift/1.jpg",
  "img/exercises/Kneeling_Hip_Flexor/0.jpg",
  "img/exercises/Kneeling_Hip_Flexor/1.jpg",
  "img/exercises/Leg_Press/0.jpg",
  "img/exercises/Leg_Press/1.jpg",
  "img/exercises/Leverage_Shoulder_Press/0.jpg",
  "img/exercises/Leverage_Shoulder_Press/1.jpg",
  "img/exercises/Monster_Walk/0.jpg",
  "img/exercises/Monster_Walk/1.jpg",
  "img/exercises/One_Knee_To_Chest/0.jpg",
  "img/exercises/One_Knee_To_Chest/1.jpg",
  "img/exercises/Pallof_Press/0.jpg",
  "img/exercises/Pallof_Press/1.jpg",
  "img/exercises/Plank/0.jpg",
  "img/exercises/Plank/1.jpg",
  "img/exercises/Pull_Through/0.jpg",
  "img/exercises/Pull_Through/1.jpg",
  "img/exercises/Seated_Cable_Rows/0.jpg",
  "img/exercises/Seated_Cable_Rows/1.jpg",
  "img/exercises/Seated_One-arm_Cable_Pulley_Rows/0.jpg",
  "img/exercises/Seated_One-arm_Cable_Pulley_Rows/1.jpg",
  "img/exercises/Side_Bridge/0.jpg",
  "img/exercises/Side_Bridge/1.jpg",
  "img/exercises/Single_Leg_Glute_Bridge/0.jpg",
  "img/exercises/Single_Leg_Glute_Bridge/1.jpg",
  "img/exercises/Split_Squat_with_Dumbbells/0.jpg",
  "img/exercises/Split_Squat_with_Dumbbells/1.jpg",
  "img/exercises/Split_Squats/0.jpg",
  "img/exercises/Split_Squats/1.jpg",
  "img/exercises/Stiff-Legged_Dumbbell_Deadlift/0.jpg",
  "img/exercises/Stiff-Legged_Dumbbell_Deadlift/1.jpg",
  "img/exercises/Wide-Grip_Lat_Pulldown/0.jpg",
  "img/exercises/Wide-Grip_Lat_Pulldown/1.jpg",
  "img/exercises/Worlds_Greatest_Stretch/0.jpg",
  "img/exercises/Worlds_Greatest_Stretch/1.jpg"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Pictures + fonts: from the cache first (fast, works offline).
   App files: try the network first (so changes show up straight away),
   but fall back to the cached copy after 3 s or when offline. */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const isFont = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== location.origin && !isFont) return;
  const isAsset = isFont || url.pathname.includes("/img/") || url.pathname.includes("/icons/");

  e.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const fromNetwork = fetch(req).then((res) => {
        if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
        return res;
      });

      if (isAsset) {
        if (cached) return cached;
        return fromNetwork.catch(() => new Response("", { status: 504 }));
      }

      const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 3000));
      const res = await Promise.race([fromNetwork.catch(() => null), cached ? timeout : new Promise(() => {})])
        .catch(() => null);
      if (res) return res;
      if (cached) return cached;
      if (req.mode === "navigate") return (await cache.match("index.html")) || new Response("Offline", { status: 503 });
      return new Response("", { status: 504 });
    })
  );
});
