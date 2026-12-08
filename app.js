/* Habitly v1.1 — Body & Word. Plain JS, no build step. All data stays on this device in localStorage ("habitly_v1"). */
(function () {
  "use strict";

  const APP_VERSION = "1.1.0";
  const KEY = "habitly_v1";
  const BIBLEY = "https://olivercraftboycompany-design.github.io/Bibley-/";
  const KG_PER_LB = 0.45359237;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------------- habits ---------------- */
  const HABITS = [
    { id: "word", name: "Word", color: "--word" },
    { id: "workout", name: "Workout", color: "--workout" },
    { id: "water", name: "Water", color: "--water" },
    { id: "sleep", name: "Sleep", color: "--sleep" },
    { id: "steps", name: "Steps", color: "--steps" },
    { id: "weight", name: "Weigh-in", color: "--weight" }
  ];
  const BODY = ["workout", "water", "sleep", "steps"];
  const WORKOUT_TYPES = ["Walk", "Run", "Strength", "Cycling", "HIIT", "Yoga / Stretch", "Swim", "Sports", "Other"];

  const ICONS = {
    word: '<svg viewBox="0 0 24 24"><path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="2"/></svg>',
    workout: '<svg viewBox="0 0 24 24"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    water: '<svg viewBox="0 0 24 24"><path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    sleep: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    steps: '<svg viewBox="0 0 24 24"><path d="M8 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM16 9c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM6 16h4v2.5a2 2 0 0 1-4 0zM14 22h4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    weight: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8.5 10a5 5 0 0 1 7 0L12 12.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    flame: '<svg viewBox="0 0 24 24"><path d="M12 2c1 3.5-1.5 5-1.5 8 0 1.4 1 2.5 2.2 2.5 1.5 0 2.3-1.3 2.3-3 2 1.6 3 4 3 6.2A6 6 0 0 1 12 22a6 6 0 0 1-6-6.3C6 10 12 7.5 12 2z" fill="currentColor"/></svg>',
    check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    glass: '<svg viewBox="0 0 20 24"><path d="M3 3h14l-1.6 17.2a2 2 0 0 1-2 1.8H6.6a2 2 0 0 1-2-1.8z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    glassFull: '<svg viewBox="0 0 20 24"><path d="M3 3h14l-1.6 17.2a2 2 0 0 1-2 1.8H6.6a2 2 0 0 1-2-1.8z" fill="currentColor"/></svg>',
    left: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    right: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    dl: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------------- dates (local calendar days) ---------------- */
  const pad = n => String(n).padStart(2, "0");
  const keyOf = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
  const todayKey = () => keyOf(new Date());
  const fmtDay = (k, opt) => parseKey(k).toLocaleDateString(undefined, opt || { weekday: "long", month: "short", day: "numeric" });
  const weekStart = k => { const d = parseKey(k); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return keyOf(d); }; // Monday

  /* ---------------- state ---------------- */
  const DEFAULTS = {
    goals: { workout: 30, water: 8, sleep: 8, steps: 8000, targetWeight: null },
    unit: "lb",
    theme: "dark",
    comboThreshold: 70
  };
  let S = load();
  let viewDay = todayKey();
  let histWeek = weekStart(todayKey());

  function blankDay() { return { workouts: [], water: 0, sleep: null, steps: null, weight: null, word: false, wordRef: "" }; }
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { s = null; }
    return normalize(s);
  }
  function normalize(s) {
    s = s && typeof s === "object" ? s : {};
    const set = Object.assign({}, DEFAULTS, s.settings || {});
    set.goals = Object.assign({}, DEFAULTS.goals, (s.settings && s.settings.goals) || {});
    if (set.unit !== "kg") set.unit = "lb";
    if (set.theme !== "light") set.theme = "dark";
    const days = {};
    const src = s.days && typeof s.days === "object" ? s.days : {};
    Object.keys(src).forEach(k => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      const d = Object.assign(blankDay(), src[k] || {});
      d.workouts = Array.isArray(d.workouts) ? d.workouts.filter(w => w && +w.min > 0).map(w => ({ type: String(w.type || "Other"), min: +w.min, t: w.t || 0 })) : [];
      d.water = Math.max(0, +d.water || 0);
      ["sleep", "steps", "weight"].forEach(f => { d[f] = d[f] == null || d[f] === "" || isNaN(+d[f]) ? null : +d[f]; });
      d.word = !!d.word; d.wordRef = String(d.wordRef || "");
      days[k] = d;
    });
    return { version: 1, settings: set, days };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast("Couldn't save — storage is full"); }
  }
  const day = k => S.days[k] || blankDay();
  function edit(k, fn) { const d = S.days[k] || (S.days[k] = blankDay()); fn(d); save(); renderAll(); }

  /* ---------------- progress / score / streaks ---------------- */
  const workoutMin = d => d.workouts.reduce((a, w) => a + w.min, 0);
  function pct(id, d) {
    const g = S.settings.goals;
    switch (id) {
      case "word": return d.word ? 1 : 0;
      case "workout": return Math.min(1, workoutMin(d) / Math.max(1, g.workout));
      case "water": return Math.min(1, d.water / Math.max(1, g.water));
      case "sleep": return d.sleep == null ? 0 : Math.min(1, d.sleep / Math.max(0.5, g.sleep));
      case "steps": return d.steps == null ? 0 : Math.min(1, d.steps / Math.max(1, g.steps));
      case "weight": return d.weight != null ? 1 : 0;
    }
    return 0;
  }
  const met = (id, d) => pct(id, d) >= 1;
  const bodyPct = d => BODY.reduce((a, id) => a + pct(id, d), 0) / BODY.length;
  // Daily score: body habits (workout, water, sleep, steps) count 60%, the Word counts 40%.
  const score = d => Math.round(bodyPct(d) * 60 + pct("word", d) * 40);
  const comboMet = d => score(d) >= S.settings.comboThreshold;
  const hasData = d => d.word || d.water > 0 || d.workouts.length || d.sleep != null || d.steps != null || d.weight != null;

  function streak(test) {
    const t = todayKey();
    let k = test(day(t)) ? t : addDays(t, -1); // today not done yet doesn't break the streak
    let n = 0;
    while (test(day(k))) { n++; k = addDays(k, -1); if (n > 5000) break; }
    const keys = Object.keys(S.days).sort();
    let best = 0, run = 0, prev = null;
    keys.forEach(kk => {
      if (test(S.days[kk])) { run = prev && addDays(prev, 1) === kk ? run + 1 : 1; prev = kk; best = Math.max(best, run); }
      else { run = 0; prev = null; }
    });
    return { cur: n, best: Math.max(best, n) };
  }
  const habitStreak = id => streak(d => met(id, d));
  const comboStreak = () => streak(comboMet);

  /* ---------------- units ---------------- */
  const toDisp = kg => S.settings.unit === "kg" ? kg : kg / KG_PER_LB;
  const fromDisp = v => S.settings.unit === "kg" ? v : v * KG_PER_LB;
  const wfmt = kg => kg == null ? "—" : (Math.round(toDisp(kg) * 10) / 10).toFixed(1);

  /* ---------------- small UI helpers ---------------- */
  function ring(size, stroke, segs, trackVar) {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r;
    let off = 0, arcs = "";
    segs.forEach(s => {
      const len = Math.max(0, Math.min(1, s.v)) * c * (s.span || 1);
      if (len > 0.5) arcs += `<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(${s.color})" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${len} ${c}" stroke-dashoffset="${-off}" transform="rotate(-90 ${size / 2} ${size / 2})" style="transition:stroke-dasharray .4s"/>`;
      off += c * (s.span || 1);
    });
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(${trackVar || "--track"})" stroke-width="${stroke}"/>${arcs}</svg>`;
  }
  const miniStreak = n => n > 0 ? `<span class="mini-streak">${ICONS.flame}${n}</span>` : `<span class="tiny">no streak</span>`;
  const ico = id => `<span class="ico" style="background:var(--${id}-tint);color:var(--${id})">${ICONS[id]}</span>`;
  const bar = (v, color) => `<div class="bar"><i style="width:${Math.round(Math.min(1, v) * 100)}%;background:var(${color})"></i></div>`;
  const fmtNum = n => Number(n).toLocaleString();

  let toastT = 0;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2000);
  }
  function buzz() { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} }
  function confirmBox(title, body, okText) {
    return new Promise(res => {
      const m = $("#modal"); $("#modalTitle").textContent = title; $("#modalBody").textContent = body; $("#modalOk").textContent = okText || "OK";
      m.hidden = false;
      const done = v => { m.hidden = true; $("#modalOk").onclick = $("#modalCancel").onclick = null; res(v); };
      $("#modalOk").onclick = () => done(true); $("#modalCancel").onclick = () => done(false);
    });
  }

  /* ---------------- verse of the day ---------------- */
  function verseFor(k) {
    const V = window.HABITLY_VERSES || [];
    if (!V.length) return null;
    const d = parseKey(k), start = new Date(d.getFullYear(), 0, 1, 12);
    const doy = Math.round((d - start) / 864e5);
    return V[(doy + d.getFullYear()) % V.length];
  }
  const bibleyVerse = ref => BIBLEY + "?verse=" + encodeURIComponent(ref) + "&from=habitly";
  const bibleyContinue = BIBLEY + "?source=habitly#continue";

  /* ================= TODAY ================= */
  function renderToday() {
    const k = viewDay, d = day(k), g = S.settings.goals, t = todayKey();
    const isToday = k === t;
    const sc = score(d), bp = bodyPct(d), wp = pct("word", d), cs = comboStreak();
    const v = verseFor(k);
    const st = {}; HABITS.forEach(h => st[h.id] = habitStreak(h.id).cur);
    const wm = workoutMin(d);
    const lastW = lastWeight(k);
    const msg = sc >= 100 ? "Full day — body and soul. Well done, faithful one."
      : sc >= S.settings.comboThreshold ? "Streak day secured. Keep going if you can."
      : !d.word ? "Start with the Word — it's 40% of today's score."
      : `${S.settings.comboThreshold - sc}% more to keep your combined streak.`;

    $("#view-today").innerHTML = `
      <div class="dayswitch">
        <button id="dayPrev" aria-label="Previous day">${ICONS.left}</button>
        <div class="label"><b>${isToday ? "Today" : k === addDays(t, -1) ? "Yesterday" : esc(fmtDay(k, { weekday: "long" }))}</b><span>${esc(fmtDay(k, { month: "long", day: "numeric", year: "numeric" }))}</span></div>
        <button id="dayNext" aria-label="Next day" ${isToday ? "disabled" : ""}>${ICONS.right}</button>
      </div>

      <div class="card hero" id="scoreCard">
        <div class="hero-ring">${ring(220, 14, [{ v: bp, color: "--workout", span: 0.6 }, { v: wp, color: "--word", span: 0.4 }])}
          <button class="hero-btn" id="heroBtn" aria-haspopup="dialog" aria-label="Daily score ${sc}. Open quick log">
            <b id="scoreVal">${sc}</b><small>DAILY SCORE</small>
            <span class="tap">${ICONS.plus}Quick log</span>
          </button>
        </div>
        <div class="hero-pills">
          <span class="pill"><i style="background:var(--workout)"></i>Body <span>${Math.round(bp * 100)}%</span></span>
          <span class="pill"><i style="background:var(--word)"></i>Word <span>${wp ? "Done" : "Not yet"}</span></span>
          <span class="pill" title="Best ${cs.best} · counts days scoring ${S.settings.comboThreshold}+"><i style="background:var(--steps)"></i>Streak <span>${cs.cur} day${cs.cur === 1 ? "" : "s"}</span></span>
        </div>
        <div class="score-msg">${esc(msg)}</div>
      </div>

      <div class="card word-card" id="wordCard">
        <div class="card-head"><div class="left">${ico("word")}<h2>The Word</h2></div>${miniStreak(st.word)}</div>
        <div class="word-row">
          <div class="ring-wrap">${ring(64, 8, [{ v: wp, color: "--word" }])}<div class="center"><b>${d.word ? "1/1" : "0/1"}</b></div></div>
          <div class="word-main">
            <button class="check-btn ${d.word ? "done" : ""}" id="wordToggle" aria-pressed="${d.word}">
              <span class="box">${ICONS.check}</span><span>${d.word ? "Read today ✓" : "Mark today's reading done"}</span>
            </button>
          </div>
        </div>
        <input type="text" id="wordRef" placeholder="What did you read? e.g. John 15" value="${esc(d.wordRef)}" maxlength="80" aria-label="Passage read" style="margin-top:10px" />
        <div class="word-actions">
          <a class="btn word grow" id="openBibley" href="${bibleyContinue}" target="_blank" rel="noopener">${ICONS.ext}Open in Bibley</a>
        </div>
      </div>

      ${v ? `<div class="card verse-card" id="verseCard">
        <div class="theme">Verse of the day · ${esc(v.theme)}</div>
        <blockquote>${esc(v.text)}</blockquote>
        <cite>${esc(v.ref)} <span class="tiny">WEB</span></cite>
        <p class="reflect">${esc(v.note)}</p>
        <div class="foot"><span class="tiny">Reflection by Habitly</span><a class="btn small ghost" href="${bibleyVerse(v.go)}" target="_blank" rel="noopener">${ICONS.ext}Read in Bibley</a></div>
      </div>` : ""}

      <div class="section-title">Body</div>

      <div class="card" id="workoutCard">
        <div class="card-head"><div class="left">${ico("workout")}<div><h2>Workout</h2><div class="tiny">Goal ${g.workout} min</div></div></div>${miniStreak(st.workout)}</div>
        <div class="big-num">${wm}<small> / ${g.workout} min</small></div>
        ${bar(pct("workout", d), "--workout")}
        <div class="row" style="margin-top:12px">
          <select id="wType" class="grow" aria-label="Workout type">${WORKOUT_TYPES.map(x => `<option ${x === (S.settings.lastType || "Walk") ? "selected" : ""}>${x}</option>`).join("")}</select>
          <input type="number" id="wMin" inputmode="numeric" min="1" max="600" placeholder="min" aria-label="Minutes" style="width:84px" />
          <button class="btn workout" id="wAdd">Add</button>
        </div>
        <div class="chips">${[15, 20, 30, 45, 60].map(m => `<button class="chip" data-wquick="${m}">${m} min</button>`).join("")}</div>
        ${d.workouts.length ? `<ul class="list">${d.workouts.map((w, i) => `<li><span><b>${esc(w.type)}</b> · ${w.min} min</span><button data-wdel="${i}" aria-label="Remove ${esc(w.type)}">×</button></li>`).join("")}</ul>` : ""}
      </div>

      <div class="card" id="waterCard">
        <div class="card-head"><div class="left">${ico("water")}<div><h2>Water</h2><div class="tiny">Tap a glass · goal ${g.water}</div></div></div>${miniStreak(st.water)}</div>
        <div class="big-num">${d.water}<small> / ${g.water} glasses</small></div>
        <div class="glasses">${Array.from({ length: Math.max(g.water, d.water) + (d.water >= g.water ? 1 : 0) }, (_, i) =>
          `<button class="glass ${i < d.water ? "full" : ""} ${i >= g.water ? "extra" : ""}" data-glass="${i}" aria-label="Glass ${i + 1}">${i < d.water ? ICONS.glassFull : ICONS.glass}</button>`).join("")}</div>
        <div class="row" style="margin-top:8px"><button class="btn ghost small" id="waterMinus">− 1</button><span class="grow"></span><button class="btn water small" id="waterPlus">+ 1 glass</button></div>
      </div>

      <div class="card" id="sleepCard">
        <div class="card-head"><div class="left">${ico("sleep")}<div><h2>Sleep</h2><div class="tiny">Last night · goal ${g.sleep} h</div></div></div>${miniStreak(st.sleep)}</div>
        <div class="stepper">
          <button class="btn ghost round" id="sleepMinus" aria-label="Less sleep">−</button>
          <div class="val"><div class="big-num">${d.sleep == null ? "—" : d.sleep}<small> h</small></div></div>
          <button class="btn sleep round" id="sleepPlus" aria-label="More sleep">+</button>
        </div>
        ${bar(pct("sleep", d), "--sleep")}
        <div class="chips">${[6, 7, 7.5, 8, 9].map(h => `<button class="chip" data-sleep="${h}">${h} h</button>`).join("")}</div>
      </div>

      <div class="card" id="stepsCard">
        <div class="card-head"><div class="left">${ico("steps")}<div><h2>Steps</h2><div class="tiny">Goal ${fmtNum(g.steps)}</div></div></div>${miniStreak(st.steps)}</div>
        <div class="big-num">${d.steps == null ? "—" : fmtNum(d.steps)}<small> / ${fmtNum(g.steps)}</small></div>
        ${bar(pct("steps", d), "--steps")}
        <div class="row" style="margin-top:12px">
          <input type="number" id="stepsIn" inputmode="numeric" min="0" max="200000" placeholder="Total steps today" aria-label="Steps" class="grow" />
          <button class="btn steps" id="stepsSet">Save</button>
        </div>
        <div class="chips">${[500, 1000, 2500].map(n => `<button class="chip" data-steps="${n}">+${fmtNum(n)}</button>`).join("")}</div>
      </div>

      <div class="card" id="weightCard">
        <div class="card-head"><div class="left">${ico("weight")}<div><h2>Weight</h2><div class="tiny">${g.targetWeight ? "Target " + wfmt(g.targetWeight) + " " + S.settings.unit : "Optional daily weigh-in"}</div></div></div>${miniStreak(st.weight)}</div>
        <div class="big-num">${wfmt(d.weight)}<small> ${S.settings.unit}</small></div>
        <div class="tiny">${weightNote(d, lastW)}</div>
        <div class="row" style="margin-top:12px">
          <input type="number" id="weightIn" inputmode="decimal" step="0.1" min="0" placeholder="Weight in ${S.settings.unit}" aria-label="Weight" class="grow" />
          <button class="btn weight" id="weightSet">Log</button>
          ${d.weight != null ? `<button class="btn ghost round" id="weightDel" aria-label="Clear weight">×</button>` : ""}
        </div>
      </div>
      <p class="about">Daily score = body 60% (workout, water, sleep, steps) + Word 40%.</p>
    `;
    bindToday();
  }
  function lastWeight(before) {
    const ks = Object.keys(S.days).filter(x => x < before && S.days[x].weight != null).sort();
    return ks.length ? { k: ks[ks.length - 1], kg: S.days[ks[ks.length - 1]].weight } : null;
  }
  function weightNote(d, last) {
    if (d.weight == null) return last ? `Last: ${wfmt(last.kg)} ${S.settings.unit} on ${esc(fmtDay(last.k, { month: "short", day: "numeric" }))}` : "No weigh-ins yet";
    if (!last) return "First weigh-in logged";
    const diff = toDisp(d.weight) - toDisp(last.kg);
    const s = (Math.round(diff * 10) / 10).toFixed(1);
    return `${diff > 0 ? "+" : ""}${s} ${S.settings.unit} since ${esc(fmtDay(last.k, { month: "short", day: "numeric" }))}`;
  }

  function bindToday() {
    const k = viewDay;
    $("#dayPrev").onclick = () => { viewDay = addDays(viewDay, -1); renderToday(); };
    $("#dayNext").onclick = () => { if (viewDay < todayKey()) { viewDay = addDays(viewDay, 1); renderToday(); } };
    $("#heroBtn").onclick = () => { buzz(); openQuick(); };
    $("#wordToggle").onclick = () => { buzz(); edit(k, d => { d.word = !d.word; }); toast(day(k).word ? "Word ✓ — time well spent" : "Reading unchecked"); };
    $("#wordRef").onchange = e => edit(k, d => { d.wordRef = e.target.value.trim().slice(0, 80); });
    const addW = m => {
      m = Math.round(+m);
      if (!(m > 0 && m <= 600)) { toast("Enter minutes (1–600)"); return; }
      const type = $("#wType").value; S.settings.lastType = type; buzz();
      edit(k, d => d.workouts.push({ type, min: m, t: Date.now() })); toast(`${type} · ${m} min logged`);
    };
    $("#wAdd").onclick = () => addW($("#wMin").value);
    $("#wMin").onkeydown = e => { if (e.key === "Enter") addW(e.target.value); };
    document.querySelectorAll("[data-wquick]").forEach(b => b.onclick = () => addW(b.dataset.wquick));
    document.querySelectorAll("[data-wdel]").forEach(b => b.onclick = () => edit(k, d => d.workouts.splice(+b.dataset.wdel, 1)));
    document.querySelectorAll("[data-glass]").forEach(b => b.onclick = () => {
      const i = +b.dataset.glass; buzz();
      edit(k, d => { d.water = d.water === i + 1 ? i : i + 1; });
    });
    $("#waterPlus").onclick = () => { buzz(); edit(k, d => { d.water = Math.min(40, d.water + 1); }); };
    $("#waterMinus").onclick = () => edit(k, d => { d.water = Math.max(0, d.water - 1); });
    const setSleep = h => edit(k, d => { d.sleep = Math.max(0, Math.min(16, Math.round(h * 2) / 2)); });
    $("#sleepPlus").onclick = () => setSleep((day(k).sleep == null ? S.settings.goals.sleep - 0.5 : day(k).sleep) + 0.5);
    $("#sleepMinus").onclick = () => { const s = day(k).sleep; if (s == null) return; s <= 0 ? edit(k, d => { d.sleep = null; }) : setSleep(s - 0.5); };
    document.querySelectorAll("[data-sleep]").forEach(b => b.onclick = () => { buzz(); setSleep(+b.dataset.sleep); });
    const setSteps = () => {
      const n = Math.round(+$("#stepsIn").value);
      if (!($("#stepsIn").value !== "" && n >= 0 && n <= 200000)) { toast("Enter your step count"); return; }
      buzz(); edit(k, d => { d.steps = n; }); toast(fmtNum(n) + " steps saved");
    };
    $("#stepsSet").onclick = setSteps;
    $("#stepsIn").onkeydown = e => { if (e.key === "Enter") setSteps(); };
    document.querySelectorAll("[data-steps]").forEach(b => b.onclick = () => { buzz(); edit(k, d => { d.steps = Math.min(200000, (d.steps || 0) + +b.dataset.steps); }); });
    const setWeight = () => {
      const v = +$("#weightIn").value;
      const kg = fromDisp(v);
      if (!(v > 0 && kg >= 20 && kg <= 400)) { toast("Enter a weight in " + S.settings.unit); return; }
      buzz(); edit(k, d => { d.weight = Math.round(kg * 1000) / 1000; }); toast("Weight logged");
    };
    $("#weightSet").onclick = setWeight;
    $("#weightIn").onkeydown = e => { if (e.key === "Enter") setWeight(); };
    if ($("#weightDel")) $("#weightDel").onclick = () => edit(k, d => { d.weight = null; });
  }

  /* ================= QUICK LOG (hero button) ================= */
  const quickOpen = () => !$("#quickSheet").hidden;
  function openQuick() { $("#quickSheet").hidden = false; renderQuick(); const f = $("#quickSheet .q-row .btn"); if (f) f.focus({ preventScroll: true }); }
  function closeQuick() { if (!quickOpen()) return false; $("#quickSheet").hidden = true; const h = $("#heroBtn"); if (h) h.focus({ preventScroll: true }); return true; }
  function renderQuick() {
    if (!quickOpen()) return;
    const k = viewDay, d = day(k), g = S.settings.goals, wm = workoutMin(d);
    const type = S.settings.lastType || "Walk";
    const rows = [
      { id: "word", name: "The Word", status: d.word ? "Read today" : "Today's reading", btn: d.word ? "Undo" : "Mark read", cls: d.word ? "ghost" : "primary" },
      { id: "water", name: "Water", status: `${d.water} / ${g.water} glasses`, btn: "+1 glass", cls: "water" },
      { id: "workout", name: "Workout", status: `${wm} / ${g.workout} min`, btn: "+15 min", cls: "workout", sub: type },
      { id: "sleep", name: "Sleep", status: d.sleep == null ? "Not logged" : `${d.sleep} / ${g.sleep} h`, btn: d.sleep == null ? `${g.sleep} h` : "+½ h", cls: "sleep" },
      { id: "steps", name: "Steps", status: d.steps == null ? "Not logged" : `${fmtNum(d.steps)} / ${fmtNum(g.steps)}`, btn: "+1,000", cls: "steps" },
      { id: "weight", name: "Weight", status: d.weight == null ? "Optional" : `${wfmt(d.weight)} ${S.settings.unit}`, btn: d.weight == null ? "Enter" : "Edit", cls: "ghost" }
    ];
    $("#quickDay").textContent = k === todayKey() ? "Today" : fmtDay(k, { weekday: "short", month: "short", day: "numeric" });
    $("#quickScore").textContent = "Score " + score(d);
    $("#quickList").innerHTML = rows.map(r => `<div class="q-row">${ico(r.id)}<div class="q-main"><b>${r.name}${met(r.id, d) ? ' <span class="q-done" aria-label="goal met">✓</span>' : ""}</b><span>${esc(r.status)}${r.sub ? " · " + esc(r.sub) : ""}</span></div><button class="btn small ${r.cls}" data-quick="${r.id}">${esc(r.btn)}</button></div>`).join("");
    document.querySelectorAll("[data-quick]").forEach(b => b.onclick = () => quickAct(b.dataset.quick));
  }
  function quickAct(id) {
    const k = viewDay; buzz();
    if (id === "word") { edit(k, d => { d.word = !d.word; }); toast(day(k).word ? "Word ✓ — time well spent" : "Reading unchecked"); }
    else if (id === "water") { edit(k, d => { d.water = Math.min(40, d.water + 1); }); }
    else if (id === "workout") { const type = S.settings.lastType || "Walk"; edit(k, d => d.workouts.push({ type, min: 15, t: Date.now() })); toast(`${type} · 15 min logged`); }
    else if (id === "sleep") { edit(k, d => { d.sleep = d.sleep == null ? S.settings.goals.sleep : Math.min(16, d.sleep + 0.5); }); }
    else if (id === "steps") { edit(k, d => { d.steps = Math.min(200000, (d.steps || 0) + 1000); }); }
    else if (id === "weight") {
      closeQuick();
      const c = $("#weightCard"); if (c) { c.scrollIntoView({ block: "center" }); c.classList.add("flash"); setTimeout(() => { const i = $("#weightIn"); if (i) i.focus({ preventScroll: true }); }, 250); }
    }
  }
  $("#quickDone").onclick = closeQuick;
  $("#quickBackdrop").onclick = closeQuick;
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeQuick(); });

  /* ================= HISTORY ================= */
  function renderHistory() {
    const t = todayKey(), ws = histWeek;
    const keys = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
    const isCur = ws === weekStart(t);
    const end = keys[6];
    const label = isCur ? "This week" : ws === addDays(weekStart(t), -7) ? "Last week" : fmtDay(ws, { month: "short", day: "numeric" }) + " – " + fmtDay(end, { month: "short", day: "numeric" });
    const ds = keys.map(day);
    const inRange = keys.map(k => k <= t);
    const tracked = ds.filter((d, i) => inRange[i] && hasData(d));
    const avg = (arr, f) => { const v = arr.map(f).filter(x => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const totalMin = ds.reduce((a, d) => a + workoutMin(d), 0);
    const avgSleep = avg(ds, d => d.sleep);
    const avgWater = avg(tracked, d => d.water);
    const totalSteps = ds.reduce((a, d) => a + (d.steps || 0), 0);
    const wordDays = ds.filter(d => d.word).length;
    const avgScore = avg(ds.filter((d, i) => inRange[i] && (hasData(d) || keys[i] < t)), score);

    $("#view-history").innerHTML = `
      <div class="week-nav">
        <button class="btn ghost round" id="wkPrev" aria-label="Previous week">${ICONS.left}</button>
        <div style="text-align:center"><b>${esc(label)}</b><div class="tiny">${esc(fmtDay(ws, { month: "short", day: "numeric" }))} – ${esc(fmtDay(end, { month: "short", day: "numeric", year: "numeric" }))}</div></div>
        <button class="btn ghost round" id="wkNext" aria-label="Next week" ${isCur ? "disabled" : ""}>${ICONS.right}</button>
      </div>

      <div class="card chart" id="scoreChart">
        <div class="card-head"><h2>Daily score</h2><span class="muted">avg ${avgScore == null ? "—" : Math.round(avgScore)}</span></div>
        ${scoreChart(keys, t)}
        <div class="legend"><span><i style="background:var(--workout)"></i>Body</span><span><i style="background:var(--word)"></i>Word</span><span><i style="background:var(--faint)"></i>Streak line ${S.settings.comboThreshold}</span></div>
      </div>

      <div class="card" id="habitGrid">
        <div class="card-head"><h2>Habits this week</h2></div>
        <div class="grid7">
          <span></span>${keys.map(k => `<span class="hd">${esc(fmtDay(k, { weekday: "narrow" }))}</span>`).join("")}
          ${HABITS.map(h => `<span class="nm">${h.name}</span>${keys.map((k, i) => {
            const p = pct(h.id, day(k));
            const style = !inRange[i] ? "background:var(--surface-2)" : p >= 1 ? `background:var(${h.color})` : p > 0 ? `background:var(--track);box-shadow:inset 0 -${Math.round(p * 26)}px 0 var(${h.color})` : "";
            return `<span class="dot" style="${style}" title="${h.name} ${esc(k)}: ${Math.round(p * 100)}%"></span>`;
          }).join("")}`).join("")}
        </div>
      </div>

      <div class="card">
        <div class="card-head"><h2>Week totals</h2></div>
        <div class="stats">
          <div class="stat"><b style="color:var(--word)">${wordDays}/7</b><span>Days in the Word</span></div>
          <div class="stat"><b style="color:var(--workout)">${totalMin}</b><span>Workout minutes</span></div>
          <div class="stat"><b style="color:var(--water)">${avgWater == null ? "—" : avgWater.toFixed(1)}</b><span>Avg glasses / day</span></div>
          <div class="stat"><b style="color:var(--sleep)">${avgSleep == null ? "—" : avgSleep.toFixed(1) + " h"}</b><span>Avg sleep</span></div>
          <div class="stat"><b style="color:var(--steps)">${fmtNum(totalSteps)}</b><span>Total steps</span></div>
          <div class="stat"><b style="color:var(--weight)">${weekWeightDelta(keys)}</b><span>Weight change (${S.settings.unit})</span></div>
        </div>
      </div>

      <div class="card" id="streakCard">
        <div class="card-head"><h2>Streaks</h2><span class="tiny">current · best</span></div>
        <div class="streaks">
          ${(() => { const c = comboStreak(); return `<div class="streak-line"><span class="sw" style="background:var(--steps)"></span><span class="nm">Combined (${S.settings.comboThreshold}+ score)</span><span class="cur">${c.cur}</span><span class="best">best ${c.best}</span></div>`; })()}
          ${HABITS.map(h => { const s = habitStreak(h.id); return `<div class="streak-line"><span class="sw" style="background:var(${h.color})"></span><span class="nm">${h.name}</span><span class="cur">${s.cur}</span><span class="best">best ${s.best}</span></div>`; }).join("")}
        </div>
      </div>

      <div class="card chart" id="weightChart">
        <div class="card-head"><h2>Weight trend</h2><span class="muted">${S.settings.unit}</span></div>
        ${weightChart()}
      </div>
    `;
    $("#wkPrev").onclick = () => { histWeek = addDays(histWeek, -7); renderHistory(); };
    $("#wkNext").onclick = () => { if (!isCur) { histWeek = addDays(histWeek, 7); renderHistory(); } };
  }
  function weekWeightDelta(keys) {
    const w = keys.map(k => day(k).weight).filter(x => x != null);
    if (w.length < 2) return "—";
    const diff = toDisp(w[w.length - 1]) - toDisp(w[0]);
    return (diff > 0 ? "+" : "") + diff.toFixed(1);
  }
  function scoreChart(keys, t) {
    const W = 340, H = 186, pl = 26, pb = 24, pt = 18, cw = (W - pl - 6) / 7, bw = Math.min(26, cw * 0.56), ch = H - pb - pt;
    const y = v => pt + ch - (v / 100) * ch;
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Daily score chart">`;
    [0, 50, 100].forEach(v => { s += `<line x1="${pl}" x2="${W - 4}" y1="${y(v)}" y2="${y(v)}" stroke="var(--track)" stroke-width="1"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="var(--faint)">${v}</text>`; });
    keys.forEach((k, i) => {
      const d = day(k), x = pl + i * cw + (cw - bw) / 2;
      const body = bodyPct(d) * 60, word = pct("word", d) * 40;
      if (k <= t) {
        if (body > 0) s += `<rect x="${x}" y="${y(body)}" width="${bw}" height="${Math.max(0, y(0) - y(body))}" rx="4" fill="var(--workout)"/>`;
        if (word > 0) s += `<rect x="${x}" y="${y(body + word)}" width="${bw}" height="${y(body) - y(body + word)}" rx="4" fill="var(--word)"/>`;
        if (body + word > 0) s += `<text x="${x + bw / 2}" y="${y(body + word) - 4}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--text)">${score(d)}</text>`;
      } else {
        s += `<rect x="${x}" y="${y(100)}" width="${bw}" height="${ch}" rx="4" fill="var(--surface-2)"/>`;
      }
      s += `<text x="${x + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="11" font-weight="${k === t ? 800 : 600}" fill="${k === t ? "var(--text)" : "var(--dim)"}">${esc(fmtDay(k, { weekday: "short" }).slice(0, 2))}</text>`;
    });
    const ty = y(S.settings.comboThreshold);
    s += `<line x1="${pl}" x2="${W - 4}" y1="${ty}" y2="${ty}" stroke="var(--faint)" stroke-width="1.2" stroke-dasharray="4 4"/>`;
    return s + "</svg>";
  }
  function weightChart() {
    const pts = Object.keys(S.days).filter(k => S.days[k].weight != null).sort().slice(-30).map(k => ({ k, v: toDisp(S.days[k].weight) }));
    if (pts.length < 2) return `<p class="muted" style="margin:4px 0">Log your weight on two or more days to see a trend.</p>`;
    const W = 340, H = 150, pl = 34, pr = 8, pt = 12, pb = 22;
    let lo = Math.min(...pts.map(p => p.v)), hi = Math.max(...pts.map(p => p.v));
    const tw = S.settings.goals.targetWeight ? toDisp(S.settings.goals.targetWeight) : null;
    if (tw != null) { lo = Math.min(lo, tw); hi = Math.max(hi, tw); }
    if (hi - lo < 2) { hi += 1; lo -= 1; }
    const x = i => pl + i * (W - pl - pr) / (pts.length - 1);
    const y = v => pt + (hi - v) / (hi - lo) * (H - pt - pb);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Weight trend chart">`;
    [hi, (hi + lo) / 2, lo].forEach(v => { s += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--track)"/><text x="${pl - 5}" y="${y(v) + 4}" text-anchor="end" font-size="10" fill="var(--faint)">${v.toFixed(0)}</text>`; });
    if (tw != null) s += `<line x1="${pl}" x2="${W - pr}" y1="${y(tw)}" y2="${y(tw)}" stroke="var(--word)" stroke-dasharray="4 4"/><text x="${W - pr}" y="${y(tw) - 4}" text-anchor="end" font-size="10" fill="var(--word)">target</text>`;
    s += `<polyline fill="none" stroke="var(--weight)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${pts.map((p, i) => x(i).toFixed(1) + "," + y(p.v).toFixed(1)).join(" ")}"/>`;
    pts.forEach((p, i) => { s += `<circle cx="${x(i)}" cy="${y(p.v)}" r="3" fill="var(--weight)"/>`; });
    s += `<text x="${pl}" y="${H - 5}" font-size="10" fill="var(--dim)">${esc(fmtDay(pts[0].k, { month: "short", day: "numeric" }))}</text><text x="${W - pr}" y="${H - 5}" text-anchor="end" font-size="10" fill="var(--dim)">${esc(fmtDay(pts[pts.length - 1].k, { month: "short", day: "numeric" }))}</text>`;
    return s + "</svg>";
  }

  /* ================= SETTINGS ================= */
  function renderSettings() {
    const g = S.settings.goals, u = S.settings.unit;
    const num = (id, label, hint, val, step, min, max) => `<div class="set-row"><label for="${id}">${label}<span class="hint">${hint}</span></label><input type="number" id="${id}" inputmode="decimal" value="${val == null ? "" : val}" step="${step}" min="${min}" max="${max}" /></div>`;
    $("#view-settings").innerHTML = `
      <div class="get-app">
        <div class="section-title" style="margin-top:4px">Android app</div>
        <div class="card">
          <div class="set-row"><label>Habitly for Android<span class="hint">Daily reminders, works offline · 1.2 MB</span></label><a class="btn primary small" id="apkBtn" href="habitly.apk" download="habitly.apk">${ICONS.dl}Download</a></div>
        </div>
      </div>
      <div class="section-title">Daily goals</div>
      <div class="card" id="goalsCard">
        ${num("gWorkout", "Workout", "minutes per day", g.workout, 5, 5, 300)}
        ${num("gWater", "Water", "glasses per day", g.water, 1, 1, 20)}
        ${num("gSleep", "Sleep", "hours per night", g.sleep, 0.5, 4, 12)}
        ${num("gSteps", "Steps", "steps per day", g.steps, 500, 1000, 50000)}
        ${num("gTarget", "Target weight", "optional, in " + u, g.targetWeight ? Math.round(toDisp(g.targetWeight) * 10) / 10 : "", 0.1, 0, 900)}
        ${num("gCombo", "Combined streak", "a day counts at this score or higher", S.settings.comboThreshold, 5, 10, 100)}
        <div class="set-row"><span class="tiny">The Word goal is one reading a day.</span><button class="btn primary small" id="saveGoals">Save goals</button></div>
      </div>

      <div class="section-title">Preferences</div>
      <div class="card">
        <div class="set-row"><label>Weight units</label><div class="seg" role="group" aria-label="Units"><button data-unit="lb" class="${u === "lb" ? "on" : ""}">lb</button><button data-unit="kg" class="${u === "kg" ? "on" : ""}">kg</button></div></div>
        <div class="set-row"><label>Theme</label><div class="seg" role="group" aria-label="Theme"><button data-theme-set="dark" class="${S.settings.theme === "dark" ? "on" : ""}">Dark</button><button data-theme-set="light" class="${S.settings.theme === "light" ? "on" : ""}">Light</button></div></div>
      </div>

      <div class="section-title">Your data</div>
      <div class="card stack">
        <p class="muted" style="margin:0 0 4px">Everything stays on this phone. Back it up now and then.</p>
        <button class="btn ghost" id="exportBtn">Export backup (JSON)</button>
        <button class="btn ghost" id="importBtn">Import backup</button>
        <input type="file" id="importFile" accept="application/json,.json" hidden />
        <button class="btn outline-danger" id="resetBtn">Reset all data</button>
      </div>

      <div class="section-title">Companion</div>
      <div class="card">
        <div class="set-row"><label>Bibley<span class="hint">Read the Bible in 40 versions</span></label><a class="btn word small" href="${bibleyContinue}" target="_blank" rel="noopener">${ICONS.ext}Open</a></div>
      </div>
      <p class="about">Habitly v${APP_VERSION} · <span id="swState">offline ready check…</span><br/>Scripture quotations: World English Bible (public domain).</p>
    `;
    $("#saveGoals").onclick = () => {
      const r = (id, lo, hi, dflt) => { const v = +$("#" + id).value; return $("#" + id).value !== "" && v >= lo && v <= hi ? v : dflt; };
      g.workout = Math.round(r("gWorkout", 5, 300, g.workout));
      g.water = Math.round(r("gWater", 1, 20, g.water));
      g.sleep = Math.round(r("gSleep", 4, 12, g.sleep) * 2) / 2;
      g.steps = Math.round(r("gSteps", 1000, 50000, g.steps));
      const tv = $("#gTarget").value; g.targetWeight = tv === "" || +tv <= 0 ? null : Math.round(fromDisp(+tv) * 1000) / 1000;
      S.settings.comboThreshold = Math.round(r("gCombo", 10, 100, S.settings.comboThreshold));
      save(); renderAll(); toast("Goals saved");
    };
    document.querySelectorAll("[data-unit]").forEach(b => b.onclick = () => { S.settings.unit = b.dataset.unit; save(); renderAll(); });
    document.querySelectorAll("[data-theme-set]").forEach(b => b.onclick = () => { S.settings.theme = b.dataset.themeSet; save(); applyTheme(); renderAll(); });
    $("#exportBtn").onclick = exportData;
    $("#importBtn").onclick = () => $("#importFile").click();
    $("#importFile").onchange = e => { const f = e.target.files && e.target.files[0]; if (f) importFile(f); e.target.value = ""; };
    $("#resetBtn").onclick = async () => {
      if (!(await confirmBox("Reset all data?", "This deletes every log, streak and goal on this phone. Export a backup first if you might want it back.", "Reset"))) return;
      localStorage.removeItem(KEY); S = normalize(null); viewDay = todayKey(); histWeek = weekStart(viewDay);
      applyTheme(); renderAll(); toast("All data reset");
    };
    swStatus();
  }
  function exportData() {
    const blob = new Blob([JSON.stringify({ app: "Habitly", exported: new Date().toISOString(), version: 1, settings: S.settings, days: S.days }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "habitly-backup-" + todayKey() + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast("Backup downloaded");
  }
  function importText(txt) {
    let obj; try { obj = JSON.parse(txt); } catch (e) { toast("That file isn't a Habitly backup"); return false; }
    if (!obj || typeof obj !== "object" || !obj.days || typeof obj.days !== "object") { toast("That file isn't a Habitly backup"); return false; }
    S = normalize(obj); save(); applyTheme(); renderAll();
    toast("Backup restored · " + Object.keys(S.days).length + " days");
    return true;
  }
  async function importFile(f) {
    const txt = await f.text();
    if (Object.keys(S.days).length && !(await confirmBox("Replace current data?", "Importing replaces everything on this phone with the backup.", "Import"))) return;
    importText(txt);
  }
  function swStatus() {
    const el = $("#swState"); if (!el) return;
    if (!("serviceWorker" in navigator)) { el.textContent = "offline not supported here"; return; }
    navigator.serviceWorker.getRegistration().then(r => { el.textContent = r && r.active ? "works offline" : "preparing offline mode"; }).catch(() => { el.textContent = "offline unavailable"; });
  }

  /* ================= shell ================= */
  function applyTheme() {
    const t = S.settings.theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", t);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "light" ? "#dfe8ff" : "#121a44");
  }
  function renderTop() {
    $("#topStreakN").textContent = comboStreak().cur;
    $("#topDate").textContent = fmtDay(todayKey(), { weekday: "short", month: "short", day: "numeric" }) + (navigator.onLine ? "" : " · offline");
  }
  let current = "today";
  function renderAll() {
    renderTop();
    if (current === "today") renderToday(); else if (current === "history") renderHistory(); else renderSettings();
    renderQuick();
  }
  function show(view) {
    current = view; if (view !== "today") closeQuick();
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + view));
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    renderAll(); window.scrollTo(0, 0);
  }
  document.querySelectorAll(".tab").forEach(b => b.onclick = () => show(b.dataset.view));

  // Roll over at midnight while the app stays open.
  let lastToday = todayKey();
  function tick() {
    const t = todayKey();
    if (t !== lastToday) { if (viewDay === lastToday) viewDay = t; histWeek = weekStart(t); lastToday = t; renderAll(); }
  }
  setInterval(tick, 60000);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") { S = load(); tick(); renderAll(); } });
  window.addEventListener("online", renderTop); window.addEventListener("offline", renderTop);
  window.addEventListener("storage", e => { if (e.key === KEY) { S = load(); applyTheme(); renderAll(); } });

  // Home-screen shortcuts: #water, #workout
  function handleHash() {
    const h = location.hash.slice(1);
    if (h === "water" || h === "workout") {
      show("today");
      const el = $("#" + h + "Card"); if (el) { el.scrollIntoView({ block: "center" }); el.classList.add("flash"); }
      history.replaceState(null, "", location.pathname + location.search.replace(/([?&])source=shortcut&?/, "$1").replace(/[?&]$/, ""));
    }
  }

  applyTheme();
  show("today");
  handleHash();

  /* Offline + updates. sw.js installs a new VERSION with skipWaiting/clients.claim; when the new worker takes
   * control we reload once so the new files show (this is how the Android app picks up every web release). */
  let swReg = null;
  function checkForUpdate() { if (swReg) swReg.update().catch(() => {}); }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    let hadController = !!navigator.serviceWorker.controller, reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) { hadController = true; return; } // first install: files are the same, no reload needed
      if (reloading) return; reloading = true; location.reload();
    });
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").then(r => { swReg = r; swStatus(); }).catch(() => {}));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") checkForUpdate(); });
    setInterval(checkForUpdate, 30 * 60 * 1000);
  }

  // Small hook for tests and debugging.
  window.Habitly = { version: APP_VERSION, state: () => S, score: k => score(day(k || todayKey())), streak: id => id ? habitStreak(id) : comboStreak(), importText, today: todayKey, openQuick, closeQuick, checkForUpdate, key: KEY };
})();
