/* ============================================================
   GYM TRACKER — app logic
   Everything is stored on your phone (localStorage).
   Use Settings → Back up to save a copy.
   ============================================================ */
"use strict";

(() => {
  /* ---------------------------------------------------------
     Utilities
     --------------------------------------------------------- */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const isoDate = (d = new Date()) => {
    const x = new Date(d);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const LOCALE = "en-GB";
  const fmtDate = (ts, opts = { day: "numeric", month: "short" }) => new Date(ts).toLocaleDateString(LOCALE, opts);
  const fmtDur = (ms) => {
    const m = Math.max(0, Math.round(ms / 60000));
    return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m} min`;
  };
  const fmtClock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
  const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const DOW_ORDER = [1, 2, 3, 4, 5, 6, 0];
  const weekStart = (d = new Date()) => {
    const x = new Date(d); x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  };

  /* ---------------------------------------------------------
     Storage
     --------------------------------------------------------- */
  const LS = {
    get(k, d) {
      try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; }
    },
    set(k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); }
      catch { toast("Couldn't save — your browser blocked storage."); }
    }
  };

  const DEFAULTS = {
    name: "",
    units: "kg",
    weeklyGoal: 3,
    matchDays: [],
    oneOffMatches: [],
    autoRest: true,
    sound: true,
    vibrate: true,
    wakeLock: true,
    installDismissed: false
  };

  const state = {
    settings: { ...DEFAULTS, ...LS.get("gt.settings", {}) },
    sessions: LS.get("gt.sessions", []),
    active: LS.get("gt.active", null)
  };
  const saveSettings = () => LS.set("gt.settings", state.settings);
  const saveSessions = () => LS.set("gt.sessions", state.sessions);
  const saveActive = () => (state.active ? LS.set("gt.active", state.active) : localStorage.removeItem("gt.active"));

  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  /* ---------------------------------------------------------
     Program + library helpers
     --------------------------------------------------------- */
  const P = PROGRAM;
  const dayById = (id) => P.days.find((d) => d.id === id);
  const dayIndex = (id) => Math.max(0, P.days.findIndex((d) => d.id === id));
  const dayColor = (id) => `var(--d${(dayIndex(id) % 3) + 1})`;
  const keyOf = (ex) => ex.lib || slug(ex.name);
  const info = (key, fallbackName) => {
    const L = LIBRARY[key];
    return L ? { key, ...L } : { key, name: fallbackName || key, steps: [], cues: [], mistakes: [], muscles: [] };
  };
  const isLowerDay = (day) => day.lowerBody ?? day.exercises.some((e) => (LIBRARY[keyOf(e)] || {}).hip);

  function parseTarget(reps, key) {
    const s = String(reps || "");
    const nums = (s.match(/\d+/g) || []).map(Number);
    let type = (LIBRARY[key] || {}).type || "reps";
    if (/\d\s*s\b|sec/i.test(s)) type = "time";
    else if (/\d\s*m\b/i.test(s)) type = "distance";
    return { min: nums[0] ?? null, max: nums[1] ?? nums[0] ?? null, type, perSide: /side/i.test(s) };
  }
  const restSeconds = (rest) => {
    const s = String(rest || "");
    const n = parseFloat(s) || 60;
    return /min/i.test(s) ? Math.round(n * 60) : Math.round(n);
  };
  const typeUnit = (type) => (type === "time" ? "sec" : type === "distance" ? "m" : "reps");

  /* units: everything is stored in kg */
  const LB = 0.45359237;
  const U = () => state.settings.units;
  const toDisp = (kg) => {
    if (kg == null || kg === "") return "";
    const v = U() === "lb" ? kg / LB : kg;
    return String(Math.round(v * 4) / 4);
  };
  const fromDisp = (v) => {
    const n = parseFloat(String(v).replace(",", "."));
    if (!isFinite(n)) return null;
    return U() === "lb" ? n * LB : n;
  };
  const roundPlate = (kg) => (U() === "lb" ? Math.round(kg / LB) * LB : Math.round(kg * 2) / 2);
  const incFor = (key) => {
    const inc = (LIBRARY[key] || {}).inc ?? 2.5;
    return U() === "lb" ? Math.max(2.5, Math.round(inc / LB / 2.5) * 2.5) * LB : inc;
  };

  /* ---------------------------------------------------------
     History, suggestions, records
     --------------------------------------------------------- */
  const sortedSessions = () => [...state.sessions].sort((a, b) => a.startedAt - b.startedAt);

  function lastPerformance(key) {
    const list = sortedSessions();
    for (let i = list.length - 1; i >= 0; i--) {
      const e = list[i].ex.find((x) => x.key === key && x.sets.some((s) => s.done));
      if (e) return { date: list[i].startedAt, sets: e.sets.filter((s) => s.done) };
    }
    return null;
  }

  function bestSet(key) {
    let best = null;
    state.sessions.forEach((s) => s.ex.forEach((e) => {
      if (e.key !== key) return;
      e.sets.forEach((st) => {
        if (!st.done) return;
        const score = (st.w || 0) * 1000 + (st.r || 0);
        if (!best || score > best.score) best = { score, w: st.w || 0, r: st.r || 0, date: s.startedAt };
      });
    }));
    return best;
  }

  function suggestion(key, target, flare, plannedSets = 1) {
    const last = lastPerformance(key);
    const L = LIBRARY[key] || {};
    const unit = typeUnit(target.type);
    if (!last) {
      return {
        kind: "new", w: null, r: target.min,
        text: target.type === "reps"
          ? "First time: pick a weight you could do 2–3 more reps with (RPE 7). Note it so next time is easy."
          : "First time: find a comfortable starting point and log it."
      };
    }
    const topW = Math.max(...last.sets.map((s) => s.w || 0));
    const atTop = last.sets.filter((s) => (s.w || 0) === topW);
    const reps = last.sets.map((s) => s.r || 0);
    const hitAll = target.max != null && atTop.length >= plannedSets && atTop.every((s) => (s.r || 0) >= target.max);
    const missed = target.min != null && reps.some((r) => r < target.min);

    if (flare && L.hip) {
      return {
        kind: "flare", w: topW ? roundPlate(topW * 0.8) : null, r: target.min,
        text: `Flare day: about 20% lighter${topW ? ` (${toDisp(roundPlate(topW * 0.8))} ${U()})` : ""}, smaller range, no pain. Or use a swap.`
      };
    }
    if (target.type !== "reps") {
      return hitAll
        ? { kind: "up", w: topW || null, r: target.max, text: `You hit ${target.max} ${unit} last time — go a little longer, or add a bit of load.` }
        : { kind: "same", w: topW || null, r: target.max, text: `Aim for ${target.min}–${target.max} ${unit} with great form.` };
    }
    if (hitAll) {
      if (!topW) return { kind: "up", w: null, r: target.max, text: `Top of the range on every set — add a little weight, or slow the reps down.` };
      const next = roundPlate(topW + incFor(key));
      return { kind: "up", w: next, r: target.min, text: `Top of the range on every set last time → try ${toDisp(next)} ${U()} today.` };
    }
    if (missed) return { kind: "hold", w: topW || null, r: target.min, text: `Same weight — aim to get every set to at least ${target.min} reps.` };
    return { kind: "same", w: topW || null, r: Math.min(target.max ?? 99, Math.max(...reps) || target.min), text: `Same weight — try to add a rep to one or two sets.` };
  }

  /* ---------------------------------------------------------
     Football / schedule awareness
     --------------------------------------------------------- */
  function matchContext(ref = new Date()) {
    const s = state.settings;
    const isMatch = (d) => s.matchDays.includes(d.getDay()) || s.oneOffMatches.includes(isoDate(d));
    if (isMatch(ref)) return { when: "today" };
    if (isMatch(addDays(ref, 1))) return { when: "tomorrow" };
    if (isMatch(addDays(ref, -1))) return { when: "yesterday" };
    return null;
  }

  function nextMatchLabel() {
    for (let i = 0; i < 14; i++) {
      const d = addDays(new Date(), i);
      if (state.settings.matchDays.includes(d.getDay()) || state.settings.oneOffMatches.includes(isoDate(d))) {
        return i === 0 ? "today" : i === 1 ? "tomorrow" : fmtDate(d, { weekday: "long", day: "numeric", month: "short" });
      }
    }
    return null;
  }

  function nextDay() {
    const list = sortedSessions();
    const last = list[list.length - 1];
    const idx = last ? (dayIndex(last.dayId) + 1) % P.days.length : 0;
    let day = P.days[idx];
    let reason = null;
    const m = matchContext();
    if (m && isLowerDay(day)) {
      const upper = P.days.find((d) => !isLowerDay(d));
      if (upper && (!last || upper.id !== last.dayId)) {
        reason = `Match ${m.when} — swapped to ${upper.label} (${upper.focus}) so your legs are fresh. Do ${day.label} after.`;
        day = upper;
      } else {
        reason = `Match ${m.when} — if you train legs today, drop the load about 20% and stop well short of failure.`;
      }
    }
    return { day, reason };
  }

  function weekCount(ref = new Date()) {
    const ws = weekStart(ref).getTime();
    const we = ws + 7 * 864e5;
    return state.sessions.filter((s) => s.startedAt >= ws && s.startedAt < we).length;
  }
  function weekStreak() {
    const goal = state.settings.weeklyGoal;
    let streak = 0;
    let ref = new Date();
    if (weekCount(ref) >= goal) streak++;
    ref = addDays(weekStart(ref), -1);
    while (weekCount(ref) >= goal) { streak++; ref = addDays(weekStart(ref), -1); }
    return streak;
  }

  /* ---------------------------------------------------------
     Icons
     --------------------------------------------------------- */
  const I = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    train: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    library: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    progress: '<path d="M4 19V5M4 19h16M8 15l4-4 3 3 5-6"/>',
    guide: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    swap: '<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    play: '<path d="M7 4.5v15l12-7.5z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l4 2.9-1.5 4.7h-5L8 10.4zM12 3v4.5M16 10.4l4.3-1.4M14.5 15.1l2.6 3.7M9.5 15.1l-2.6 3.7M8 10.4 3.7 9"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7"/>',
    flame: '<path d="M12 3s5 4.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 1.5-4s.5 2 2 2c0-3 1.5-5.5 1.5-8z"/>'
  };
  const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ""}</svg>`;

  /* ---------------------------------------------------------
     Media (photo pair or drawn illustration)
     --------------------------------------------------------- */
  function media(key, size = "lg") {
    const L = LIBRARY[key];
    if (!L) return `<div class="media media-${size} media-empty"><span>No picture yet</span></div>`;
    const labels = L.labels || (L.illus && ILLUS[L.illus] && ILLUS[L.illus].labels) || ["Start", "Finish"];
    let inner;
    if (L.photo) {
      const base = `img/exercises/${L.photo}/`;
      inner = size === "thumb"
        ? `<img class="m-a" src="${base}0.jpg" alt="" loading="lazy" decoding="async">`
        : `<img class="m-a" src="${base}0.jpg" alt="${esc(L.name)} — ${esc(labels[0])}" decoding="async">
           <img class="m-b" src="${base}1.jpg" alt="${esc(L.name)} — ${esc(labels[1])}" decoding="async">`;
    } else {
      inner = illusSVG(L.illus, L.name);
    }
    if (size === "thumb") return `<div class="media media-thumb ${L.photo ? "is-photo" : "is-illus"}">${inner}</div>`;
    return `<figure class="media media-${size} ${L.photo ? "is-photo" : "is-illus"}">
      <div class="media-stage" data-act="media-cycle">${inner}</div>
      <div class="media-bar">
        <button class="mlab l-a" data-act="media-frame" data-f="a">${esc(labels[0])}</button>
        <span class="mlab-line" aria-hidden="true"></span>
        <button class="mlab l-b" data-act="media-frame" data-f="b">${esc(labels[1])}</button>
      </div>
      ${L.caption && size === "lg" ? `<figcaption>${esc(L.caption)}</figcaption>` : ""}
    </figure>`;
  }

  function howTo(key, opts = {}) {
    const L = info(key);
    const list = (arr) => `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    return `
      ${L.forYou ? `<div class="foryou"><span class="eyebrow">For you</span><p>${esc(L.forYou)}</p></div>` : ""}
      ${L.steps && L.steps.length ? `<h4>How to do it</h4><ol class="steps">${L.steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}
      ${L.cues && L.cues.length ? `<h4>Cues to think about</h4>${list(L.cues)}` : ""}
      ${L.mistakes && L.mistakes.length ? `<h4>Common mistakes</h4><div class="mistakes">${list(L.mistakes)}</div>` : ""}
      ${!opts.noMeta && L.muscles && L.muscles.length ? `<div class="chips">${L.muscles.map((m) => `<span class="chip">${esc(m)}</span>`).join("")}</div>` : ""}
      ${!opts.noMeta && L.equipment ? `<p class="muted small">Equipment: ${esc(L.equipment)}</p>` : ""}
    `;
  }

  /* ---------------------------------------------------------
     Toast, sheet, confirm
     --------------------------------------------------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
  }
  function openSheet(html) {
    const sh = $("#sheet");
    $("#sheet-body").innerHTML = html;
    sh.hidden = false;
    requestAnimationFrame(() => sh.classList.add("open"));
    document.body.classList.add("no-scroll");
  }
  function closeSheet() {
    const sh = $("#sheet");
    sh.classList.remove("open");
    document.body.classList.remove("no-scroll");
    setTimeout(() => { sh.hidden = true; $("#sheet-body").innerHTML = ""; }, 220);
  }

  /* ---------------------------------------------------------
     Session engine
     --------------------------------------------------------- */
  function newSession(dayId) {
    const day = dayById(dayId);
    const m = matchContext();
    state.active = {
      id: uid(),
      dayId,
      startedAt: Date.now(),
      step: 0,
      checkin: { pain: null, energy: null, sleep: null, nerve: false, match: !!m },
      warm: P.warmup.exercises.map(() => false),
      cool: P.cooldown.exercises.map(() => false),
      ex: day.exercises.map((e) => ({
        orig: keyOf(e),
        key: keyOf(e),
        name: e.name,
        sets: Array.from({ length: e.sets || 3 }, () => ({ w: null, r: null, done: false }))
      })),
      rest: null,
      postPain: null,
      notes: ""
    };
    saveActive();
    keepAwake(true);
  }

  const steps = () => {
    const a = state.active;
    return [
      { t: "checkin", label: "Check-in" },
      { t: "warm", label: "Warm-up" },
      ...a.ex.map((e, i) => ({ t: "ex", i, label: String(i + 1) })),
      { t: "cool", label: "Cool-down" },
      { t: "finish", label: "Finish" }
    ];
  };
  const isFlare = () => state.active && state.active.checkin.pain != null && (state.active.checkin.pain >= 4 || state.active.checkin.nerve);

  function stepDone(st) {
    const a = state.active;
    if (st.t === "checkin") return a.checkin.pain != null;
    if (st.t === "warm") return a.warm.every(Boolean);
    if (st.t === "cool") return a.cool.every(Boolean);
    if (st.t === "ex") return a.ex[st.i].sets.length > 0 && a.ex[st.i].sets.every((s) => s.done);
    return false;
  }

  function finishSession() {
    const a = state.active;
    const rec = {
      id: a.id,
      dayId: a.dayId,
      startedAt: a.startedAt,
      endedAt: Date.now(),
      checkin: a.checkin,
      postPain: a.postPain,
      notes: a.notes,
      warmupDone: a.warm.filter(Boolean).length,
      cooldownDone: a.cool.filter(Boolean).length,
      ex: a.ex.map((e) => ({ key: e.key, orig: e.orig, name: info(e.key, e.name).name, sets: e.sets.filter((s) => s.done) }))
        .filter((e) => e.sets.length)
    };
    state.sessions.push(rec);
    saveSessions();
    state.active = null;
    saveActive();
    stopRest(true);
    keepAwake(false);
    return rec;
  }

  /* ---------------------------------------------------------
     Rest timer + elapsed clock
     --------------------------------------------------------- */
  let actx = null;
  function unlockAudio() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
    } catch { /* no audio */ }
  }
  function beep() {
    if (!state.settings.sound || !actx) return;
    try {
      [0, 0.22, 0.44].forEach((t, i) => {
        const o = actx.createOscillator();
        const g = actx.createGain();
        o.frequency.value = i === 2 ? 1046 : 784;
        o.connect(g); g.connect(actx.destination);
        const st = actx.currentTime + t;
        g.gain.setValueAtTime(0.0001, st);
        g.gain.exponentialRampToValueAtTime(0.35, st + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, st + 0.18);
        o.start(st); o.stop(st + 0.2);
      });
    } catch { /* ignore */ }
  }
  function startRest(sec, label) {
    if (!state.active) return;
    state.active.rest = { endsAt: Date.now() + sec * 1000, total: sec, label };
    saveActive();
    renderRest();
  }
  function stopRest(silent) {
    if (state.active) { state.active.rest = null; saveActive(); }
    const el = $("#rest");
    el.classList.remove("show", "done");
    if (!silent) renderRest();
  }
  function renderRest() {
    const el = $("#rest");
    const r = state.active && state.active.rest;
    if (!r) { el.classList.remove("show"); return; }
    const left = Math.max(0, Math.ceil((r.endsAt - Date.now()) / 1000));
    el.classList.add("show");
    $("#rest-time").textContent = left > 0 ? fmtClock(left) : "Go!";
    $("#rest-label").textContent = left > 0 ? `Rest · ${r.label || ""}` : "Rest over — next set";
    $("#rest-fill").style.transform = `scaleX(${r.total ? Math.min(1, left / r.total) : 0})`;
  }
  let lastTickRest = null;
  function tick() {
    const a = state.active;
    document.querySelectorAll("[data-elapsed]").forEach((el) => {
      if (a) el.textContent = fmtClock(Math.floor((Date.now() - a.startedAt) / 1000)).replace(/^(\d+):/, (m, h) => (h >= 60 ? `${Math.floor(h / 60)}h ${h % 60}:` : `${h}:`));
    });
    if (!a || !a.rest) return;
    const left = Math.ceil((a.rest.endsAt - Date.now()) / 1000);
    renderRest();
    if (left <= 0 && lastTickRest !== a.rest.endsAt) {
      lastTickRest = a.rest.endsAt;
      $("#rest").classList.add("done");
      beep();
      if (state.settings.vibrate && navigator.vibrate) navigator.vibrate([200, 100, 200]);
      setTimeout(() => {
        if (state.active && state.active.rest && state.active.rest.endsAt === lastTickRest) stopRest();
      }, 6000);
    }
  }
  setInterval(tick, 500);

  let wakeLock = null;
  async function keepAwake(on) {
    if (!("wakeLock" in navigator)) return;
    try {
      if (on && state.settings.wakeLock && !wakeLock) {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
      } else if (!on && wakeLock) {
        await wakeLock.release();
        wakeLock = null;
      }
    } catch { /* not allowed right now */ }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      if (state.active) keepAwake(true);
      tick();
    }
  });

  /* ---------------------------------------------------------
     VIEWS
     --------------------------------------------------------- */
  const header = (title, opts = {}) => `
    <header class="page-head ${opts.cls || ""}">
      ${opts.back ? `<a class="icon-btn" href="${opts.back}" aria-label="Back">${icon("back")}</a>` : ""}
      <div class="page-head-text">
        ${opts.eyebrow ? `<span class="eyebrow">${opts.eyebrow}</span>` : ""}
        <h1>${title}</h1>
        ${opts.sub ? `<p class="sub">${opts.sub}</p>` : ""}
      </div>
      ${opts.right || ""}
    </header>`;

  /* ---------- HOME ---------- */
  function viewHome() {
    const s = state.settings;
    const { day, reason } = nextDay();
    const wc = weekCount();
    const streak = weekStreak();
    const last = sortedSessions().slice(-1)[0];
    const hour = new Date().getHours();
    const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const tips = P.guidelines;
    const tip = tips[Math.floor(Date.now() / 864e5) % tips.length];
    const nm = nextMatchLabel();
    const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);

    const dots = Array.from({ length: s.weeklyGoal }, (_, i) => `<span class="dot ${i < wc ? "on" : ""}"></span>`).join("");

    return `
      ${header(`${greet}${s.name ? `, ${esc(s.name)}` : ""}`, {
        eyebrow: fmtDate(Date.now(), { weekday: "long", day: "numeric", month: "long" }),
        sub: esc(P.programName),
        right: `<a class="icon-btn" href="#/settings" aria-label="Settings">${icon("gear")}</a>`
      })}

      ${state.active ? `
        <a class="card resume" href="#/train">
          <div><span class="eyebrow">In progress</span>
          <strong>${esc(dayById(state.active.dayId)?.label)} · ${esc(dayById(state.active.dayId)?.focus)}</strong>
          <span class="muted small">Started ${fmtDur(Date.now() - state.active.startedAt)} ago</span></div>
          <span class="btn btn-primary">Resume ${icon("chev")}</span>
        </a>` : ""}

      <section class="card up-next" style="--day:${dayColor(day.id)}">
        <span class="eyebrow">Up next</span>
        <h2><span class="day-tag">${esc(day.label)}</span> ${esc(day.focus)}</h2>
        <p class="muted">${day.exercises.length} exercises · warm-up & cool-down · about 55–65 min</p>
        ${reason ? `<div class="banner warn">${icon("ball")}<span>${esc(reason)}</span></div>` : ""}
        <div class="row gap">
          <button class="btn btn-primary grow" data-act="start" data-day="${day.id}" ${state.active ? "disabled" : ""}>${icon("play")} Start session</button>
          <a class="btn" href="#/day/${day.id}">Preview</a>
        </div>
      </section>

      <section class="stats-row">
        <div class="stat">
          <span class="stat-num">${wc}<small>/${s.weeklyGoal}</small></span>
          <span class="stat-label">this week</span>
          <div class="dots">${dots}</div>
        </div>
        <div class="stat">
          <span class="stat-num">${streak}</span>
          <span class="stat-label">${streak === 1 ? "week" : "weeks"} on target</span>
        </div>
        <div class="stat">
          <span class="stat-num">${state.sessions.length}</span>
          <span class="stat-label">sessions total</span>
        </div>
      </section>

      <section class="card">
        <span class="eyebrow">Football</span>
        <p class="tight">${nm ? `Next match: <strong>${esc(nm)}</strong>` : "No match days set yet."}</p>
        <p class="muted small">Set your usual match days in <a href="#/settings">Settings</a> — the app keeps heavy leg days away from them.</p>
        <button class="btn btn-small" data-act="match-tomorrow">${icon("ball")} I have a match tomorrow</button>
      </section>

      <h3 class="section-title">Or pick a day</h3>
      <div class="day-list">
        ${P.days.map((d) => `
          <a class="day-card" href="#/day/${d.id}" style="--day:${dayColor(d.id)}">
            <span class="day-tag">${esc(d.label)}</span>
            <span class="day-focus">${esc(d.focus)}</span>
            <span class="muted small">${d.exercises.map((e) => esc(e.name)).slice(0, 3).join(" · ")}…</span>
            ${icon("chev", "chev")}
          </a>`).join("")}
      </div>

      <section class="card tip">
        <span class="eyebrow">Today's reminder</span>
        <p>${esc(tip)}</p>
      </section>

      ${last ? `
      <a class="card last-session" href="#/session/${last.id}">
        <span class="eyebrow">Last session</span>
        <p class="tight"><strong>${esc(dayById(last.dayId)?.label || "")} · ${esc(dayById(last.dayId)?.focus || "")}</strong></p>
        <span class="muted small">${fmtDate(last.startedAt, { weekday: "short", day: "numeric", month: "short" })} · ${fmtDur(last.endedAt - last.startedAt)} · ${last.ex.reduce((n, e) => n + e.sets.length, 0)} sets</span>
      </a>` : ""}

      ${!standalone && !s.installDismissed ? `
      <section class="card install">
        <div class="row between"><span class="eyebrow">Put it on your home screen</span>
        <button class="icon-btn small" data-act="dismiss-install" aria-label="Dismiss">${icon("x")}</button></div>
        <p class="small">${ios
          ? `In Safari tap <strong>Share</strong> ${icon("share", "inline")} then <strong>Add to Home Screen</strong>. It then opens full-screen and works offline at the gym.`
          : `In Chrome tap the <strong>⋮ menu</strong> then <strong>Add to Home screen / Install app</strong>. It then works offline at the gym.`}</p>
      </section>` : ""}
    `;
  }

  /* ---------- DAY PREVIEW ---------- */
  function viewDay(id) {
    const d = dayById(id);
    if (!d) return viewNotFound();
    const row = (e, extra) => {
      const k = keyOf(e);
      const L = info(k, e.name);
      return `<a class="ex-row" href="#/ex/${k}">
        ${media(k, "thumb")}
        <div class="ex-row-text">
          <strong>${esc(e.name)}</strong>
          <span class="muted small">${extra}</span>
          ${e.note ? `<span class="note-inline">${esc(e.note)}</span>` : ""}
        </div>
        ${L.hip ? `<span class="hip-flag" title="Can irritate the piriformis">hip care</span>` : ""}
        ${icon("chev", "chev")}
      </a>`;
    };
    return `
      ${header(esc(d.focus), { back: "#/", eyebrow: esc(d.label), cls: "with-day", sub: "" })}
      <div class="day-stripe" style="--day:${dayColor(d.id)}"></div>
      <button class="btn btn-primary block" data-act="start" data-day="${d.id}" ${state.active ? "disabled" : ""}>${icon("play")} Start ${esc(d.label)}</button>
      ${state.active ? `<p class="muted small center">Finish or discard your current session first.</p>` : ""}

      <h3 class="section-title">${esc(P.warmup.title)} <span class="muted small">${esc(P.warmup.duration)}</span></h3>
      <div class="list">${P.warmup.exercises.map((e) => row(e, esc(e.detail))).join("")}</div>

      <h3 class="section-title">Main work</h3>
      <div class="list">${d.exercises.map((e, i) => row(e, `${i + 1}. ${e.sets} × ${esc(e.reps)} · rest ${esc(e.rest)}`)).join("")}</div>

      <h3 class="section-title">${esc(P.cooldown.title)} <span class="muted small">${esc(P.cooldown.duration)}</span></h3>
      <div class="list">${P.cooldown.exercises.map((e) => row(e, esc(e.detail))).join("")}</div>
    `;
  }

  /* ---------- TRAIN ---------- */
  function viewTrain() {
    if (!state.active) {
      const { day, reason } = nextDay();
      return `
        ${header("Train", { eyebrow: "Choose today's session" })}
        ${reason ? `<div class="banner warn">${icon("ball")}<span>${esc(reason)}</span></div>` : ""}
        <div class="day-list big">
          ${P.days.map((d) => `
            <div class="day-card col" style="--day:${dayColor(d.id)}">
              <div class="row between"><span class="day-tag">${esc(d.label)}</span>${d.id === day.id ? `<span class="pill">Suggested</span>` : ""}</div>
              <span class="day-focus">${esc(d.focus)}</span>
              <span class="muted small">${d.exercises.map((e) => esc(e.name)).join(" · ")}</span>
              <div class="row gap">
                <button class="btn btn-primary grow" data-act="start" data-day="${d.id}">${icon("play")} Start</button>
                <a class="btn" href="#/day/${d.id}">Preview</a>
              </div>
            </div>`).join("")}
        </div>`;
    }
    return viewSession();
  }

  function viewSession() {
    const a = state.active;
    const d = dayById(a.dayId);
    const st = steps();
    a.step = Math.min(a.step, st.length - 1);
    const cur = st[a.step];
    const totalSets = a.ex.reduce((n, e) => n + e.sets.length, 0);
    const doneSets = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

    let body = "";
    if (cur.t === "checkin") body = stepCheckin();
    else if (cur.t === "warm") body = stepList("warm");
    else if (cur.t === "cool") body = stepList("cool");
    else if (cur.t === "ex") body = stepExercise(cur.i);
    else body = stepFinish();

    return `
      <div class="session" style="--day:${dayColor(d.id)}">
        <div class="session-top">
          <div class="session-title">
            <span class="eyebrow">${esc(d.label)} · <span data-elapsed></span></span>
            <strong>${esc(d.focus)}</strong>
          </div>
          <div class="session-progress" aria-label="${doneSets} of ${totalSets} sets done">
            <span class="mono">${doneSets}/${totalSets}</span><span class="muted small">sets</span>
          </div>
          <button class="icon-btn" data-act="session-menu" aria-label="Session options">${icon("x")}</button>
        </div>
        <nav class="stepper" aria-label="Session steps">
          ${st.map((s, i) => `<button class="step ${i === a.step ? "cur" : ""} ${stepDone(s) ? "done" : ""} ${s.t === "ex" ? "num" : ""}" data-act="goto-step" data-i="${i}">${stepDone(s) && s.t !== "ex" ? icon("check") : ""}${esc(s.label)}</button>`).join("")}
        </nav>
        ${isFlare() ? `<div class="banner warn slim">${icon("alert")}<span>Flare mode on — hip-sensitive moves show a swap and lighter target.</span></div>` : ""}
        <div class="step-body">${body}</div>
        <div class="step-nav">
          <button class="btn" data-act="prev-step" ${a.step === 0 ? "disabled" : ""}>${icon("back")} Back</button>
          ${cur.t !== "finish" ? `<button class="btn btn-primary" data-act="next-step">Next ${icon("chev")}</button>` : ""}
        </div>
      </div>`;
  }

  function stepCheckin() {
    const c = state.active.checkin;
    const d = dayById(state.active.dayId);
    const chips = (field, vals, labels) => `<div class="scale ${vals.length > 8 ? "eleven" : ""}">${vals.map((v, i) =>
      `<button class="scale-btn ${c[field] === v ? "on" : ""}" data-act="checkin" data-field="${field}" data-v="${v}">${labels ? labels[i] : v}</button>`).join("")}</div>`;
    const advice = [];
    if (c.pain != null) {
      if (c.pain >= 7 || c.nerve) {
        advice.push(["danger", "alert", c.nerve
          ? "Tingling, numbness or shooting pain means the nerve is irritated. Skip loaded lower-body work today — do the upper body exercises from Day 2, or rest and go for an easy walk. If it lasts more than 1–2 weeks, or you notice weakness, see a physio or doctor."
          : "That's a lot of pain. Skip loaded lower-body work today — do the upper body exercises from Day 2, or rest and walk. If it doesn't settle in a week or two, see a physio."]);
      } else if (c.pain >= 4) {
        advice.push(["warn", "alert", "Flare mode: exercises marked hip will show an easier swap and a target about 20% lighter. Keep every rep pain-free and keep stretches gentle."]);
      } else {
        advice.push(["good", "check", "Hip's in a good place — train as planned. Still stop anything that sends pain down the leg."]);
      }
    }
    if ((c.energy != null && c.energy <= 2) || c.sleep === 0) {
      advice.push(["info", "info", "Low-energy day: do one less set per exercise and keep RPE around 6. A lighter session still counts — consistency beats intensity, especially with PCOS."]);
    }
    if (c.match && isLowerDay(d)) {
      advice.push(["warn", "ball", `Match within a day of a leg-heavy session. Switch to an upper-body day, or drop the load ~20%.`]);
    }
    const upper = P.days.find((x) => !isLowerDay(x));
    const canSwitch = upper && upper.id !== d.id && !state.active.ex.some((e) => e.sets.some((s) => s.done));
    return `
      <h2 class="step-title">How are you today?</h2>
      <p class="muted">Takes 10 seconds — the session adapts to your answers.</p>

      <div class="field">
        <label>Hip / piriformis pain right now <span class="muted small">(0 = none, 10 = worst)</span></label>
        ${chips("pain", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10])}
      </div>
      <label class="toggle-row">
        <input type="checkbox" data-act="checkin-nerve" ${c.nerve ? "checked" : ""}>
        <span>Tingling, numbness or pain shooting down the leg?</span>
      </label>
      <div class="field">
        <label>Energy</label>
        ${chips("energy", [1, 2, 3, 4, 5], ["Drained", "Low", "OK", "Good", "Great"])}
      </div>
      <div class="field">
        <label>Sleep last night</label>
        ${chips("sleep", [0, 1, 2], ["Poor", "OK", "Good"])}
      </div>
      <label class="toggle-row">
        <input type="checkbox" data-act="checkin-match" ${c.match ? "checked" : ""}>
        <span>Football match yesterday, today or tomorrow?</span>
      </label>

      ${advice.map(([k, ic, t]) => `<div class="banner ${k}">${icon(ic)}<span>${esc(t)}</span></div>`).join("")}
      <div class="row gap wrap">
        ${(c.energy != null && c.energy <= 2) || c.sleep === 0 ? `<button class="btn btn-small" data-act="drop-sets">${icon("minus")} One less set per exercise</button>` : ""}
        ${canSwitch && ((c.match && isLowerDay(d)) || c.pain >= 7 || c.nerve) ? `<button class="btn btn-small" data-act="switch-day" data-day="${upper.id}">${icon("swap")} Switch to ${esc(upper.label)}</button>` : ""}
      </div>
    `;
  }

  function stepList(which) {
    const src = which === "warm" ? P.warmup : P.cooldown;
    const done = state.active[which];
    return `
      <h2 class="step-title">${esc(src.title)}</h2>
      <p class="muted">${esc(src.duration)} · tap a picture for how-to, tick when done.</p>
      <div class="list">
        ${src.exercises.map((e, i) => {
          const k = keyOf(e);
          const L = info(k, e.name);
          const flare = isFlare() && L.hip;
          return `<div class="ex-row check-row ${done[i] ? "is-done" : ""}">
            <button class="thumb-btn" data-act="info" data-key="${k}" aria-label="How to do ${esc(e.name)}">${media(k, "thumb")}</button>
            <button class="ex-row-text plain" data-act="info" data-key="${k}">
              <strong>${esc(e.name)}</strong>
              <span class="muted small">${esc(e.detail)}</span>
              ${e.note ? `<span class="note-inline">${esc(e.note)}</span>` : ""}
              ${flare ? `<span class="note-inline warn">Flare day: smaller range or skip${L.swaps ? ` — try ${esc(info(L.swaps[0]).name)}` : ""}.</span>` : ""}
            </button>
            <button class="check ${done[i] ? "on" : ""}" data-act="tick" data-list="${which}" data-i="${i}" aria-label="Mark done">${icon("check")}</button>
          </div>`;
        }).join("")}
      </div>
      <button class="btn btn-small" data-act="tick-all" data-list="${which}">${icon("check")} Mark all done</button>`;
  }

  function stepExercise(i) {
    const a = state.active;
    const day = dayById(a.dayId);
    const prog = day.exercises[i];
    const e = a.ex[i];
    const L = info(e.key, e.name);
    const swapped = e.key !== e.orig;
    const target = parseTarget(prog.reps, e.key);
    const flare = isFlare();
    const sug = suggestion(e.key, target, flare, prog.sets || 1);
    const last = lastPerformance(e.key);
    const unit = typeUnit(target.type);
    const origL = info(e.orig, prog.name);
    const showFlareSwap = flare && origL.hip && !swapped && origL.swaps && origL.swaps.length;

    const lastStr = last
      ? last.sets.map((s) => (s.w ? `${toDisp(s.w)}×${s.r ?? "–"}` : `${s.r ?? "–"}`)).join(", ")
      : null;

    const phW = sug.w != null ? toDisp(sug.w) : (last && last.sets[0].w ? toDisp(last.sets[0].w) : "");
    const phR = sug.r != null ? sug.r : (target.min ?? "");

    return `
      ${media(e.key, "lg")}
      <div class="ex-head">
        <span class="eyebrow">Exercise ${i + 1} of ${a.ex.length}${L.category ? ` · ${esc(L.category)}` : ""}</span>
        <h2>${esc(L.name)}</h2>
        <div class="target"><span class="mono">${prog.sets} × ${esc(prog.reps)}</span><span>rest ${esc(prog.rest)}</span></div>
      </div>
      ${swapped ? `<div class="banner info slim">${icon("swap")}<span>Swapped from ${esc(origL.name)}.</span><button class="link" data-act="unswap" data-i="${i}">Undo</button></div>` : ""}
      ${showFlareSwap ? `<div class="banner warn">${icon("alert")}<span>Flare day: this one can irritate the hip. Try <strong>${esc(info(origL.swaps[0]).name)}</strong> instead.</span><button class="btn btn-small" data-act="do-swap" data-i="${i}" data-key="${origL.swaps[0]}">Swap</button></div>` : ""}
      ${prog.note ? `<div class="personal-note">${esc(prog.note)}</div>` : ""}

      <div class="coach">
        ${lastStr ? `<p class="small"><span class="muted">Last time (${fmtDate(last.date)}):</span> <span class="mono">${esc(lastStr)}</span></p>` : ""}
        <p class="suggest ${sug.kind}">${sug.kind === "up" ? "↑ " : ""}${esc(sug.text)}</p>
      </div>

      <table class="sets">
        <thead><tr><th>Set</th><th>${target.type === "reps" ? U() : `${U()} <span class="muted">(opt.)</span>`}</th><th>${unit}${target.perSide ? " / side" : ""}</th><th></th></tr></thead>
        <tbody>
          ${e.sets.map((s, j) => {
            const prevW = j > 0 ? e.sets.slice(0, j).reverse().find((x) => x.w != null) : null;
            const phWj = prevW ? toDisp(prevW.w) : phW;
            return `
            <tr class="${s.done ? "done" : ""}">
              <td class="mono">${j + 1}</td>
              <td><input class="num" inputmode="decimal" enterkeyhint="next" data-act="set-in" data-i="${i}" data-j="${j}" data-f="w" value="${s.w != null ? toDisp(s.w) : ""}" placeholder="${esc(phWj || (target.type === "reps" ? "BW" : "–"))}" aria-label="Set ${j + 1} weight"></td>
              <td><input class="num" inputmode="numeric" enterkeyhint="done" data-act="set-in" data-i="${i}" data-j="${j}" data-f="r" value="${s.r ?? ""}" placeholder="${esc(phR)}" aria-label="Set ${j + 1} ${unit}"></td>
              <td><button class="check ${s.done ? "on" : ""}" data-act="set-done" data-i="${i}" data-j="${j}" aria-label="Set ${j + 1} done">${icon("check")}</button></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>
      <div class="row gap wrap">
        <button class="btn btn-small" data-act="add-set" data-i="${i}">${icon("plus")} Set</button>
        ${e.sets.length > 1 ? `<button class="btn btn-small" data-act="remove-set" data-i="${i}">${icon("minus")} Set</button>` : ""}
        <button class="btn btn-small" data-act="rest-now" data-i="${i}">${icon("clock")} Rest ${esc(prog.rest)}</button>
        ${(origL.swaps && origL.swaps.length) ? `<button class="btn btn-small" data-act="swap-menu" data-i="${i}">${icon("swap")} Swap</button>` : ""}
      </div>

      <details class="howto" ${!last ? "open" : ""}>
        <summary>How to do it ${icon("chev", "chev")}</summary>
        ${howTo(e.key)}
      </details>
    `;
  }

  function stepFinish() {
    const a = state.active;
    const doneSets = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);
    const vol = a.ex.reduce((n, e) => n + e.sets.filter((s) => s.done).reduce((m, s) => m + (s.w || 0) * (s.r || 0), 0), 0);
    const prs = [];
    a.ex.forEach((e) => {
      const prev = bestSet(e.key);
      e.sets.filter((s) => s.done && s.w).forEach((s) => {
        if (!prev || s.w > prev.w) prs.push(info(e.key, e.name).name);
      });
    });
    const uniquePRs = [...new Set(prs)];
    const pp = a.postPain;
    return `
      <h2 class="step-title">Nice work.</h2>
      <div class="stats-row">
        <div class="stat"><span class="stat-num" data-elapsed></span><span class="stat-label">time</span></div>
        <div class="stat"><span class="stat-num">${doneSets}</span><span class="stat-label">sets done</span></div>
        <div class="stat"><span class="stat-num">${Math.round(U() === "lb" ? vol / LB : vol).toLocaleString(LOCALE)}</span><span class="stat-label">${U()} lifted</span></div>
      </div>
      ${uniquePRs.length ? `<div class="banner good">${icon("flame")}<span>New heaviest: ${uniquePRs.map(esc).join(", ")}</span></div>` : ""}
      ${doneSets === 0 ? `<div class="banner info">${icon("info")}<span>No sets ticked yet — go back and tick the sets you did, or save anyway.</span></div>` : ""}

      <div class="field">
        <label>Hip / piriformis pain now <span class="muted small">(0–10)</span></label>
        <div class="scale eleven">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<button class="scale-btn ${pp === v ? "on" : ""}" data-act="post-pain" data-v="${v}">${v}</button>`).join("")}</div>
        ${pp != null && a.checkin.pain != null && pp > a.checkin.pain + 1 ? `<p class="small warn-text">Pain went up during the session. Note which exercise did it — next time, use its swap.</p>` : ""}
      </div>
      <div class="field">
        <label for="notes">Notes <span class="muted small">(what felt good, left vs right, what to change)</span></label>
        <textarea id="notes" rows="3" data-act="notes" placeholder="e.g. Left side felt weaker on split squats">${esc(a.notes)}</textarea>
      </div>
      <button class="btn btn-primary block" data-act="finish">${icon("check")} Save session</button>
      <button class="btn btn-ghost block" data-act="discard">Discard session</button>
    `;
  }

  /* ---------- LIBRARY ---------- */
  let libFilter = "all";
  let libQuery = "";
  function libraryGroups() {
    const g = { all: Object.keys(LIBRARY) };
    P.days.forEach((d) => { g[d.id] = d.exercises.map(keyOf); });
    g.warm = P.warmup.exercises.map(keyOf);
    g.cool = P.cooldown.exercises.map(keyOf);
    const inProgram = new Set([...P.days.flatMap((d) => d.exercises.map(keyOf)), ...g.warm, ...g.cool]);
    g.alt = Object.keys(LIBRARY).filter((k) => !inProgram.has(k));
    return g;
  }
  function viewLibrary() {
    const g = libraryGroups();
    const filters = [["all", "All"], ...P.days.map((d) => [d.id, d.label]), ["warm", "Warm-up"], ["cool", "Cool-down"], ["alt", "Alternatives"]];
    return `
      ${header("Exercises", { eyebrow: "Library", sub: "Every movement with pictures, steps and cues." })}
      <input class="search" type="search" placeholder="Search exercises or muscles…" value="${esc(libQuery)}" data-act="lib-search" aria-label="Search exercises">
      <div class="filter-row">${filters.map(([k, l]) => `<button class="pill-btn ${libFilter === k ? "on" : ""}" data-act="lib-filter" data-f="${k}">${esc(l)}</button>`).join("")}</div>
      <div class="grid" id="lib-grid">${libraryGrid(g)}</div>
      <p class="credit">Photos: <a href="https://github.com/yuhonas/free-exercise-db" target="_blank" rel="noopener">Free Exercise DB</a> (public domain). Drawings made for this app.</p>
    `;
  }
  function libraryGrid(g = libraryGroups()) {
    const q = libQuery.trim().toLowerCase();
    const keys = (g[libFilter] || g.all).filter((k) => {
      if (!LIBRARY[k]) return false;
      if (!q) return true;
      const L = LIBRARY[k];
      return [L.name, L.category, ...(L.muscles || []), L.equipment].join(" ").toLowerCase().includes(q);
    });
    if (!keys.length) return `<p class="muted">Nothing matches “${esc(libQuery)}”.</p>`;
    return keys.map((k) => {
      const L = LIBRARY[k];
      return `<a class="tile" href="#/ex/${k}">
        ${media(k, "thumb")}
        <span class="tile-name">${esc(L.name)}</span>
        <span class="tile-meta">${esc((L.muscles || []).slice(0, 2).join(" · "))}</span>
        ${L.hip ? `<span class="hip-flag">hip care</span>` : ""}
      </a>`;
    }).join("");
  }

  function whereInProgram(key) {
    const out = [];
    P.days.forEach((d) => d.exercises.forEach((e) => { if (keyOf(e) === key) out.push(`${d.label}: ${e.sets} × ${e.reps}, rest ${e.rest}`); }));
    P.warmup.exercises.forEach((e) => { if (keyOf(e) === key) out.push(`Warm-up: ${e.detail}`); });
    P.cooldown.exercises.forEach((e) => { if (keyOf(e) === key) out.push(`Cool-down: ${e.detail}`); });
    Object.entries(LIBRARY).forEach(([k, L]) => { if ((L.swaps || []).includes(key)) out.push(`Swap for ${L.name}`); });
    return out;
  }

  function viewExercise(key, inSheet) {
    const L = LIBRARY[key];
    if (!L) return viewNotFound();
    const where = whereInProgram(key);
    const hist = sortedSessions().filter((s) => s.ex.some((e) => e.key === key)).slice(-5).reverse();
    const best = bestSet(key);
    const swaps = (L.swaps || []).filter((k) => LIBRARY[k]);
    return `
      ${inSheet ? `<div class="sheet-title"><span class="eyebrow">${esc(L.category || "")}</span><h2>${esc(L.name)}</h2></div>`
        : header(esc(L.name), { back: "#/library", eyebrow: esc(L.category || "Exercise") })}
      ${media(key, "lg")}
      ${where.length ? `<div class="chips where">${where.map((w) => `<span class="chip strong">${esc(w)}</span>`).join("")}</div>` : ""}
      ${L.hip ? `<div class="banner warn slim">${icon("alert")}<span>Can irritate the piriformis — on flare days use a swap or reduce range.</span></div>` : ""}
      <div class="howto-body">${howTo(key)}</div>
      ${swaps.length ? `<h4>Swaps / easier options</h4>
        <div class="list">${swaps.map((k) => `<a class="ex-row" href="#/ex/${k}" ${inSheet ? 'data-act="close-sheet-nav"' : ""}>${media(k, "thumb")}<div class="ex-row-text"><strong>${esc(LIBRARY[k].name)}</strong><span class="muted small">${esc((LIBRARY[k].muscles || []).join(" · "))}</span></div>${icon("chev", "chev")}</a>`).join("")}</div>` : ""}
      ${!inSheet && hist.length ? `
        <h4>Your history</h4>
        ${best && best.w ? `<p class="small">Heaviest: <span class="mono">${toDisp(best.w)} ${U()} × ${best.r}</span> <span class="muted">(${fmtDate(best.date)})</span></p>` : ""}
        <table class="hist">${hist.map((s) => {
          const e = s.ex.find((x) => x.key === key);
          return `<tr><td class="muted small">${fmtDate(s.startedAt)}</td><td class="mono small">${e.sets.map((st) => (st.w ? `${toDisp(st.w)}×${st.r ?? "–"}` : st.r ?? "–")).join(", ")}</td></tr>`;
        }).join("")}</table>
        <a class="btn btn-small" href="#/progress/${key}">${icon("progress")} See chart</a>` : ""}
      ${L.photo ? `<p class="credit">Photo: Free Exercise DB (public domain).</p>` : ""}
    `;
  }

  /* ---------- PROGRESS ---------- */
  function lineChart(points, { unit = "", height = 170, yMin = null, yMax = null, title = "" } = {}) {
    if (points.length < 2) {
      return `<div class="chart-empty muted small">${points.length ? "One session logged — the chart appears after your next one." : "No data yet."}</div>`;
    }
    const W = 340, H = height, pl = 34, pr = 14, pt = 16, pb = 26;
    const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    let lo = yMin ?? Math.min(...ys), hi = yMax ?? Math.max(...ys);
    if (lo === hi) { lo -= 1; hi += 1; }
    const pad = (hi - lo) * 0.12;
    if (yMin == null) lo -= pad;
    if (yMax == null) hi += pad;
    const X = (x) => pl + ((x - x0) / (x1 - x0 || 1)) * (W - pl - pr);
    const Y = (y) => pt + (1 - (y - lo) / (hi - lo)) * (H - pt - pb);
    const ticks = lo === 0 && hi === 10 ? 5 : 4;
    let grid = "";
    for (let i = 0; i <= ticks; i++) {
      const v = lo + ((hi - lo) * i) / ticks;
      const y = Y(v);
      grid += `<line class="grid" x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}"/><text class="axis" x="${pl - 6}" y="${y + 3}" text-anchor="end">${Math.round(v * 10) / 10}</text>`;
    }
    const path = points.map((p, i) => `${i ? "L" : "M"}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(" ");
    const lastP = points[points.length - 1];
    const dots = points.map((p) => `
      <g class="pt" tabindex="0" data-tip="${esc(p.label)}">
        <circle class="hit" cx="${X(p.x)}" cy="${Y(p.y)}" r="14"/>
        <circle class="mark" cx="${X(p.x)}" cy="${Y(p.y)}" r="4"/>
      </g>`).join("");
    return `<div class="chart">
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
        ${grid}
        <path class="line" d="${path}"/>
        ${dots}
        <text class="axis" x="${pl}" y="${H - 6}">${fmtDate(x0)}</text>
        <text class="axis" x="${W - pr}" y="${H - 6}" text-anchor="end">${fmtDate(x1)}</text>
        <text class="direct" x="${Math.min(X(lastP.x), W - pr - 4)}" y="${Y(lastP.y) - 10}" text-anchor="end">${Math.round(lastP.y * 10) / 10}${unit ? " " + unit : ""}</text>
      </svg>
      <div class="tooltip" hidden></div>
    </div>`;
  }

  function calendar() {
    const weeks = 12;
    const start = addDays(weekStart(), -7 * (weeks - 1));
    const byDate = {};
    state.sessions.forEach((s) => { byDate[isoDate(s.startedAt)] = s; });
    const today = isoDate();
    let cells = "";
    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < 7; d++) {
        const date = addDays(start, w * 7 + d);
        const iso = isoDate(date);
        const s = byDate[iso];
        const future = iso > today;
        cells += `<span class="cal-cell ${s ? "on" : ""} ${future ? "future" : ""} ${iso === today ? "today" : ""}"
          style="grid-column:${w + 1};grid-row:${d + 1};${s ? `--c:${dayColor(s.dayId)}` : ""}"
          ${s ? `data-tip="${esc(fmtDate(date, { weekday: "short", day: "numeric", month: "short" }))} — ${esc(dayById(s.dayId)?.label || "")}"` : ""}></span>`;
      }
    }
    return `<div class="cal-wrap">
      <div class="cal-days">${["M", "", "W", "", "F", "", "S"].map((l) => `<span>${l}</span>`).join("")}</div>
      <div class="cal">${cells}</div>
      <div class="tooltip" hidden></div>
    </div>
    <div class="legend">${P.days.map((d) => `<span><i style="--c:${dayColor(d.id)}"></i>${esc(d.label)}</span>`).join("")}</div>`;
  }

  function viewProgress() {
    const list = sortedSessions();
    const painPts = list.filter((s) => s.checkin && s.checkin.pain != null)
      .map((s) => ({ x: s.startedAt, y: s.checkin.pain, label: `${fmtDate(s.startedAt)}: ${s.checkin.pain}/10 before` })).slice(-20);
    const keys = {};
    list.forEach((s) => s.ex.forEach((e) => { keys[e.key] = (keys[e.key] || 0) + 1; }));
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0);
    const monthSessions = list.filter((s) => s.startedAt >= monthStart.getTime()).length;
    const avgDur = list.length ? list.reduce((n, s) => n + (s.endedAt - s.startedAt), 0) / list.length : 0;

    return `
      ${header("Progress", { eyebrow: "Your training" })}
      <section class="stats-row">
        <div class="stat"><span class="stat-num">${weekCount()}<small>/${state.settings.weeklyGoal}</small></span><span class="stat-label">this week</span></div>
        <div class="stat"><span class="stat-num">${monthSessions}</span><span class="stat-label">this month</span></div>
        <div class="stat"><span class="stat-num">${weekStreak()}</span><span class="stat-label">week streak</span></div>
      </section>

      <section class="card">
        <h3 class="card-title">Last 12 weeks</h3>
        ${calendar()}
        ${list.length ? `<p class="muted small">Average session: ${fmtDur(avgDur)}</p>` : ""}
      </section>

      <section class="card">
        <h3 class="card-title">Hip pain before sessions <span class="muted small">0–10</span></h3>
        ${lineChart(painPts, { yMin: 0, yMax: 10, title: "Hip pain before each session" })}
        <p class="muted small">Trending down = the program is helping. A rising trend for 2+ weeks is a sign to ease off and check in with a physio.</p>
      </section>

      <h3 class="section-title">Exercises</h3>
      ${Object.keys(keys).length ? `<div class="list">
        ${Object.keys(keys).sort((a, b) => keys[b] - keys[a]).map((k) => {
          const b = bestSet(k);
          return `<a class="ex-row" href="#/progress/${k}">${media(k, "thumb")}
            <div class="ex-row-text"><strong>${esc(info(k).name)}</strong>
            <span class="muted small">${keys[k]} session${keys[k] > 1 ? "s" : ""}${b ? ` · best ${b.w ? `${toDisp(b.w)} ${U()} × ${b.r}` : `${b.r}`}` : ""}</span></div>${icon("chev", "chev")}</a>`;
        }).join("")}
      </div>` : `<p class="muted">Your exercises will show up here after your first session.</p>`}

      <h3 class="section-title">History</h3>
      ${list.length ? `<div class="list">${list.slice().reverse().map((s) => `
        <a class="ex-row" href="#/session/${s.id}">
          <span class="day-dot" style="--c:${dayColor(s.dayId)}"></span>
          <div class="ex-row-text"><strong>${esc(dayById(s.dayId)?.label || s.dayId)} · ${esc(dayById(s.dayId)?.focus || "")}</strong>
          <span class="muted small">${fmtDate(s.startedAt, { weekday: "short", day: "numeric", month: "short" })} · ${fmtDur(s.endedAt - s.startedAt)} · ${s.ex.reduce((n, e) => n + e.sets.length, 0)} sets${s.checkin && s.checkin.pain != null ? ` · hip ${s.checkin.pain}/10` : ""}</span></div>
          ${icon("chev", "chev")}
        </a>`).join("")}</div>` : `<p class="muted">No sessions yet.</p>`}
    `;
  }

  function viewProgressEx(key) {
    const L = info(key);
    const list = sortedSessions().filter((s) => s.ex.some((e) => e.key === key));
    const pts = [];
    let type = L.type || "reps";
    list.forEach((s) => {
      const e = s.ex.find((x) => x.key === key);
      const topW = Math.max(...e.sets.map((st) => st.w || 0));
      if (topW > 0) {
        const r = Math.max(...e.sets.filter((st) => (st.w || 0) === topW).map((st) => st.r || 0));
        pts.push({ x: s.startedAt, y: +toDisp(topW), label: `${fmtDate(s.startedAt)}: ${toDisp(topW)} ${U()} × ${r}` });
      } else {
        const r = Math.max(...e.sets.map((st) => st.r || 0));
        pts.push({ x: s.startedAt, y: r, label: `${fmtDate(s.startedAt)}: ${r} ${typeUnit(type)}` });
      }
    });
    const usesWeight = list.some((s) => s.ex.find((x) => x.key === key).sets.some((st) => st.w));
    return `
      ${header(esc(L.name), { back: "#/progress", eyebrow: "Progress" })}
      <section class="card">
        <h3 class="card-title">${usesWeight ? `Heaviest set each session <span class="muted small">${U()}</span>` : `Best set each session <span class="muted small">${typeUnit(type)}</span>`}</h3>
        ${lineChart(pts, { unit: usesWeight ? U() : typeUnit(type), title: `${L.name} progress` })}
      </section>
      <h3 class="section-title">Every session</h3>
      <table class="hist full">
        <thead><tr><th>Date</th><th>Sets</th></tr></thead>
        <tbody>${list.slice().reverse().map((s) => {
          const e = s.ex.find((x) => x.key === key);
          return `<tr><td class="small">${fmtDate(s.startedAt, { day: "numeric", month: "short", year: "2-digit" })}</td><td class="mono small">${e.sets.map((st) => (st.w ? `${toDisp(st.w)}×${st.r ?? "–"}` : st.r ?? "–")).join(", ")}</td></tr>`;
        }).join("")}</tbody>
      </table>
      <a class="btn btn-small" href="#/ex/${key}">${icon("info")} How to do it</a>
    `;
  }

  function viewSessionDetail(id) {
    const s = state.sessions.find((x) => x.id === id);
    if (!s) return viewNotFound();
    const d = dayById(s.dayId);
    const energyL = ["", "Drained", "Low", "OK", "Good", "Great"];
    const sleepL = ["Poor", "OK", "Good"];
    return `
      ${header(`${esc(d?.label || "")} · ${esc(d?.focus || "")}`, { back: "#/progress", eyebrow: fmtDate(s.startedAt, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) })}
      <div class="stats-row">
        <div class="stat"><span class="stat-num">${fmtDur(s.endedAt - s.startedAt)}</span><span class="stat-label">duration</span></div>
        <div class="stat"><span class="stat-num">${s.checkin?.pain ?? "–"}${s.postPain != null ? `→${s.postPain}` : ""}</span><span class="stat-label">hip pain</span></div>
        <div class="stat"><span class="stat-num">${s.ex.reduce((n, e) => n + e.sets.length, 0)}</span><span class="stat-label">sets</span></div>
      </div>
      ${s.checkin ? `<p class="small muted">Energy: ${energyL[s.checkin.energy] || "–"} · Sleep: ${sleepL[s.checkin.sleep] ?? "–"}${s.checkin.match ? " · Match week" : ""}</p>` : ""}
      <div class="list">${s.ex.map((e) => `
        <a class="ex-row" href="#/ex/${e.key}">${media(e.key, "thumb")}
          <div class="ex-row-text"><strong>${esc(e.name)}</strong>
          ${e.orig && e.orig !== e.key ? `<span class="muted small">swapped from ${esc(info(e.orig).name)}</span>` : ""}
          <span class="mono small">${e.sets.map((st) => (st.w ? `${toDisp(st.w)}×${st.r ?? "–"}` : st.r ?? "–")).join(", ")}</span></div>
        </a>`).join("")}</div>
      ${s.notes ? `<section class="card"><span class="eyebrow">Notes</span><p>${esc(s.notes)}</p></section>` : ""}
      <button class="btn btn-ghost block danger" data-act="delete-session" data-id="${s.id}">${icon("trash")} Delete this session</button>
    `;
  }

  /* ---------- GUIDE ---------- */
  function viewGuide() {
    const section = (title, body, open) => `<details class="card guide" ${open ? "open" : ""}><summary><h3>${title}</h3>${icon("chev", "chev")}</summary><div class="guide-body">${body}</div></details>`;
    const exLink = (k, extra = "") => `<a class="ex-row" href="#/ex/${k}">${media(k, "thumb")}<div class="ex-row-text"><strong>${esc(info(k).name)}</strong><span class="muted small">${extra}</span></div>${icon("chev", "chev")}</a>`;
    return `
      ${header("Your guide", { eyebrow: esc(P.programName), sub: esc(P.subtitle) })}

      ${section("Why the program looks like this", P.aboutCards.map((c) => `<div class="about"><h4>${esc(c.title)}</h4><p>${esc(c.text)}</p></div>`).join(""), true)}

      ${section("Golden rules", `<ol class="rules">${P.guidelines.map((g) => `<li>${esc(g)}</li>`).join("")}</ol>`)}

      ${section("How hard should a set feel? (RPE)", `
        <p>RPE is how hard a set felt, out of 10. Most of your sets should land at <strong>6–8</strong>.</p>
        <table class="rpe">
          <tr><td class="mono">10</td><td>Couldn't do another rep. <span class="muted">Not needed.</span></td></tr>
          <tr><td class="mono">9</td><td>Maybe one more rep.</td></tr>
          <tr class="hl"><td class="mono">8</td><td>2 more reps in the tank. <span class="muted">Hardest working sets.</span></td></tr>
          <tr class="hl"><td class="mono">7</td><td>3 more reps. <span class="muted">Your sweet spot.</span></td></tr>
          <tr class="hl"><td class="mono">6</td><td>4 more reps. <span class="muted">Low-energy and flare days.</span></td></tr>
          <tr><td class="mono">≤5</td><td>Warm-up effort.</td></tr>
        </table>`)}

      ${section("How you'll progress", `
        <p>The app uses <strong>double progression</strong> — the simplest method that works:</p>
        <ol class="rules">
          <li>Pick a weight you can lift for the <em>bottom</em> of the rep range (e.g. 10 of “10–12”).</li>
          <li>Each session, try to add a rep or two at the same weight.</li>
          <li>When you hit the <em>top</em> of the range on every set with clean form, the app tells you to add weight (usually 1–2 kg for dumbbells, 2.5–5 kg for barbells and machines).</li>
          <li>The reps drop back to the bottom of the range, and you climb again.</li>
        </ol>
        <p class="muted small">Tap the ✓ on a set without typing to log the greyed-out suggestion — one tap if you did what the app proposed.</p>`)}

      ${section("Football week planner", `
        <p>Keep the two leg-heavy days (${P.days.filter(isLowerDay).map((d) => esc(d.label)).join(" & ") || "lower days"}) at least <strong>48 hours</strong> away from a match.</p>
        <table class="plan">
          <tr><th>Day</th><th>Best option</th></tr>
          <tr><td>Match −2</td><td>Any day, normal effort</td></tr>
          <tr><td>Match −1</td><td>${esc(P.days.find((d) => !isLowerDay(d))?.label || "Upper day")} (upper) or rest</td></tr>
          <tr class="hl"><td>Match day</td><td>Rest — the match is your workout</td></tr>
          <tr><td>Match +1</td><td>Rest, walk, or upper day + cool-down stretches</td></tr>
          <tr><td>Match +2</td><td>Leg day OK if you feel recovered</td></tr>
        </table>
        <p class="muted small">Example with a Saturday match: Mon Day 1 · Wed Day 3 · Fri Day 2. Set your match days in Settings and the app suggests the right day automatically.</p>`)}

      ${section("Piriformis flare plan", `
        <div class="traffic">
          <div class="tl good"><strong>0–3 / 10</strong><span>Train as planned. Stop anything that sends pain down the leg.</span></div>
          <div class="tl warn"><strong>4–6 / 10</strong><span>Flare mode: use the swaps for hip-marked moves, ~20% lighter, smaller range, stretches gentle only.</span></div>
          <div class="tl danger"><strong>7+ or nerve symptoms</strong><span>Skip loaded leg work. Upper body only, or rest + easy walking. See a physio if it lasts more than 1–2 weeks.</span></div>
        </div>
        <p class="small"><strong>Get medical help quickly</strong> if you have numbness around the groin/saddle area, changes in bladder or bowel control, or weakness in the leg that's getting worse.</p>
        <p class="muted small">This guidance supports — doesn't replace — advice from your physio or doctor.</p>`)}

      ${section("Desk-day reset (5 minutes)", `
        <p>Sitting compresses the piriformis and tightens the hip flexors. Every 45–60 minutes, stand up and move. Once or twice a day, do this:</p>
        <div class="list">
          ${exLink("kneeling-hip-flexor", "45 s per side — or standing, one foot on a chair")}
          ${exLink("glute-bridge", "10 slow reps with a squeeze")}
          ${exLink("cat-cow", "8 reps")}
          ${exLink("figure-4", "Gentle, 30 s per side — can be done seated")}
          ${exLink("breathing", "5 slow breaths")}
        </div>
        <p class="muted small">At your desk: sit with both feet flat, avoid crossing your legs, and don't sit on a wallet or phone.</p>`)}

      ${section("PCOS: what helps around training", `
        <ul class="rules">
          <li><strong>Consistency beats intensity.</strong> Regular strength training improves how your body handles insulin — the effect builds over weeks, so 3 steady sessions beat one heroic one.</li>
          <li><strong>Walk after meals.</strong> A 10–15 minute walk after eating helps blunt blood-sugar spikes. Easy wins on non-gym days.</li>
          <li><strong>Protein at each meal</strong> supports muscle repair and keeps energy steadier.</li>
          <li><strong>Sleep and stress matter.</strong> On poor-sleep days, the check-in suggests one less set — you still get the benefit without extra stress.</li>
          <li><strong>Energy can swing with your cycle.</strong> Log how you feel; use the check-in to adjust, not to skip.</li>
        </ul>
        <p class="muted small">General guidance — follow what your doctor or dietitian recommends for you.</p>`)}

      ${section("Gym basics", `
        <ul class="rules">
          <li><strong>Warm-up sets:</strong> before your first big lift, do 1–2 lighter sets (about 50% then 75%) that don't count.</li>
          <li><strong>Breathing:</strong> breathe in and brace before the hard part of the rep, breathe out as you finish it.</li>
          <li><strong>Machines:</strong> line the pivot point up with your joint (knee for leg machines, shoulder for presses) and set the seat before loading.</li>
          <li><strong>Film a set</strong> from the side now and then — it's the easiest way to check form against the pictures.</li>
          <li><strong>Rest timer:</strong> starts automatically when you tick a set. Use the rest — it's what lets the next set be good.</li>
        </ul>`)}
    `;
  }

  /* ---------- SETTINGS ---------- */
  function viewSettings() {
    const s = state.settings;
    const toggle = (k, label, sub) => `<label class="toggle-row"><input type="checkbox" data-act="set-toggle" data-k="${k}" ${s[k] ? "checked" : ""}><span>${label}${sub ? `<br><span class="muted small">${sub}</span>` : ""}</span></label>`;
    const upcoming = s.oneOffMatches.filter((d) => d >= isoDate(addDays(new Date(), -1))).sort();
    return `
      ${header("Settings", { back: "#/" })}
      <section class="card">
        <div class="field"><label for="nm">Your name</label><input id="nm" type="text" data-act="set-name" value="${esc(s.name)}" placeholder="Optional" autocomplete="given-name"></div>
        <div class="field"><label>Units</label>
          <div class="scale">${["kg", "lb"].map((u) => `<button class="scale-btn ${s.units === u ? "on" : ""}" data-act="set-units" data-v="${u}">${u}</button>`).join("")}</div>
        </div>
        <div class="field"><label>Sessions per week goal</label>
          <div class="scale">${[2, 3, 4].map((n) => `<button class="scale-btn ${s.weeklyGoal === n ? "on" : ""}" data-act="set-goal" data-v="${n}">${n}</button>`).join("")}</div>
        </div>
      </section>

      <section class="card">
        <h3 class="card-title">${icon("ball")} Football</h3>
        <div class="field"><label>Usual match / game days</label>
          <div class="scale">${DOW_ORDER.map((d) => `<button class="scale-btn ${s.matchDays.includes(d) ? "on" : ""}" data-act="set-matchday" data-v="${d}">${DOW[d]}</button>`).join("")}</div>
        </div>
        <div class="field"><label for="om">One-off match date</label>
          <div class="row gap"><input id="om" type="date" class="grow"><button class="btn btn-small" data-act="add-match">${icon("plus")} Add</button></div>
          ${upcoming.length ? `<div class="chips">${upcoming.map((d) => `<button class="chip removable" data-act="remove-match" data-v="${d}">${fmtDate(d + "T12:00", { weekday: "short", day: "numeric", month: "short" })} ${icon("x")}</button>`).join("")}</div>` : ""}
        </div>
      </section>

      <section class="card">
        <h3 class="card-title">${icon("clock")} During workouts</h3>
        ${toggle("autoRest", "Start rest timer when I tick a set")}
        ${toggle("sound", "Beep when rest is over")}
        ${toggle("vibrate", "Vibrate when rest is over", "Android only — iPhones don't allow web apps to vibrate.")}
        ${toggle("wakeLock", "Keep screen on during a session")}
      </section>

      <section class="card">
        <h3 class="card-title">Your data</h3>
        <p class="small">Everything is saved <strong>only on this phone</strong>. Back up now and then (e.g. to Files, iCloud or Google Drive) so you never lose your history.</p>
        <div class="row gap wrap">
          <button class="btn" data-act="export">${icon("download")} Back up</button>
          <label class="btn">${icon("upload")} Restore<input type="file" accept="application/json,.json" data-act="import" hidden></label>
        </div>
        <p class="muted small">${state.sessions.length} sessions saved.</p>
        <button class="btn btn-ghost danger" data-act="reset">${icon("trash")} Erase all data</button>
      </section>

      <section class="card">
        <h3 class="card-title">Install on your phone</h3>
        <p class="small"><strong>iPhone:</strong> open this page in Safari → Share ${icon("share", "inline")} → Add to Home Screen.</p>
        <p class="small"><strong>Android:</strong> open in Chrome → ⋮ menu → Install app / Add to Home screen.</p>
        <p class="muted small">Once installed it works offline at the gym.</p>
      </section>
      <p class="credit">Exercise photos: Free Exercise DB (public domain). Change your program in <span class="mono">data.js</span>.</p>
    `;
  }

  function viewNotFound() {
    return `${header("Not found", { back: "#/" })}<p class="muted">That page doesn't exist.</p>`;
  }

  /* ---------------------------------------------------------
     Router + render
     --------------------------------------------------------- */
  let lastRoute = null;
  function route() {
    const h = location.hash.replace(/^#\/?/, "");
    const [a, b] = h.split("/").map(decodeURIComponent);
    return { a: a || "", b };
  }
  function render() {
    const r = route();
    let html, tab = r.a;
    switch (r.a) {
      case "": tab = "home"; html = viewHome(); break;
      case "train": html = viewTrain(); break;
      case "day": tab = "train"; html = viewDay(r.b); break;
      case "library": html = viewLibrary(); break;
      case "ex": tab = "library"; html = viewExercise(r.b); break;
      case "progress": html = r.b ? viewProgressEx(r.b) : viewProgress(); break;
      case "session": tab = "progress"; html = viewSessionDetail(r.b); break;
      case "guide": html = viewGuide(); break;
      case "settings": tab = "home"; html = viewSettings(); break;
      default: html = viewNotFound();
    }
    const view = $("#view");
    view.innerHTML = html;
    document.querySelectorAll(".nav a").forEach((n) => n.classList.toggle("on", n.dataset.tab === tab));
    $(".nav .nav-train").classList.toggle("live", !!state.active);
    const key = location.hash;
    if (key !== lastRoute) {
      window.scrollTo(0, 0);
      lastRoute = key;
      const cur = $(".stepper .cur");
      if (cur) cur.scrollIntoView({ inline: "center", block: "nearest" });
    }
    tick();
  }
  const rerender = () => {
    const y = window.scrollY;
    render();
    window.scrollTo(0, y);
  };
  window.addEventListener("hashchange", render);

  /* ---------------------------------------------------------
     Events
     --------------------------------------------------------- */
  function goStep(i) {
    const a = state.active;
    a.step = Math.max(0, Math.min(steps().length - 1, i));
    saveActive();
    render();
    window.scrollTo(0, 0);
    const cur = $(".stepper .cur");
    if (cur) cur.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }

  function setValueFromInputs(i, j) {
    const row = document.querySelectorAll(`[data-act="set-in"][data-i="${i}"][data-j="${j}"]`);
    const set = state.active.ex[i].sets[j];
    row.forEach((inp) => {
      const v = inp.value.trim() || inp.placeholder;
      if (inp.dataset.f === "w") set.w = v && v !== "BW" && v !== "–" ? fromDisp(v) : null;
      else set.r = v && isFinite(parseFloat(v)) ? parseFloat(v) : null;
    });
  }

  document.addEventListener("click", async (ev) => {
    const t = ev.target.closest("[data-act]");
    // chart / calendar tooltips
    const tipEl = ev.target.closest("[data-tip]");
    if (tipEl) showTip(tipEl);
    if (!t) return;
    const act = t.dataset.act;
    const a = state.active;

    switch (act) {
      case "start": {
        if (state.active) { location.hash = "#/train"; return; }
        unlockAudio();
        newSession(t.dataset.day);
        location.hash = "#/train";
        render();
        break;
      }
      case "media-cycle": {
        const fig = t.closest(".media");
        const f = fig.dataset.frame;
        fig.dataset.frame = !f ? "a" : f === "a" ? "b" : "a";
        break;
      }
      case "media-frame": {
        const fig = t.closest(".media");
        fig.dataset.frame = fig.dataset.frame === t.dataset.f ? "" : t.dataset.f;
        break;
      }
      case "goto-step": goStep(+t.dataset.i); break;
      case "next-step": goStep(a.step + 1); break;
      case "prev-step": goStep(a.step - 1); break;
      case "checkin": {
        const f = t.dataset.field;
        const v = +t.dataset.v;
        a.checkin[f] = a.checkin[f] === v ? null : v;
        saveActive(); rerender();
        break;
      }
      case "drop-sets": {
        a.ex.forEach((e) => { if (e.sets.length > 1 && !e.sets[e.sets.length - 1].done) e.sets.pop(); });
        saveActive(); toast("One set removed from each exercise."); rerender();
        break;
      }
      case "switch-day": {
        const keep = { checkin: a.checkin, startedAt: a.startedAt };
        newSession(t.dataset.day);
        Object.assign(state.active, keep);
        saveActive(); toast(`Switched to ${dayById(t.dataset.day).label}.`); render();
        break;
      }
      case "tick": {
        const list = a[t.dataset.list];
        list[+t.dataset.i] = !list[+t.dataset.i];
        saveActive(); rerender();
        break;
      }
      case "tick-all": {
        const list = a[t.dataset.list];
        const all = list.every(Boolean);
        list.fill(!all);
        saveActive(); rerender();
        break;
      }
      case "info": {
        openSheet(viewExercise(t.dataset.key, true));
        break;
      }
      case "close-sheet": closeSheet(); break;
      case "close-sheet-nav": closeSheet(); break;
      case "set-done": {
        unlockAudio();
        const i = +t.dataset.i, j = +t.dataset.j;
        const set = a.ex[i].sets[j];
        if (!set.done) {
          setValueFromInputs(i, j);
          set.done = true;
          const prog = dayById(a.dayId).exercises[i];
          if (state.settings.autoRest) startRest(restSeconds(prog.rest), info(a.ex[i].key, a.ex[i].name).name);
          // carry weight forward to the next empty set
          const nxt = a.ex[i].sets[j + 1];
          if (nxt && !nxt.done && nxt.w == null && set.w != null) nxt.w = set.w;
        } else {
          set.done = false;
        }
        saveActive(); rerender();
        if (a.ex[i].sets.every((s) => s.done)) toast("Exercise done — tap Next when you're ready.");
        break;
      }
      case "add-set": {
        const sets = a.ex[+t.dataset.i].sets;
        const lastSet = sets[sets.length - 1];
        sets.push({ w: lastSet ? lastSet.w : null, r: null, done: false });
        saveActive(); rerender();
        break;
      }
      case "remove-set": {
        a.ex[+t.dataset.i].sets.pop();
        saveActive(); rerender();
        break;
      }
      case "rest-now": {
        unlockAudio();
        const prog = dayById(a.dayId).exercises[+t.dataset.i];
        startRest(restSeconds(prog.rest), info(a.ex[+t.dataset.i].key).name);
        break;
      }
      case "swap-menu": {
        const i = +t.dataset.i;
        const e = a.ex[i];
        const origL = info(e.orig);
        const opts = [e.orig, ...(origL.swaps || [])].filter((k) => LIBRARY[k]);
        openSheet(`
          <div class="sheet-title"><span class="eyebrow">Swap exercise</span><h2>${esc(origL.name)}</h2></div>
          <p class="muted small">Same job, kinder to the hip or easier to set up. Your sets carry over.</p>
          <div class="list">${opts.map((k) => `
            <button class="ex-row ${k === e.key ? "is-current" : ""}" data-act="do-swap" data-i="${i}" data-key="${k}">
              ${media(k, "thumb")}
              <div class="ex-row-text"><strong>${esc(LIBRARY[k].name)}${k === e.orig ? " <span class='muted small'>(original)</span>" : ""}</strong>
              <span class="muted small">${esc(LIBRARY[k].forYou || "")}</span></div>
              ${k === e.key ? icon("check", "chev") : ""}
            </button>`).join("")}</div>`);
        break;
      }
      case "do-swap": {
        const i = +t.dataset.i;
        a.ex[i].key = t.dataset.key;
        saveActive(); closeSheet(); rerender();
        break;
      }
      case "unswap": {
        const i = +t.dataset.i;
        a.ex[i].key = a.ex[i].orig;
        saveActive(); rerender();
        break;
      }
      case "post-pain": {
        const v = +t.dataset.v;
        a.postPain = a.postPain === v ? null : v;
        saveActive(); rerender();
        break;
      }
      case "finish": {
        const rec = finishSession();
        toast("Session saved. Well done!");
        location.hash = `#/session/${rec.id}`;
        break;
      }
      case "discard":
      case "session-menu": {
        if (act === "session-menu" && a.step === steps().length - 1) { /* on finish screen, same as discard */ }
        openSheet(`
          <div class="sheet-title"><h2>Leave this session?</h2></div>
          <p class="muted">Your progress is saved — you can come back to it any time.</p>
          <div class="stack">
            <button class="btn btn-primary block" data-act="close-sheet-home">Keep it & go home</button>
            <button class="btn block" data-act="goto-finish">Finish & save now</button>
            <button class="btn btn-ghost block danger" data-act="discard-confirm">${icon("trash")} Discard session</button>
          </div>`);
        break;
      }
      case "close-sheet-home": closeSheet(); location.hash = "#/"; break;
      case "goto-finish": closeSheet(); goStep(steps().length - 1); break;
      case "discard-confirm": {
        state.active = null; saveActive(); stopRest(true); keepAwake(false); closeSheet();
        toast("Session discarded."); location.hash = "#/"; render();
        break;
      }
      case "rest-skip": stopRest(); break;
      case "rest-plus": if (a && a.rest) { a.rest.endsAt += 15000; a.rest.total += 15; saveActive(); renderRest(); } break;
      case "rest-minus": if (a && a.rest) { a.rest.endsAt -= 15000; saveActive(); renderRest(); } break;
      case "lib-filter": libFilter = t.dataset.f; rerender(); break;
      case "dismiss-install": state.settings.installDismissed = true; saveSettings(); rerender(); break;
      case "match-tomorrow": {
        const d = isoDate(addDays(new Date(), 1));
        if (!state.settings.oneOffMatches.includes(d)) state.settings.oneOffMatches.push(d);
        saveSettings(); toast("Got it — tomorrow is a match day."); rerender();
        break;
      }
      case "set-units": state.settings.units = t.dataset.v; saveSettings(); rerender(); break;
      case "set-goal": state.settings.weeklyGoal = +t.dataset.v; saveSettings(); rerender(); break;
      case "set-matchday": {
        const v = +t.dataset.v;
        const m = state.settings.matchDays;
        state.settings.matchDays = m.includes(v) ? m.filter((x) => x !== v) : [...m, v];
        saveSettings(); rerender();
        break;
      }
      case "add-match": {
        const v = $("#om").value;
        if (!v) { toast("Pick a date first."); return; }
        if (!state.settings.oneOffMatches.includes(v)) state.settings.oneOffMatches.push(v);
        saveSettings(); rerender();
        break;
      }
      case "remove-match": {
        state.settings.oneOffMatches = state.settings.oneOffMatches.filter((x) => x !== t.dataset.v);
        saveSettings(); rerender();
        break;
      }
      case "export": exportData(); break;
      case "reset": {
        if (confirm("Erase ALL sessions and settings on this phone? This can't be undone. (Back up first if unsure.)")) {
          localStorage.removeItem("gt.sessions"); localStorage.removeItem("gt.active"); localStorage.removeItem("gt.settings");
          state.sessions = []; state.active = null; state.settings = { ...DEFAULTS };
          stopRest(true); toast("All data erased."); location.hash = "#/"; render();
        }
        break;
      }
      case "delete-session": {
        if (confirm("Delete this session from your history?")) {
          state.sessions = state.sessions.filter((x) => x.id !== t.dataset.id);
          saveSessions(); toast("Session deleted."); location.hash = "#/progress";
        }
        break;
      }
    }
  });

  document.addEventListener("input", (ev) => {
    const t = ev.target;
    const act = t.dataset && t.dataset.act;
    const a = state.active;
    if (act === "set-in" && a) {
      const set = a.ex[+t.dataset.i].sets[+t.dataset.j];
      const v = t.value.trim();
      if (t.dataset.f === "w") set.w = v ? fromDisp(v) : null;
      else set.r = v && isFinite(parseFloat(v)) ? parseFloat(v) : null;
      saveActive();
    } else if (act === "notes" && a) {
      a.notes = t.value; saveActive();
    } else if (act === "lib-search") {
      libQuery = t.value;
      $("#lib-grid").innerHTML = libraryGrid();
    } else if (act === "set-name") {
      state.settings.name = t.value.trim(); saveSettings();
    }
  });

  document.addEventListener("change", (ev) => {
    const t = ev.target;
    const act = t.dataset && t.dataset.act;
    if (act === "checkin-nerve" && state.active) { state.active.checkin.nerve = t.checked; saveActive(); rerender(); }
    else if (act === "checkin-match" && state.active) { state.active.checkin.match = t.checked; saveActive(); rerender(); }
    else if (act === "set-toggle") {
      state.settings[t.dataset.k] = t.checked; saveSettings();
      if (t.dataset.k === "wakeLock") keepAwake(t.checked && !!state.active);
    } else if (act === "import") importData(t.files[0]);
  });

  // Enter in a set input → jump to reps / tick the set
  document.addEventListener("keydown", (ev) => {
    const t = ev.target;
    if (ev.key !== "Enter" || !t.dataset || t.dataset.act !== "set-in") return;
    ev.preventDefault();
    if (t.dataset.f === "w") {
      const r = document.querySelector(`[data-act="set-in"][data-i="${t.dataset.i}"][data-j="${t.dataset.j}"][data-f="r"]`);
      if (r) r.focus();
    } else {
      t.blur();
      const btn = document.querySelector(`[data-act="set-done"][data-i="${t.dataset.i}"][data-j="${t.dataset.j}"]`);
      if (btn && !btn.classList.contains("on")) btn.click();
    }
  });

  $("#sheet").addEventListener("click", (ev) => { if (ev.target.id === "sheet" || ev.target.closest(".sheet-close")) closeSheet(); });
  document.addEventListener("keydown", (ev) => { if (ev.key === "Escape" && !$("#sheet").hidden) closeSheet(); });

  function showTip(el) {
    const wrap = el.closest(".chart, .cal-wrap");
    if (!wrap) return;
    const tip = wrap.querySelector(".tooltip");
    const r = el.getBoundingClientRect();
    const wr = wrap.getBoundingClientRect();
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    const x = Math.min(Math.max(r.left + r.width / 2 - wr.left, 60), wr.width - 60);
    tip.style.left = `${x}px`;
    tip.style.top = `${r.top - wr.top - 8}px`;
  }
  document.addEventListener("pointerover", (ev) => {
    if (ev.pointerType !== "mouse") return;
    const el = ev.target.closest("[data-tip]");
    if (el) showTip(el);
  });
  document.addEventListener("pointerout", (ev) => {
    const el = ev.target.closest("[data-tip]");
    if (el && ev.pointerType === "mouse") { const tip = el.closest(".chart, .cal-wrap")?.querySelector(".tooltip"); if (tip) tip.hidden = true; }
  });
  document.addEventListener("focusin", (ev) => { const el = ev.target.closest && ev.target.closest("[data-tip]"); if (el) showTip(el); });

  /* ---------------------------------------------------------
     Backup / restore
     --------------------------------------------------------- */
  async function exportData() {
    const data = JSON.stringify({ app: "gym-tracker", version: 1, exportedAt: new Date().toISOString(), settings: state.settings, sessions: state.sessions }, null, 2);
    const name = `gym-tracker-backup-${isoDate()}.json`;
    const file = new File([data], name, { type: "application/json" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: "Gym Tracker backup" });
        return;
      }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url; link.download = name;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast("Backup saved.");
  }

  function importData(file) {
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const d = JSON.parse(rd.result);
        if (!d || d.app !== "gym-tracker" || !Array.isArray(d.sessions)) throw new Error("bad file");
        const ids = new Set(state.sessions.map((s) => s.id));
        const incoming = d.sessions.filter((s) => s && s.id && !ids.has(s.id) && Array.isArray(s.ex));
        state.sessions.push(...incoming);
        if (d.settings) state.settings = { ...DEFAULTS, ...d.settings };
        saveSessions(); saveSettings();
        toast(`Restored ${incoming.length} session${incoming.length === 1 ? "" : "s"}.`);
        render();
      } catch {
        toast("That file isn't a Gym Tracker backup.");
      }
    };
    rd.readAsText(file);
  }

  /* ---------------------------------------------------------
     Boot
     --------------------------------------------------------- */
  if (state.active) keepAwake(true);
  render();

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
