/* =====================================================================
   LevGymBuddy — Endurance Engine
   Personalized dual-goal plan built from Strava data:
     • Half Marathon (21.1 km) — Sat 29 Aug 2026
     • 50 km Ultra           — Sat 12 Dec 2026
   Static, dependency-free. Progress saved in localStorage.
   ===================================================================== */

const RACES = {
  hm:    { emoji: "🏁", label: "Half Marathon", dist: "21.1 km", date: "2026-08-29", cls: "" },
  ultra: { emoji: "🏔️", label: "50K Ultra",     dist: "50 km",   date: "2026-12-12", cls: "ultra" },
};

const ZONES = [
  { name: "Easy / Long",        pace: "8:50–9:15", color: "#4a90e2", desc: "Conversational. The bulk of your running — keep it truly easy (the “Zone 2 why so boring” pace)." },
  { name: "Ultra / Time-on-feet", pace: "9:15–9:45", color: "#8e6fd8", desc: "Very easy, power-hike the hills. Used for the long back-to-back ultra runs." },
  { name: "HM Goal Pace",       pace: "~8:15",      color: "#c8ff57", desc: "Your target half-marathon race rhythm. Should feel “comfortably hard”." },
  { name: "Tempo / Threshold",  pace: "7:50–8:05",  color: "#f5a623", desc: "Sustained hard. Builds your lactate threshold and race speed." },
  { name: "Intervals",          pace: "~7:30",      color: "#ff4d4d", desc: "Short, fast reps with jog recovery. Sharpens top-end speed and economy." },
];

const STRENGTH_A = {
  title: "Strength A — Lower / Posterior Chain",
  lines: [
    ["Back / Goblet Squat", "3 × 8"],
    ["Romanian Deadlift", "3 × 8"],
    ["Standing Calf Raise", "3 × 15"],
    ["Plank", "3 × 40s"],
  ],
};
const STRENGTH_B = {
  title: "Strength B — Hips / Core / Single-Leg",
  lines: [
    ["Bulgarian Split Squat", "3 × 8 / leg"],
    ["Hip Thrust", "3 × 10"],
    ["Single-Leg Calf Raise", "3 × 12"],
    ["Pallof Press", "3 × 12 / side"],
  ],
};

const ULTRA_TIPS = [
  ["Time on feet beats speed", "For the 50K, total duration matters more than pace. Back-to-back long weekends teach your legs to run tired."],
  ["Train your gut", "Practice eating 200–300 kcal/hour on every long run (gels, chews, real food). Race-day GI distress is trainable away."],
  ["Power-hike the climbs", "Efficient hiking on steep uphills saves energy and is faster than grinding a run. You already handle vert well (207 m run)."],
  ["Protect the quads", "Downhills cause the most late-race damage. Include some descents and keep single-leg strength through the block."],
  ["Practice race kit", "Long runs = dress rehearsal. Test your vest, bottles, shoes, and nutrition so nothing is new on race day."],
  ["Electrolytes + real food", "Beyond gels, ultras run on real food (banana, potatoes, rice balls) and steady sodium over many hours."],
];

