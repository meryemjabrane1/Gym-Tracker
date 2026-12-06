# Gym Tracker

A phone-first training app for a 3-day full-body program, built around football, piriformis syndrome and PCOS-aware training.

**What it does**

- **Guided sessions** — check-in → warm-up → each exercise → cool-down → finish, one step at a time.
- **Pictures for every movement** — start/finish photos (or drawings) that animate between positions, plus step-by-step instructions, cues, common mistakes and a "for you" note.
- **Smart targets** — remembers what you lifted last time and tells you when to add weight (double progression).
- **Rest timer** — starts when you tick a set, beeps when it's time to go.
- **Adapts to how you feel** — hip pain, nerve symptoms, energy, sleep and upcoming football matches change the advice, swap hip-sensitive exercises and suggest lighter loads.
- **Progress** — 12-week calendar, hip-pain trend, per-exercise charts and full history.
- **Works offline** and installs to your home screen. All data stays on your phone (back it up from Settings).

## Use it on your phone

Once GitHub Pages is on, the app lives at:

```
https://meryemjabrane1.github.io/Gym-Tracker/
```

- **iPhone:** open it in Safari → Share → **Add to Home Screen**.
- **Android:** open it in Chrome → ⋮ → **Install app**.

## Turning on GitHub Pages (one time)

1. Repo → **Settings → Pages** → *Build and deployment* → Source: **GitHub Actions**.
2. Push to `main`. The workflow in `.github/workflows/pages.yml` deploys automatically (takes about a minute).

> GitHub Pages on a **private** repo needs a paid GitHub plan. On a free plan, make the repo public — your workout logs are never uploaded (they stay on your phone), but `data.js` (your program notes) would be visible.

## Changing the program

Edit **`data.js`** — sets, reps, rest, notes, or add exercises. Each exercise's `lib: "…"` links to its how-to page in `library.js`.
Push the change and the app updates on your phone the next time you open it.

## Run it locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Credits

Exercise photos from the [Free Exercise DB](https://github.com/yuhonas/free-exercise-db) (public domain / Unlicense). Drawings made for this app.

*Training guidance in this app is general and supports — it doesn't replace — advice from your physio or doctor.*