/* ---- Week builder -------------------------------------------------- */
/* Each week: n, dates, block, phase, focus, quality, longRun, long2, vol, race, deload */
const WEEKS = [
  // ===== BLOCK 1 — HALF MARATHON SHARPENING (7 wks) =====
  { n:1,  dates:"Jul 13 – 19", block:"hm", phase:"Base",  focus:"Reintroduce structure after July", quality:"5 × 3 min @ 7:45 (90s jog)", longRun:"12 km easy", vol:"~24 km" },
  { n:2,  dates:"Jul 20 – 26", block:"hm", phase:"Base",  focus:"Build easy volume", quality:"6 × 3 min @ 7:45 (90s jog)", longRun:"14 km easy", vol:"~27 km" },
  { n:3,  dates:"Jul 27 – Aug 2", block:"hm", phase:"Build", focus:"Add threshold", quality:"20 min tempo @ 8:00", longRun:"16 km easy", vol:"~30 km" },
  { n:4,  dates:"Aug 3 – 9",  block:"hm", phase:"Build", focus:"Introduce race pace", quality:"3 × 2 km @ HM pace 8:15", longRun:"17 km easy", vol:"~33 km" },
  { n:5,  dates:"Aug 10 – 16",block:"hm", phase:"Peak",  focus:"Biggest week — peak endurance", quality:"30 min tempo @ 7:55", longRun:"19 km easy", vol:"~37 km" },
  { n:6,  dates:"Aug 17 – 23",block:"hm", phase:"Taper", focus:"Sharpen & freshen", quality:"3 × 1 km @ HM pace", longRun:"14 km easy", vol:"~28 km", deload:true },
  { n:7,  dates:"Aug 24 – 30",block:"hm", phase:"Race Week", focus:"Race the Half Marathon", quality:"2 × 1 km sharpener (Tue)", longRun:"🏁 RACE 21.1 km (Sat 29th)", vol:"Race", race:true },

  // ===== RECOVERY (2 wks) =====
  { n:8,  dates:"Aug 31 – Sep 6", block:"recovery", phase:"Recovery", focus:"Recover from the Half", quality:"Rest / easy only", longRun:"8 km very easy", vol:"~15 km", deload:true },
  { n:9,  dates:"Sep 7 – 13", block:"recovery", phase:"Recovery", focus:"Ease back, add strides", quality:"6 × 20s strides", longRun:"10 km easy", vol:"~18 km", deload:true },

  // ===== BLOCK 2 — 50K ULTRA BUILD (13 wks) =====
  { n:10, dates:"Sep 14 – 20", block:"ultra", phase:"Ultra Base", focus:"Rebuild volume + hills", quality:"Hill reps 8 × 45s", longRun:"16 km easy", long2:"6 km easy (Sun)", vol:"~30 km" },
  { n:11, dates:"Sep 21 – 27", block:"ultra", phase:"Ultra Base", focus:"Introduce back-to-backs", quality:"20 min tempo @ 8:00", longRun:"18 km easy", long2:"8 km easy (Sun)", vol:"~34 km" },
  { n:12, dates:"Sep 28 – Oct 4", block:"ultra", phase:"Ultra Base", focus:"Grow the long day", quality:"Hill reps 10 × 45s", longRun:"20 km easy", long2:"10 km easy (Sun)", vol:"~40 km" },
  { n:13, dates:"Oct 5 – 11", block:"ultra", phase:"Deload", focus:"Absorb the base block", quality:"Easy only", longRun:"14 km easy", long2:"6 km easy (Sun)", vol:"~26 km", deload:true },
  { n:14, dates:"Oct 12 – 18", block:"ultra", phase:"Vert & Volume", focus:"Bigger back-to-backs", quality:"25 min tempo @ 8:00", longRun:"24 km (hilly)", long2:"12 km easy (Sun)", vol:"~44 km" },
  { n:15, dates:"Oct 19 – 25", block:"ultra", phase:"Vert & Volume", focus:"Time on feet", quality:"Hill reps 10 × 60s", longRun:"26 km easy", long2:"12 km easy (Sun)", vol:"~46 km" },
  { n:16, dates:"Oct 26 – Nov 1", block:"ultra", phase:"Vert & Volume", focus:"Push endurance", quality:"30 min tempo @ 8:00", longRun:"28 km (hilly)", long2:"14 km easy (Sun)", vol:"~50 km" },
  { n:17, dates:"Nov 2 – 8", block:"ultra", phase:"Deload", focus:"Recover before peak", quality:"Easy only", longRun:"18 km easy", long2:"8 km easy (Sun)", vol:"~32 km", deload:true },
  { n:18, dates:"Nov 9 – 15", block:"ultra", phase:"Peak", focus:"Biggest weekend #1", quality:"Hill reps 12 × 60s", longRun:"30 km (race kit)", long2:"16 km on tired legs (Sun)", vol:"~54 km" },
  { n:19, dates:"Nov 16 – 22", block:"ultra", phase:"Peak", focus:"Peak time-on-feet (4–5 hr)", quality:"20 min tempo @ 8:05", longRun:"32 km (race sim)", long2:"16 km on tired legs (Sun)", vol:"~56 km" },
  { n:20, dates:"Nov 23 – 29", block:"ultra", phase:"Taper", focus:"Start easing down", quality:"3 × 1 km @ 8:00", longRun:"26 km easy", long2:"14 km easy (Sun)", vol:"~44 km", deload:true },
  { n:21, dates:"Nov 30 – Dec 6", block:"ultra", phase:"Taper", focus:"Freshen the legs", quality:"20 min steady @ 8:15", longRun:"20 km easy", long2:"10 km easy (Sun)", vol:"~34 km", deload:true },
  { n:22, dates:"Dec 7 – 13", block:"ultra", phase:"Race Week", focus:"Race the 50K Ultra", quality:"2 × 1 km sharpener (Tue)", longRun:"🏔️ RACE 50 km (Sat 12th)", vol:"Race", race:true },
];

/* Build the 7-day schedule for a week from its block + specifics */
function buildDays(w){
  const easyRun = w.block === "ultra" ? "Easy run 6–8 km @ 9:00" : "Easy run 5–6 km @ 9:00";
  const recWalk = "Recovery walk 20–40 min";
  if (w.race){
    return [
      { dow:"Mon", kind:"Rest / shakeout", detail:"Legs up, light mobility", tag:"rest" },
      { dow:"Tue", kind:w.quality, detail:"Short & sharp — do NOT tire yourself", tag:"quality" },
      { dow:"Wed", kind:"Rest", detail:"Full rest", tag:"rest" },
      { dow:"Thu", kind:"Easy 20–30 min + strides", detail:"Stay loose", tag:"easy" },
      { dow:"Fri", kind:"Rest", detail:"Hydrate, carb-load, sleep", tag:"rest" },
      { dow:"Sat", kind:w.longRun, detail:"Race day — execute your pacing & fuelling plan", tag:"long" },
      { dow:"Sun", kind:"Celebrate + easy walk", detail:"Gentle movement to recover", tag:"rest" },
    ];
  }
  if (w.block === "recovery"){
    return [
      { dow:"Mon", kind:"Strength A (light)", detail:STRENGTH_A.lines.map(l=>l[0]).join(" · "), tag:"strength" },
      { dow:"Tue", kind:easyRun, detail:"Very relaxed", tag:"easy" },
      { dow:"Wed", kind:w.quality, detail:"Keep it gentle this block", tag:"easy" },
      { dow:"Thu", kind:recWalk, detail:"Active recovery", tag:"rest" },
      { dow:"Fri", kind:"Rest", detail:"Full rest", tag:"rest" },
      { dow:"Sat", kind:w.longRun, detail:"Easy long run, no pressure", tag:"long" },
      { dow:"Sun", kind:recWalk, detail:"Optional easy shakeout", tag:"rest" },
    ];
  }
  // hm + ultra standard
  const days = [
    { dow:"Mon", kind:"Strength A", detail:STRENGTH_A.lines.map(l=>l[0]).join(" · "), tag:"strength" },
    { dow:"Tue", kind:easyRun, detail:"Zone 2 — conversational", tag:"easy" },
    { dow:"Wed", kind:w.quality, detail:"Warm up 15 min, cool down 10 min", tag:"quality" },
    { dow:"Thu", kind:"Strength B + optional easy 20 min", detail:STRENGTH_B.lines.map(l=>l[0]).join(" · "), tag:"strength" },
    { dow:"Fri", kind:"Rest or recovery walk", detail:"Listen to the body before the long run", tag:"rest" },
    { dow:"Sat", kind:w.longRun, detail: w.block==="ultra" ? "Easy effort, power-hike hills, practise fuelling" : "Easy pace — the cornerstone of the plan", tag:"long" },
  ];
  days.push(
    w.long2
      ? { dow:"Sun", kind:w.long2, detail:"Back-to-back long run on tired legs — key ultra stimulus", tag:"long" }
      : { dow:"Sun", kind:recWalk, detail:"Active recovery", tag:"rest" }
  );
  return days;
}

/* ---- Rendering ----------------------------------------------------- */
const store = {
  key:"lgb-endurance-progress",
  get(){ try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch { return {}; } },
  set(v){ localStorage.setItem(this.key, JSON.stringify(v)); },
};

function totalSessions(){
  return WEEKS.reduce((a,w)=> a + buildDays(w).length, 0);
}
function doneCount(){
  const p = store.get();
  return Object.values(p).filter(Boolean).length;
}

function renderCountdowns(){
  const el = document.getElementById("countdowns");
  const now = new Date();
  el.innerHTML = Object.entries(RACES).map(([k,r])=>{
    const target = new Date(r.date + "T07:00:00");
    const days = Math.max(0, Math.ceil((target - now) / 86400000));
    const dateStr = target.toLocaleDateString(undefined, { weekday:"short", day:"numeric", month:"short", year:"numeric" });
    return `<div class="count ${r.cls}">
      <div class="emoji">${r.emoji}</div>
      <div class="dist">${r.dist}</div>
      <div class="label">${r.label}</div>
      <div class="days">${days}<small> days</small></div>
      <div class="date">${dateStr}</div>
    </div>`;
  }).join("");
}

function renderProgress(){
  const total = totalSessions(), done = doneCount();
  const pct = total ? Math.round(done/total*100) : 0;
  document.getElementById("bar").style.width = pct + "%";
  document.getElementById("progressLabel").textContent =
    `${done} of ${total} sessions complete · ${pct}%`;
}

const PHASE_ORDER = ["Base","Build","Peak","Taper","Race Week","Recovery","Ultra Base","Vert & Volume","Deload"];
function blockName(b){ return b==="hm" ? "Block 1 · Half Marathon" : b==="recovery" ? "Recovery Bridge" : "Block 2 · 50K Ultra"; }

function renderSchedule(){
  const el = document.getElementById("scheduleView");
  const p = store.get();
  let html = "", lastBlock = "";
  WEEKS.forEach(w=>{
    if (w.block !== lastBlock){
      lastBlock = w.block;
      const cls = w.block==="ultra" ? "ultra" : "";
      html += `<div class="phase-head"><span class="eyebrow">${blockName(w.block)}</span></div>`;
    }
    const days = buildDays(w);
    const chips = [];
    if (w.race) chips.push(`<span class="chip race">RACE</span>`);
    else if (w.deload) chips.push(`<span class="chip deload">${w.phase}</span>`);
    else chips.push(`<span class="chip ${w.block==='ultra'?'ultra':''}">${w.phase}</span>`);

    const dayRows = days.map((d,i)=>{
      const id = `w${w.n}d${i}`;
      const checked = p[id] ? "checked" : "";
      const done = p[id] ? "done" : "";
      return `<label class="day ${done}" for="${id}">
        <input type="checkbox" id="${id}" data-id="${id}" ${checked}>
        <div class="dow">${d.dow}</div>
        <div class="body">
          <div class="kind">${d.kind}<span class="tag ${d.tag}">${d.tag}</span></div>
          <div class="detail">${d.detail}</div>
        </div>
      </label>`;
    }).join("");

    html += `<div class="week ${w.race?'race':''}" id="week${w.n}">
      <div class="wk-head" data-week="${w.n}">
        <div class="wk-num">Week ${w.n}</div>
        <div class="wk-meta">
          <div class="wk-focus">${w.focus}</div>
          <div class="wk-dates">${w.dates}</div>
        </div>
        <div class="wk-right">
          ${chips.join("")}
          <span class="wk-vol">${w.vol}</span>
          <span class="caret">▼</span>
        </div>
      </div>
      <div class="wk-body">${dayRows}</div>
    </div>`;
  });
  el.innerHTML = html;

  // wire accordions
  el.querySelectorAll(".wk-head").forEach(h=>{
    h.addEventListener("click", ()=> h.parentElement.classList.toggle("open"));
  });
  // wire checkboxes
  el.querySelectorAll("input[type=checkbox]").forEach(cb=>{
    cb.addEventListener("change", e=>{
      e.stopPropagation();
      const prog = store.get();
      prog[cb.dataset.id] = cb.checked;
      store.set(prog);
      cb.closest(".day").classList.toggle("done", cb.checked);
      renderProgress();
    });
  });
}

function renderPaces(){
  document.getElementById("pacesView").innerHTML = `
    <div class="card">
      <span class="eyebrow">Your Pace Zones</span>
      <h2>🎯 Calibrated from your Strava data</h2>
      <p>Your easy runs sit around 9:00/km and your steady runs ~8:30/km. These zones build from that.</p>
      ${ZONES.map(z=>`
        <div class="zone">
          <span class="dot" style="background:${z.color}"></span>
          <div><div class="zname">${z.name}</div><div class="zdesc">${z.desc}</div></div>
          <span class="zpace">${z.pace}</span>
        </div>`).join("")}
    </div>
    <div class="card">
      <h2>📐 How to use them</h2>
      <p><b style="color:var(--text)">80/20 rule:</b> ~80% of your weekly running should be Easy/Long. Only the Wednesday session (and race-pace segments) live in the harder zones.</p>
      <p><b style="color:var(--text)">Ultra long runs</b> go even slower than easy — think “all day” pace and power-hike the hills.</p>
    </div>`;
}

function renderStrength(){
  const block = s => `
    <div class="card">
      <span class="eyebrow">${s.title.split("—")[0].trim()}</span>
      <h2>${s.title.split("—")[1].trim()}</h2>
      ${s.lines.map(l=>`<div class="lift"><span class="ln">${l[0]}</span><span class="sets">${l[1]}</span></div>`).join("")}
    </div>`;
  document.getElementById("strengthView").innerHTML = `
    <div class="card">
      <h2>💪 Two run-supporting strength days</h2>
      <p>Down from your scattered 3–4 short sessions to 2 focused ones (Mon & Thu). Single-leg + posterior-chain work keeps you durable and powerful without draining your runs. ~30–35 min each.</p>
    </div>
    ${block(STRENGTH_A)}
    ${block(STRENGTH_B)}
    <div class="card">
      <h2>🏔️ Ultra Playbook</h2>
      ${ULTRA_TIPS.map(t=>`<div class="note"><span class="ic">✦</span><div><b>${t[0]}</b><br><span>${t[1]}</span></div></div>`).join("")}
    </div>`;
}

function renderOverview(){
  document.getElementById("overviewView").innerHTML = `
    <div id="countdowns" class="countdowns"></div>
    <div class="progress-wrap">
      <div class="bar"><i id="bar"></i></div>
      <div class="progress-label" id="progressLabel"></div>
    </div>
    <div class="card">
      <span class="eyebrow">Your Mission</span>
      <h2>🏁 Half in August → 🏔️ 50K in December</h2>
      <p>A 22-week journey built from your Strava history. You already run 10 km, handle hills (207 m), and have done 100-min efforts — so August's Half is a sharpening block, and the real project is patiently building to a 50 km ultra by December.</p>
    </div>
    <div class="card">
      <h2>🗺️ The 3 stages</h2>
      <h3>Block 1 · Half Marathon — Weeks 1–7</h3>
      <p>Add the structured speed your log is missing, grow the long run 12 → 19 km, then taper and race the Half on Aug 29.</p>
      <h3>Recovery Bridge — Weeks 8–9</h3>
      <p>Two easy weeks to absorb the Half before the big build.</p>
      <h3>Block 2 · 50K Ultra — Weeks 10–22</h3>
      <p>Base → Vert & Volume → Peak → Taper. Back-to-back weekend long runs, hills, and gut training grow you to a 32 km long run and a 50 km finish on Dec 12.</p>
    </div>
    <div class="card">
      <h2>🔁 Your weekly rhythm</h2>
      <div class="lift"><span class="ln">Mon</span><span class="sets" style="color:var(--text)">Strength A</span></div>
      <div class="lift"><span class="ln">Tue</span><span class="sets" style="color:var(--text)">Easy run</span></div>
      <div class="lift"><span class="ln">Wed</span><span class="sets" style="color:var(--text)">Quality run</span></div>
      <div class="lift"><span class="ln">Thu</span><span class="sets" style="color:var(--text)">Strength B</span></div>
      <div class="lift"><span class="ln">Fri</span><span class="sets" style="color:var(--text)">Rest / walk</span></div>
      <div class="lift"><span class="ln">Sat</span><span class="sets" style="color:var(--text)">Long run</span></div>
      <div class="lift"><span class="ln">Sun</span><span class="sets" style="color:var(--text)">Recovery / 2nd long (ultra)</span></div>
    </div>`;
  renderCountdowns();
  renderProgress();
}

/* ---- Tabs ---------------------------------------------------------- */
function initTabs(){
  const tabs = document.querySelectorAll(".tab");
  const views = document.querySelectorAll(".view");
  tabs.forEach(t=>{
    t.addEventListener("click", ()=>{
      tabs.forEach(x=>x.classList.remove("active"));
      views.forEach(x=>x.classList.remove("active"));
      t.classList.add("active");
      document.getElementById(t.dataset.view).classList.add("active");
      window.scrollTo({top:0, behavior:"smooth"});
    });
  });
}

document.getElementById("resetBtn").addEventListener("click", ()=>{
  if (confirm("Reset all completed sessions?")){
    store.set({});
    renderSchedule(); renderProgress();
  }
});

/* ---- Boot ---------------------------------------------------------- */
renderOverview();
renderSchedule();
renderPaces();
renderStrength();
initTabs();
// refresh countdowns each minute in case the tab stays open
setInterval(renderCountdowns, 60000);
