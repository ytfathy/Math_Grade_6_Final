/* Grade 6 Math Quest — International Education Egypt
   Screens: welcome → hub (units) → unit (lessons) → quiz → results; plus student report. */
(function () {
'use strict';

/* ================= UNITS (app grouping) → LESSONS (skill codes printed on the source sheets) ================= */
const UNITS = [
  { id: 'mw', name: 'Multiplying Whole Numbers', icon: '✖️', color: '#6d4aff' },
  { id: 'fm', name: 'Factors & Multiples', icon: '🧩', color: '#ff6b5a' },
  { id: 'de', name: 'Decimals: Add & Subtract', icon: '🔢', color: '#12b5a6' },
  { id: 'fo', name: 'Fraction Operations & Conversions', icon: '🍕', color: '#f2a516' },
  { id: 'rd', name: 'Reciprocals & Dividing Fractions', icon: '🔄', color: '#0ea5d8' },
  { id: 'nl', name: 'Integers & Number Lines', icon: '📏', color: '#3d6bff' },
  { id: 'ab', name: 'Opposites & Absolute Value', icon: '🪞', color: '#a855f7' },
  { id: 'co', name: 'Compare & Order Numbers', icon: '⚖️', color: '#e8558f' },
  // ---- Quarter 2 ----
  { id: 'm4', qr: 2, name: 'Module 4: Decimals & Whole Numbers', icon: '🧮', color: '#0f9d8a', video: 'assets/hands-on-video.mp4' },
  { id: 'm5', qr: 2, name: 'Module 5: Ratios & Rates', icon: '🔗', color: '#d9480f', video: 'assets/ratios-and-rates.mp4', board: 'lessons/m5-ratios-whiteboard.html' },
];
const unitOf = id => UNITS.find(u => u.id === id);
const qrOf = u => u.qr || 1;                                   // which quarter a unit belongs to
const unitsIn = n => UNITS.filter(u => qrOf(u) === n);
const unitNo = u => unitsIn(qrOf(u)).indexOf(u) + 1;            // unit number inside its quarter

/* ================= LOAD + VALIDATE QUESTION DATA ================= */
const SRC_FILE = { 'Final Revision 6': 'Final_Revision_6.docx', 'Module 4 Worksheet': 'Module 4 Worksheet', 'Multiply Worksheet': 'Multiply Worksheet', 'Divide Worksheet': 'Divide Worksheet', 'Word Problems Worksheet': 'Word Problems Worksheet', 'Ratios & Rates Study Guide': 'Grade 6 Ratios and Rates — IXL-Style Study Guide (PDF)' };
const raw = [];
(window.Q_FR6 || []).forEach(q => { q.id = 'R' + q.n; q.src = 'Final Revision 6'; q.of = 50; raw.push(q); });
(window.Q_M4 || []).forEach(q => { q.id = 'M4-' + q.n; q.src = 'Module 4 Worksheet'; q.of = 100; raw.push(q); });
(window.Q_M4_MUL || []).forEach((q, _, a) => { q.id = 'MUL-' + q.n; q.src = 'Multiply Worksheet'; q.of = a.length; raw.push(q); });
(window.Q_M4_DIV || []).forEach((q, _, a) => { q.id = 'DIV-' + q.n; q.src = 'Divide Worksheet'; q.of = a.length; raw.push(q); });
(window.Q_M4_WORD || []).forEach((q, _, a) => { q.id = 'WORD-' + q.n; q.src = 'Word Problems Worksheet'; q.of = a.length; raw.push(q); });
(window.Q_Q2_SKILLS || []).forEach((q, _, a) => { q.id = 'SK-' + q.n; q.src = 'Skill Practice (IXL ' + q.ixl + ')'; q.of = a.length; raw.push(q); });
(window.Q_Q2_RATIOS || []).forEach((q, _, a) => { q.id = 'RR-' + q.n; q.src = 'Ratios & Rates Study Guide'; q.of = a.length; raw.push(q); });
try { raw.push(...window.buildQuestions(window.DSL)); } catch (e) { console.error('Question generator failed', e); }
const VALID_T = ['input', 'choice', 'sign', 'order', 'nlpick', 'graph', 'nlmiss'];
function validate(q) {
  const errs = [];
  if (!q.id) errs.push('missing id');
  if (!unitOf(q.l)) errs.push('unknown unit ' + q.l);
  if (!q.sk || !/^[A-Z][A-Z0-9]*\.\d+ /.test(q.sk)) errs.push('missing skill code');
  if (!VALID_T.includes(q.t)) errs.push('bad type ' + q.t);
  if (!q.p) errs.push('missing prompt');
  if (!Array.isArray(q.ex) || !q.ex.length) errs.push('missing explanation');
  if (q.t === 'input' && !(q.parts && q.parts.length && q.parts.every(p => typeof p.a === 'number' && isFinite(p.a)))) errs.push('bad answer parts');
  if (q.t === 'choice' && !(q.opts && q.opts.some(o => o.v === q.a))) errs.push('answer not among options');
  if (q.t === 'nlpick' && !(q.pts && q.pts.includes(q.a))) errs.push('answer not among number lines');
  if (q.t === 'sign' && !(q.signs || ['>', '<', '=']).includes(q.a)) errs.push('bad sign answer');
  if (q.t === 'order' && !(q.tiles && q.tiles.length > 1 && ['up', 'down'].includes(q.dir))) errs.push('bad tiles');
  if (q.t === 'graph' && !(q.line && q.a && q.a.length && q.a.every(v => v >= q.line.min && v <= q.line.max && Number.isInteger(Math.round((v - q.line.min) / q.line.step * 1e6) / 1e6)))) errs.push('graph point off the line');
  if (q.t === 'nlmiss' && !(q.line && q.blanks && q.blanks.length)) errs.push('bad blanks');
  return errs;
}
const INVALID = [];
const Q = raw.filter(q => { const e = validate(q); if (e.length) { INVALID.push({ id: q.id, errs: e }); return false; } return true; });
const TR = window.TRACE || {};
Q.forEach(q => {
  const t = TR[q.id] || {};
  q.file = t.file || SRC_FILE[q.src] || q.src; q.page = t.page; q.pages = t.pages;
  q.code = q.sk.split(' ')[0]; q.skName = q.sk.slice(q.code.length + 1);
});
const qsIn = n => Q.filter(q => qrOf(unitOf(q.l)) === n);      // questions in a quarter
const byId = Object.fromEntries(Q.map(q => [q.id, q]));
const skillSort = (a, b) => { const [la, na] = a.split('.'), [lb, nb] = b.split('.'); return la === lb ? +na - +nb : la < lb ? -1 : 1; };
function lessonsOf(uid) {
  const m = new Map();
  Q.filter(q => q.l === uid).forEach(q => { if (!m.has(q.sk)) m.set(q.sk, []); m.get(q.sk).push(q); });
  return [...m.entries()].sort((a, b) => skillSort(a[0].split(' ')[0], b[0].split(' ')[0])).map(([sk, qs]) => ({ sk, code: sk.split(' ')[0], name: sk.slice(sk.indexOf(' ') + 1), qs }));
}
window.__APP__ = { Q, INVALID, UNITS, lessonsOf, qsIn, unitsIn };

/* ================= PERSISTENCE (this device only) ================= */
const KEY = 'iee-g6-mathquest-v2';
let canSave = true;
function blank() { return { name: '', xp: 0, rec: {}, sessions: [], exams: [], rounds: [], open: [], badges: {}, best: {}, created: Date.now() }; }
let ST = blank();
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') ST = Object.assign(blank(), s); } catch (e) { canSave = false; }
function save() { if (!canSave) return; try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { canSave = false; } }

/* ================= STATS ================= */
const pct = (a, b) => b ? Math.round(a / b * 100) : null;
function statsFor(qs) {
  let attempted = 0, correctLast = 0, tries = 0, rightTries = 0;
  qs.forEach(q => { const r = ST.rec[q.id]; if (r) { attempted++; tries += r.a; rightTries += r.c; if (r.last) correctLast++; } });
  const completion = pct(attempted, qs.length), accuracy = pct(rightTries, tries);
  const stars = attempted === qs.length && accuracy !== null ? (accuracy >= 90 ? 3 : accuracy >= 70 ? 2 : accuracy >= 50 ? 1 : 0) : 0;
  return { total: qs.length, attempted, correctLast, tries, rightTries, completion, accuracy, stars, mistakes: qs.filter(q => ST.rec[q.id] && !ST.rec[q.id].last).length };
}
const accTxt = a => a === null ? 'Not attempted' : a + '%';
function starStr(k) { return [1, 2, 3].map(i => `<span class="${i <= k ? 'on' : 'off'}" aria-hidden="true">★</span>`).join('') + `<span class="sr">${k} of 3 stars</span>`; }
function ring(p, color, size = 56) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r, v = p || 0;
  return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="#e8ecf8" stroke-width="7" fill="none"/><circle class="ringv" cx="${size / 2}" cy="${size / 2}" r="${r}" stroke="${color}" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v / 100)}" transform="rotate(-90 ${size / 2} ${size / 2})"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" font-size="${size / 4.2}" font-weight="800" fill="#0b1f6b">${v}%</text></svg>`;
}

/* ================= BADGES ================= */
const BADGES = [
  { id: 'first', icon: '🌱', name: 'First Step', d: 'Answer your first question' },
  { id: 'streak5', icon: '🔥', name: 'On Fire', d: '5 correct answers in a row' },
  { id: 'streak10', icon: '☄️', name: 'Unstoppable', d: '10 correct answers in a row' },
  { id: 'q50', icon: '📘', name: 'Half Century', d: 'Answer 50 different questions' },
  { id: 'q150', icon: '📚', name: 'Bookworm', d: 'Answer 150 different questions' },
  { id: 'qall', icon: '🏅', name: 'Completionist', d: 'Answer every question in the app' },
  { id: 'perfect', icon: '💯', name: 'Perfect Round', d: 'Finish a round of 10+ questions with 100%' },
  { id: 'explorer', icon: '🧭', name: 'Explorer', d: 'Try at least one question in every unit' },
  { id: 'unit', icon: '🏆', name: 'Unit Champion', d: 'Answer every question in a unit' },
  { id: 'comeback', icon: '💪', name: 'Comeback', d: 'Fix a question you got wrong before' },
];
function award(id) {
  if (ST.badges[id]) return false;
  ST.badges[id] = Date.now(); save();
  const b = BADGES.find(x => x.id === id); toast(`${b.icon} Badge unlocked: <b>${b.name}</b>`); beep('win');
  if (S) S.newBadges.push(id);
  return true;
}
function checkBadges() {
  const n = Object.keys(ST.rec).length;
  if (n >= 1) award('first'); if (n >= 50) award('q50'); if (n >= 150) award('q150'); if (n >= Q.length) award('qall');
  if (UNITS.every(u => Q.some(q => q.l === u.id && ST.rec[q.id]))) award('explorer');
  if (UNITS.some(u => { const s = statsFor(Q.filter(q => q.l === u.id)); return s.attempted === s.total; })) award('unit');
}

/* ================= AUDIO / FX ================= */
let sound = true, actx;
const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function beep(kind) {
  if (!sound) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const t = actx.currentTime, seq = { ok: [523, 659, 784, 1047], bad: [330, 247], tap: [660], win: [523, 659, 784, 659, 784, 1047] }[kind];
    seq.forEach((f, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = kind === 'bad' ? 'square' : 'triangle'; o.frequency.value = f;
      const st = t + i * (kind === 'tap' ? 0 : .09); g.gain.setValueAtTime(.0001, st); g.gain.exponentialRampToValueAtTime(kind === 'bad' ? .05 : .12, st + .02); g.gain.exponentialRampToValueAtTime(.0001, st + (kind === 'tap' ? .08 : .28));
      o.connect(g).connect(actx.destination); o.start(st); o.stop(st + .3); });
  } catch (e) {}
}
const cv = $('#fx'), cx = cv.getContext('2d'); let parts = [], raf = 0;
function resize() { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
addEventListener('resize', resize); resize();
function confetti(x, y, n = 60, spread = 1) {
  if (reduce()) return;
  const cols = ['#0b1f6b', '#f5b400', '#e53935', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00', '#00acc1'];
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, sp = (3 + Math.random() * 7) * spread;
    parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 6, r: 4 + Math.random() * 5, c: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * .4, life: 90 + Math.random() * 40 }); }
  if (!raf) loop();
}
function loop() {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life-- > 0 && p.y < innerHeight + 40);
  parts.forEach(p => { p.vy += .28; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.rot += p.vr; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.fillStyle = p.c; cx.globalAlpha = Math.min(1, p.life / 30); cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore(); });
  raf = parts.length ? requestAnimationFrame(loop) : 0; if (!raf) cx.clearRect(0, 0, innerWidth, innerHeight);
}
let toastT;
function toast(html) { const t = $('#toast'); t.innerHTML = html; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3000); }
const pick = a => a[Math.floor(Math.random() * a.length)];
(function bg() { const sy = ['+', '−', '×', '÷', '½', '¾', '=', '%', '<', '>', '|x|', '7', '3', '0.5', 'π']; let h = '';
  for (let i = 0; i < 18; i++) h += `<span style="left:${Math.random() * 100}%;font-size:${22 + Math.random() * 36}px;animation-duration:${20 + Math.random() * 22}s;animation-delay:${-Math.random() * 40}s">${pick(sy)}</span>`; $('#bg').innerHTML = h; })();

/* ================= MODAL ================= */
function modal(html, onClick) {
  const m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = `<div class="box">${html}</div>`; document.body.appendChild(m);
  const close = () => { m.remove(); document.removeEventListener('keydown', esc); };
  const esc = e => { if (e.key === 'Escape') close(); }; document.addEventListener('keydown', esc);
  m.addEventListener('click', e => { if (e.target === m) return close(); const b = e.target.closest('button[data-act]'); if (b) { close(); onClick && onClick(b.dataset.act, b); } });
  setTimeout(() => { const f = m.querySelector('button'); f && f.focus(); }, 30);
  return m;
}

/* ================= LAYOUT ================= */
let S = null; // active session
function header(extra = '') {
  return `<header class="top">
    <button class="brand" onclick="APP.home()" aria-label="International Education Egypt — Home"><img class="logo" src="assets/logo.png" alt="International Education Egypt logo" width="56" height="56"><span class="bt"><b>Grade 6 Math Quest</b><small>International Education Egypt</small></span></button>
    <div class="sp"></div>${extra}
    <span class="pill xp" id="xpPill" title="Experience points">⚡ <b id="xpv">${ST.xp}</b> XP</span>
    ${S && !S.done ? `<span class="pill fire" id="firePill" title="Correct answers in a row">🔥 <b id="stv">${S.streak}</b></span>` : `<button class="pill linkish" onclick="APP.report()">📊 My report</button>`}
    <button class="iconbtn" aria-label="${sound ? 'Mute sounds' : 'Turn sounds on'}" aria-pressed="${!sound}" onclick="APP.toggleSound(this)">${sound ? '🔊' : '🔇'}</button>
    <a class="iconbtn" href="/auth/logout" style="text-decoration:none" aria-label="Sign out" title="تسجيل الخروج · Sign out">🚪</a></header>`;
}
function render(html) { if (malek && (!S || S.done)) malek.questionClosed(); $('#app').innerHTML = html; enhance(); window.scrollTo({ top: 0 }); const h = $('#app h1, #app h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }


/* ================= ENHANCE: scroll reveal + animated numbers ================= */
let revIO = null;
function enhance() {
  const still = reduce();
  if (!still && 'IntersectionObserver' in window) {
    revIO && revIO.disconnect();
    revIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); revIO.unobserve(e.target); } }), { rootMargin: '0px 0px -40px 0px' });
    $$('#app .lrow, #app .badge, #app .soon, #app .endstats > div, #app .m, #app .uhero').forEach((el, i) => { el.classList.add('rv'); el.style.transitionDelay = (i % 6) * 60 + 'ms'; revIO.observe(el); });
  }
  $$('#app [data-count]').forEach(el => {
    const end = +el.dataset.count, suf = el.dataset.suf || '';
    if (still || !end) { el.textContent = end + suf; return; }
    const t0 = performance.now(), dur = 900;
    const step = t => { const k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3))); el.textContent = v + suf; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}

/* ================= WELCOME ================= */
function welcome() {
  S = null;
  render(`<main class="welcome">
    <div class="wcard">
      <img class="wlogo" src="assets/logo.png" alt="International Education Egypt logo" width="200" height="200">
      <h1>Grade 6 <span class="gt">Math Quest</span></h1>
      <p class="lead">${Q.length} questions from your revision sheets and classwork, in ${UNITS.length} units. Answer, learn from every mistake, earn stars and badges!</p>
      <form id="nameForm" class="nameform"><label for="nm">What's your name?</label>
        <div class="nrow"><input id="nm" class="ans" maxlength="40" autocomplete="off" placeholder="Type your name" value="${esc(ST.name)}"><button class="btn" type="submit">Start ▶</button></div></form>
      ${rulesHTML()}
      ${!canSave ? '<p class="warn">⚠️ This browser is blocking storage, so progress will only last until you close the page.</p>' : ''}
    </div></main>`);
  $('#nameForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#nm').value.trim(); if (!v) { $('#nm').classList.add('no'); $('#nm').focus(); toast('Please type your name first ✏️'); return; } ST.name = v; save(); beep('tap'); hub(); });
}
function rulesHTML() {
  return `<details class="rules"><summary>📏 How scoring works</summary><ul>
    <li><b>Every question counts.</b> You must check an answer before you can move on — no skipping.</li>
    <li><b>Correct answer:</b> +10 XP, plus a streak bonus of +2 for every extra correct answer in a row (up to +10).</li>
    <li><b>Wrong answer:</b> no XP. You see the correct answer and the steps to solve it.</li>
    <li><b>Accuracy</b> = correct answers ÷ answers checked × 100. <b>Completion</b> = questions answered ÷ questions in the round.</li>
    <li><b>Stars</b> (per lesson/unit, once every question is answered): ★★★ 90%+, ★★ 70%+, ★ 50%+.</li>
    <li>Progress is saved on this device only.</li></ul></details>`;
}

/* ================= QUARTER TABS ================= */
const QUARTERS = [
  { n: 1, ready: true, icon: '🚀', tag: 'Open now' },
  { n: 2, ready: true, icon: '🌱', tag: 'Open now' },
  { n: 3, icon: '🔭', tag: 'Coming soon' },
  { n: 4, icon: '🏁', tag: 'Coming soon' },
];
function quarterCards() {
  return `<div class="qgrid">${QUARTERS.map((q, i) => { const QQ = qsIn(q.n), UU = unitsIn(q.n), s = statsFor(QQ); return q.ready && QQ.length
    ? `<button class="qcard ready" style="animation-delay:${i * .07}s" onclick="APP.quarter(${q.n})" aria-label="Quarter ${q.n}: ${UU.length} units, ${QQ.length} questions. Open.">
        <span class="qnum" aria-hidden="true">Q${q.n}</span><span class="qtag">${q.tag}</span><span class="qic" aria-hidden="true">${q.icon}</span>
        <h3>Quarter ${q.n}</h3><p>${UU.length} unit${UU.length > 1 ? 's' : ''} · ${QQ.length} questions</p>
        <div class="qprog" role="progressbar" aria-label="Quarter ${q.n} completion" aria-valuenow="${s.completion || 0}" aria-valuemin="0" aria-valuemax="100"><i style="width:${s.completion || 0}%"></i></div>
        <span class="qgo">${s.attempted ? 'Continue' : 'Start'} Quarter ${q.n} →</span></button>`
    : `<button class="qcard later" style="animation-delay:${i * .07}s" onclick="APP.quarter(${q.n})" aria-label="Quarter ${q.n}: coming soon">
        <span class="qnum" aria-hidden="true">Q${q.n}</span><span class="qtag">🔒 ${q.tag}</span><span class="qic" aria-hidden="true">${q.icon}</span>
        <h3>Quarter ${q.n}</h3><p>New units and lessons are on the way.</p><span class="qgo">Coming soon</span></button>`; }).join('')}</div>`;
}
function quarterPage(n) {
  S = null; if (!ST.name) return welcome();
  let h = header() + `<main><button class="back" onclick="APP.home()">← Home</button>`;
  const QQ = qsIn(n), UU = unitsIn(n);
  if (QUARTERS[n - 1].ready && QQ.length) {
    CQ = n; const s = statsFor(QQ);
    h += `<section class="uhero qhero" style="--uc:#6d4aff"><span class="ui big" aria-hidden="true">${QUARTERS[n - 1].icon}</span><div><span class="un">Grade 6 Math Quest</span><h1>Quarter ${n} · <span class="gt">Units &amp; lessons</span></h1>
      <p>${UU.length} unit${UU.length > 1 ? 's' : ''} · ${UU.reduce((k, u) => k + lessonsOf(u.id).length, 0)} lessons · ${QQ.length} questions · Completion <b>${s.completion}%</b> · Accuracy <b>${accTxt(s.accuracy)}</b></p>
      <div class="uacts"><button class="btn" onclick="APP.pickMixed(${n})">🏆 Mixed challenge</button><button class="btn ghost" onclick="APP.report()">📊 My report</button></div></div></section>
      <h2 class="sec">Units in <span class="gt">Quarter ${n}</span></h2><div class="grid">`;
    UU.forEach((u, i) => {
      const qs = Q.filter(q => q.l === u.id), st = statsFor(qs), ls = lessonsOf(u.id);
      h += `<button class="ucard" style="--uc:${u.color};animation-delay:${i * .05}s" data-n="${String(i + 1).padStart(2, '0')}" onclick="APP.unit('${u.id}')" aria-label="Unit ${i + 1}: ${u.name}. ${st.attempted} of ${st.total} answered.">
      <div class="uh"><span class="ui" aria-hidden="true">${u.icon}</span>${ring(st.completion, u.color)}</div>
      <span class="un">Unit ${i + 1}</span><h3>${u.name}</h3>
      <ul class="ulist">${ls.map(l => `<li><b>${l.code}</b> ${l.name}</li>`).join('')}</ul>
      <div class="meta"><span>${qs.length} questions · ${ls.length} lesson${ls.length > 1 ? 's' : ''}</span><span class="stars">${starStr(st.stars)}</span></div>
      <div class="meta2"><span>Accuracy: <b>${accTxt(st.accuracy)}</b></span>${st.mistakes ? `<span class="mk">${st.mistakes} to fix</span>` : ''}</div></button>`;
    });
    h += `<button class="ucard final" onclick="APP.pickMixed(${n})"><div class="uh"><span class="ui">🏆</span></div><h3>Mixed Challenge</h3><p>Questions from every Quarter ${n} unit, shuffled. 20, 40 or all ${QQ.length}.</p></button></div>`;
  } else {
    h += `<div class="soon"><div class="soonic" aria-hidden="true">${QUARTERS[n - 1].icon}</div><span class="soonpill">Coming soon</span><h1>Quarter ${n}</h1><p>New units, lessons and challenges for Quarter ${n} are on the way. Keep practising to be ready!</p><button class="btn" onclick="APP.quarter(1)">Go to Quarter 1</button></div>`;
  }
  render(h + '</main>');
}
(function () { const st = document.createElement('style'); st.textContent = `
.qgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.qcard{position:relative;overflow:hidden;border:1px solid #fff;border-radius:28px;padding:22px 20px 18px;text-align:left;display:flex;flex-direction:column;gap:6px;min-height:230px;box-shadow:var(--shadow);background:#fff;color:var(--navy);transition:transform .35s var(--ease),box-shadow .35s var(--ease);animation:pop .5s both}
.qcard:hover{transform:translateY(-6px);box-shadow:var(--s3)}
.qcard h3{font-size:26px;font-weight:900;margin-top:auto}.qcard p{margin:0;color:var(--muted);font-weight:600;font-size:14px}
.qnum{position:absolute;right:12px;top:-6px;font:900 96px var(--fd);line-height:1;color:transparent;-webkit-text-stroke:2px rgba(109,74,255,.14)}
.qtag{align-self:flex-start;font:800 11px var(--fb);letter-spacing:.12em;text-transform:uppercase;padding:5px 11px;border-radius:999px;background:var(--peach);color:#b4421f}
.qic{font-size:40px;margin-top:6px}
.qgo{font:800 14px var(--fd);color:var(--royal);margin-top:6px}
.qprog{height:8px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden;margin-top:6px}.qprog i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--teal),var(--gold),var(--coral))}
.qcard.ready{color:#fff;background:radial-gradient(300px 200px at 100% 0,rgba(20,196,180,.45),transparent 60%),radial-gradient(260px 200px at 0 100%,rgba(255,122,89,.35),transparent 60%),linear-gradient(140deg,var(--navy),#4b2fd6)}
.qcard.ready p{color:#d9d3ff}.qcard.ready .qtag{background:rgba(127,245,228,.18);color:#7ff5e4}.qcard.ready .qnum{-webkit-text-stroke-color:rgba(255,255,255,.18)}.qcard.ready .qgo{color:#ffe08a}
.qcard.later{background:linear-gradient(160deg,#fff,#f4f1ff)}.qcard.later .qic{filter:grayscale(.3);opacity:.85}.qcard.later .qgo{color:var(--muted)}
.ulist{list-style:none;margin:6px 0 2px;padding:0;display:flex;flex-direction:column;gap:5px}
.ulist li{font-size:13.5px;font-weight:600;color:var(--ink);display:flex;gap:8px;align-items:baseline;line-height:1.3}
.ulist li b{flex:none;font:800 11.5px var(--fd);padding:2px 7px;border-radius:7px;background:color-mix(in srgb,var(--uc,var(--royal)) 12%,#fff);color:color-mix(in srgb,var(--uc,var(--royal)) 70%,var(--navy))}
.qhero h1{font-size:38px}
.soon{border-radius:30px;box-shadow:var(--s3);padding:48px 22px;text-align:center;margin-top:16px;position:relative;overflow:hidden;background:radial-gradient(400px 220px at 0 0,#ece6ff,transparent 70%),radial-gradient(400px 220px at 100% 100%,#d9f7f2,transparent 70%),#fff}
.soon h1{font-size:46px;font-weight:900;margin:10px 0 6px;background:var(--gradtext);-webkit-background-clip:text;background-clip:text;color:transparent}.soon p{color:var(--muted);max-width:460px;margin:0 auto 18px;font-size:17px;line-height:1.55}
.soonic{font-size:72px;animation:floaty 3s ease-in-out infinite}.soonpill{display:inline-block;background:var(--peach);color:#b4421f;font-weight:800;border-radius:999px;padding:6px 16px;text-transform:uppercase;letter-spacing:.12em;font-size:12px}
@media (max-width:960px){.qgrid{grid-template-columns:repeat(2,1fr)}}
@media (max-width:640px){.qgrid{gap:12px}.qcard{min-height:190px;padding:18px 16px}.qcard h3{font-size:21px}.qnum{font-size:70px}.qic{font-size:32px}.qhero h1,.soon h1{font-size:30px}}
@media (max-width:380px){.qgrid{grid-template-columns:1fr}}
.exb{padding:20px}.exq{margin:18px 0 6px;font-size:18px}
.exu{border:1px solid #e6e2f5;border-radius:14px;margin:8px 0;padding:6px 14px 12px}.exu legend{font-weight:800;padding:0 6px}
.exl{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:6px 16px}
.exu label{display:flex;gap:8px;align-items:flex-start;cursor:pointer;line-height:1.35}.exu input{width:18px;height:18px;margin-top:1px;flex:none;accent-color:#5b3fd6}
.exrow{display:flex;flex-wrap:wrap;gap:14px;margin-bottom:6px}.exrow label{display:flex;flex-direction:column;gap:4px;font-weight:700;flex:1 1 220px}
.exrow input,.exrow select{padding:9px 11px;border:1px solid #d8d4ee;border-radius:10px;font:inherit;background:#fff}
.otests{display:flex;flex-direction:column;gap:10px}.otest{display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center;justify-content:space-between;background:#fff;border-radius:18px;padding:12px 16px;box-shadow:var(--shadow);border-left:6px solid var(--gold)}
.otest small{display:block;color:var(--muted);font-weight:600;margin-top:2px}
.exact{white-space:nowrap}td.exact{white-space:normal}.exact .btn{margin:2px}
.opt.picked{outline:3px solid #5b3fd6;outline-offset:2px}
.fb.saved{border:2px dashed #c9c3f0;background:#f7f5ff;border-radius:16px;padding:12px 16px}.fb.saved h4{margin:0 0 4px}
.ya{margin-bottom:6px;color:#b3261e}
`; document.head.appendChild(st); })();

/* ================= HUB ================= */
function hub() {
  S = null; if (!ST.name) return welcome();
  const all = statsFor(Q), earned = Object.keys(ST.badges).length;
  let h = header();
  const nextU = UNITS.find(u => Q.some(q => q.l === u.id && !ST.rec[q.id])) || UNITS[0];
  h += `<main><section class="hero"><div class="hshapes" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><span class="g g1">½</span><span class="g g2">×</span><span class="g g3">|x|</span></div>
      <div class="hl"><span class="eyebrow">✦ Grade 6 Math Quest</span><p class="hi">Welcome back,</p><h1>${esc(ST.name)}&nbsp;<span class="wave">👋</span></h1>
      <p class="hsub">Ready to make <span class="gt">fractions, decimals &amp; integers</span> click? Pick up where you left off, or open a <b>quarter</b> to explore every unit and lesson.</p>
      <div class="hcta"><button class="btn" onclick="APP.unit('${nextU.id}')">▶ Continue: ${nextU.name}</button><button class="btn ghost" onclick="APP.pickMixed()">🏆 Mixed challenge</button></div>
      <div class="hstats"><span><b>${all.attempted}</b>/${all.total} answered</span><span>Accuracy <b>${accTxt(all.accuracy)}</b></span><span>🏅 <b>${earned}</b>/${BADGES.length} badges</span></div>
      <div class="hbar" role="progressbar" aria-valuenow="${all.completion || 0}" aria-valuemin="0" aria-valuemax="100" aria-label="Overall completion"><i style="width:${all.completion || 0}%"></i></div></div>
      <div class="hart"><div class="lring"><div><img class="hlogo" src="assets/logo.png" alt="" width="150" height="150"></div></div>
      <div class="htile t1"><b data-count="${all.completion || 0}" data-suf="%">${all.completion || 0}%</b><small>Complete</small></div>
      <div class="htile t2"><b ${all.accuracy === null ? '' : `data-count="${all.accuracy}" data-suf="%"`}>${all.accuracy === null ? '—' : all.accuracy + '%'}</b><small>Accuracy</small></div>
      <div class="htile t3"><small>XP earned</small><b data-count="${ST.xp}">${ST.xp}</b></div></div></section>
    ${ST.open.length ? `<h2 class="sec">Continue your <span class="gt">test</span></h2>${openList(3)}<p><button class="linkbtn" onclick="APP.exams()">See all my tests →</button></p>` : ''}
    <h2 class="sec">Choose your <span class="gt">quarter</span></h2>${quarterCards()}`;
  h += `<div class="grid" style="margin-top:16px"><button class="ucard final alt" onclick="APP.report()"><div class="uh"><span class="ui">📊</span></div><h3>My Performance Report</h3><p>See accuracy by unit and lesson, what to practise next, and your badges.</p></button>
      <button class="ucard final" onclick="APP.exams()"><div class="uh"><span class="ui">📝</span></div><h3>My tests &amp; exams</h3><p>Continue a saved test, see the ones you solved, or build a new exam from the lessons you choose.</p></button></div>
    <h2 class="sec">Your <span class="gt">badges</span></h2><div class="badges">${BADGES.map(b => `<div class="badge ${ST.badges[b.id] ? 'got' : ''}" title="${b.d}"><span>${b.icon}</span><b>${b.name}</b><small>${b.d}</small></div>`).join('')}</div>
    ${rulesHTML()}
    ${INVALID.length ? `<p class="warn">⚠️ ${INVALID.length} question(s) failed validation and are hidden: ${INVALID.map(x => x.id).join(', ')}</p>` : ''}
    <p class="foot">Not ${esc(ST.name)}? <button class="linkbtn" onclick="APP.changeName()">Change name</button></p></main>`;
  render(h);
}

/* ================= UNIT PAGE ================= */
function unitPage(uid) {
  S = null; CQ = qrOf(unitOf(uid)); const u = unitOf(uid), idx = unitNo(u) - 1, ls = lessonsOf(uid), qs = Q.filter(q => q.l === uid), s = statsFor(qs);
  let h = header();
  h += `<main><button class="back" onclick="APP.quarter(${qrOf(u)})">← Quarter ${qrOf(u)}</button>
    <section class="uhero" style="--uc:${u.color}"><span class="ui big" aria-hidden="true">${u.icon}</span><div><span class="un">Unit ${idx + 1}</span><h1>${u.name}</h1>
      <p>${qs.length} questions · ${ls.length} lesson${ls.length > 1 ? 's' : ''} · Completion <b>${s.completion}%</b> · Accuracy <b>${accTxt(s.accuracy)}</b></p>
      <div class="uacts"><button class="btn" onclick="APP.play('unit','${uid}')">▶ Play whole unit (${qs.length})</button>
      ${qs.length > 10 ? `<button class="btn ghost" onclick="APP.play('unit10','${uid}')">⚡ Quick 10</button>` : ''}
      ${u.video || u.board ? `<button class="btn ghost" onclick="APP.video('${uid}')">${u.board ? '🎬 Videos' : '🎬 Hands-on Video'}</button>` : ''}
      ${s.mistakes ? `<button class="btn ghost warnb" onclick="APP.play('fixunit','${uid}')">🔁 Fix ${s.mistakes} mistake${s.mistakes > 1 ? 's' : ''}</button>` : ''}</div></div></section>
    <h2 class="sec">Lessons in this <span class="gt">unit</span></h2><div class="lessons">`;
  ls.forEach((l, i) => {
    const ss = statsFor(l.qs);
    h += `<div class="lrow" style="--uc:${u.color}"><div class="lcode">${l.code}</div><div class="linfo"><h3>${l.name}</h3>
      <div class="lbar" role="progressbar" aria-label="${l.name} completion" aria-valuenow="${ss.completion}" aria-valuemin="0" aria-valuemax="100"><i style="width:${ss.completion}%"></i></div>
      <small>${ss.attempted}/${ss.total} answered · Accuracy ${accTxt(ss.accuracy)}${ss.mistakes ? ` · <span class="mk">${ss.mistakes} to fix</span>` : ''}</small></div>
      <span class="stars">${starStr(ss.stars)}</span>${TEACH[l.code] ? `<button class="btn sm teachb" onclick="APP.teach('${uid}','${l.code}')" aria-label="Teach me: lesson ${l.code} ${l.name}">📖 Teach me</button>` : ''}${INFO[l.code] ? `<button class="btn sm infob" onclick="APP.info('${uid}','${l.code}')" aria-label="Infographic: lesson ${l.code} ${l.name}">🎨 Infographic</button>` : ''}<button class="btn sm" onclick="APP.play('lesson','${uid}',${i})" aria-label="Play lesson ${l.code} ${l.name}">Play ${l.qs.length}</button></div>`;
  });
  render(h + '</div></main>');
}

/* ================= HANDS-ON VIDEO ================= */
function videoPage(uid) {
  S = null; const u = unitOf(uid);
  if (!u || !(u.video || u.board)) return unitPage(uid);
  CQ = qrOf(u);
  render(header() + `<main><button class="back" onclick="APP.unit('${uid}')">← ${esc(u.name)}</button>
    <section class="uhero" style="--uc:${u.color}"><span class="ui big" aria-hidden="true">🎬</span><div><span class="un">${u.board ? 'Videos' : 'Hands-on Video'}</span><h1>${u.name}</h1></div></section>
    ${u.board ? `<iframe src="${u.board}" title="${esc(u.name)} — whiteboard lesson" style="display:block;width:100%;height:min(900px,88vh);margin-top:16px;border:0;border-radius:20px;background:#fbfaf6"></iframe>` : ''}
    ${u.video ? `<video src="${u.video}" controls playsinline style="display:block;width:100%;max-height:70vh;margin-top:16px;border-radius:20px;background:#000"></video>` : ''}
    <div class="actions center"><button class="btn" onclick="APP.unit('${uid}')">← Back to ${esc(u.name)}</button></div></main>`);
  scrollTo(0, 0);
}

/* ================= TEACH ME (lesson explanation) ================= */
const TEACH = window.TEACH || {};
function teachPage(uid, code) {
  S = null; const u = unitOf(uid), i = lessonsOf(uid).findIndex(l => l.code === code), l = lessonsOf(uid)[i], t = TEACH[code];
  if (!t || !l) return unitPage(uid);
  CQ = qrOf(u);
  render(header() + `<main class="teach"><button class="back" onclick="APP.unit('${uid}')">← ${esc(u.name)}</button>
    <section class="uhero" style="--uc:${u.color}"><span class="ui big" aria-hidden="true">📖</span><div><span class="un">Teach me · ${l.code}</span><h1>${t.title}</h1>
      <p>Lesson: ${esc(l.name)} · Read the steps and the examples, then practise.</p></div></section>
    <div class="tw-body" style="--uc:${u.color}">${t.html}</div>
    <div class="actions center"><button class="btn" onclick="APP.play('lesson','${uid}',${i})">▶ Practise this lesson (${l.qs.length})</button><button class="btn ghost" onclick="APP.unit('${uid}')">Back to lessons</button></div></main>`);
  scrollTo(0, 0);
}

/* ================= INFOGRAPHIC (how-to-solve poster) ================= */
const INFO = window.INFO || {};
function infoPage(uid, code) {
  S = null; const u = unitOf(uid), i = lessonsOf(uid).findIndex(l => l.code === code), l = lessonsOf(uid)[i], g = INFO[code];
  if (!g || !l) return unitPage(uid);
  CQ = qrOf(u);
  const [lo, hi] = g.loop || [-1, -1];
  const stepsHTML = g.steps.map((st, k) => `${k === lo ? `<div class="ig-loop">🔁 Repeat steps ${lo + 1}–${hi + 1} until there are no digits left to bring down</div>` : ''}
    <div class="ig-step${k >= lo && k <= hi ? ' inloop' : ''}" style="animation-delay:${k * .08}s">
      <div class="ig-num"><b>${k + 1}</b><span aria-hidden="true">${st.icon}</span></div>
      <div class="ig-txt"><h3>${st.t}</h3><p>${st.d}</p></div>
      <div class="ig-board">${st.b}</div></div>`).join('<div class="ig-link" aria-hidden="true">▼</div>');
  render(header() + `<main class="info"><button class="back" onclick="APP.unit('${uid}')">← ${esc(u.name)}</button>
    <article class="ig" style="--uc:${u.color}" aria-label="Infographic: ${esc(g.title)}">
      <div class="ig-head"><img src="assets/logo.png" alt="" width="64" height="64"><div><span class="ig-tag">${l.code} · ${esc(l.name)}</span><h1>${g.title}</h1>
        <p>Step-by-step · Grade 6 Math Quest</p></div></div>
      <div class="ig-ex"><span>Example</span><b>${g.example}</b></div>
      <div class="ig-steps">${stepsHTML}</div>
      <div class="ig-foot"><div class="ig-warn"><h4>⚠️ Watch out</h4><p>${g.warn}</p></div><div class="ig-check"><h4>✅ Check it</h4><p>${g.check}</p></div></div>
      <div class="ig-ans">🏁 ${g.answer}</div>
    </article>
    <div class="actions center"><button class="btn" onclick="APP.play('lesson','${uid}',${i})">▶ Practise this lesson (${l.qs.length})</button>${TEACH[code] ? `<button class="btn ghost" onclick="APP.teach('${uid}','${code}')">📖 Teach me</button>` : ''}<button class="btn ghost" onclick="window.print()">🖨️ Print</button></div></main>`);
}

/* ================= SESSION ================= */
// Unfinished tests live in ST.open (written on creation for exams, and after every answer), so closing the page never loses one.
const elapsed = () => S.prior + Math.round((Date.now() - S.start) / 1000);
function keep() {
  if (!S.slot) { S.slot = { id: S.t0 }; ST.open = [S.slot, ...ST.open.sort((a, b) => b.d - a.d)].slice(0, 50); }
  Object.assign(S.slot, { d: Date.now(), kind: S.kind, scope: S.scope, label: S.label, uid: S.kind === 'exam' ? { lessons: S.uid.lessons } : typeof S.uid === 'object' ? null : S.uid, li: S.li,
    ids: S.qs.map(q => q.id), res: S.results, streak: S.streak, bestStreak: S.bestStreak, xp: S.xp, secs: elapsed() });
}
function resume(id) {
  const o = ST.open.find(x => x.id === id); if (!o) return examsPage();
  const qs = o.ids.map(x => byId[x]).filter(Boolean), results = o.res.filter(r => byId[r.id]);   // skip questions that no longer exist
  if (!qs.length) { ST.open = ST.open.filter(x => x !== o); save(); toast('The questions of this test are no longer in the app'); return examsPage(); }
  const li = o.kind === 'lesson' ? lessonsOf(o.uid).findIndex(l => 'l:' + l.code === o.scope) : o.li;   // lesson order may have changed
  if (['lesson', 'unit', 'unit10', 'fixunit', 'mixed'].includes(o.kind)) lastPlay = [o.kind, o.uid, li];
  S = { kind: o.kind, uid: o.uid, li, scope: o.scope, label: o.label, qs, i: results.length, results, streak: o.streak, bestStreak: o.bestStreak, xp: o.xp, newBadges: [], t0: o.id, start: Date.now(), prior: o.secs, slot: o, done: false };
  results.length >= qs.length ? finish() : renderQ();
}
function dropTest(id) {
  const o = ST.open.find(x => x.id === id); if (!o) return;
  modal(`<h3>Delete this test?</h3><p><b>${esc(o.label)}</b> — ${o.res.length} of ${o.ids.length} answered. You won't be able to continue it.</p>
    <div class="mrow"><button class="btn ghost" data-act="no">Keep it</button><button class="btn danger" data-act="yes">Delete</button></div>`, a => { if (a === 'yes') { ST.open = ST.open.filter(x => x !== o); save(); examsPage(); } });
}
function openList(max) {
  return `<div class="otests">${ST.open.slice().sort((a, b) => b.d - a.d).slice(0, max).map(o => `<div class="otest"><div><b>${o.kind === 'exam' ? '📝' : '✏️'} ${esc(o.label)}</b>
      <small>${new Date(o.d).toLocaleDateString('en-GB')} · ${o.res.length} of ${o.ids.length} answered</small></div>
      <span class="exact"><button class="btn sm" onclick="APP.resume(${o.id})" aria-label="Continue ${esc(o.label)}">▶ Continue</button>${max ? '' : `<button class="btn sm ghost" onclick="APP.dropTest(${o.id})" aria-label="Delete ${esc(o.label)}">🗑️</button>`}</span></div>`).join('')}</div>`;
}
function play(kind, uid, li, fresh) {
  let qs, label, scope;
  if (kind === 'unit') { qs = Q.filter(q => q.l === uid); label = unitOf(uid).name; scope = 'u:' + uid; }
  else if (kind === 'unit10') { qs = shuffle(Q.filter(q => q.l === uid)).slice(0, 10); label = unitOf(uid).name + ' — Quick 10'; scope = 'u10:' + uid; }
  else if (kind === 'fixunit') { qs = Q.filter(q => q.l === uid && ST.rec[q.id] && !ST.rec[q.id].last); label = unitOf(uid).name + ' — Fix mistakes'; scope = 'fix:' + uid; }
  else if (kind === 'lesson') { const l = lessonsOf(uid)[li]; qs = l.qs.slice(); label = `${l.code} ${l.name}`; scope = 'l:' + l.code; }
  else if (kind === 'mixed') { const pool = li ? qsIn(li) : Q; qs = shuffle(pool).slice(0, uid || pool.length); label = (li ? `Quarter ${li} ` : '') + (uid ? `Mixed Challenge — ${uid}` : 'Mixed Challenge — Marathon'); scope = 'mix' + (li ? 'q' + li : '') + (uid || 'all'); }
  else if (kind === 'retry') { qs = shuffle(uid); label = 'Practise missed questions'; scope = 'retry'; }
  else if (kind === 'exam') { qs = uid.qs; label = uid.label; scope = 'exam'; }
  else if (kind === 'redo') { qs = uid.qs; label = uid.label; scope = 'retry'; }
  if (!qs || !qs.length) { toast('Nothing to practise here yet 🎉'); return; }
  const old = !fresh && !['exam', 'retry'].includes(scope) && ST.open.filter(o => o.scope === scope).sort((a, b) => b.d - a.d)[0];
  if (old) return modal(`<h3>Continue where you stopped?</h3><p><b>${esc(old.label)}</b> — you answered ${old.res.length} of ${old.ids.length}.</p>
    <div class="mrow"><button class="btn" data-act="go">▶ Continue</button><button class="btn ghost" data-act="new">Start a new one</button></div>`, a => { if (a === 'go') resume(old.id); else if (a === 'new') play(kind, uid, li, true); });
  S = { kind, uid, li, scope, label, qs, i: 0, results: [], streak: 0, bestStreak: 0, xp: 0, newBadges: [], t0: Date.now(), start: Date.now(), prior: 0, done: false };
  if (kind === 'exam') { keep(); save(); }
  renderQ();
}
function sessionCounts() {
  const correct = S.results.filter(r => r.ok).length, wrong = S.results.length - correct, total = S.qs.length;
  return { correct, wrong, attempted: S.results.length, unanswered: total - S.results.length, total, accuracy: pct(correct, S.results.length), completion: pct(S.results.length, total) };
}
const inExam = () => S && S.kind === 'exam' && !S.done;   // during an exam nothing reveals right/wrong
function accHTML() {
  const c = sessionCounts(), a = c.accuracy;
  if (inExam()) return `<div class="row"><span class="lg">📝 Exam</span><span class="legend"><span>✍️ <b>${c.attempted}</b> answered</span><span>⏳ <b>${c.unanswered}</b> left</span></span><span class="pct">Results at the end</span></div>`;
  const col = a === null ? ['#f1f3f9', '#5b6280'] : a >= 80 ? ['#e3f6ec', '#0b7a4b'] : a >= 50 ? ['#fff4d6', '#8a5a00'] : ['#fde8ea', '#b3261e'];
  return `<div class="row"><span class="lg">🎯 Accuracy</span><span class="legend"><span>✅ <b>${c.correct}</b> correct</span><span>❌ <b>${c.wrong}</b> incorrect</span><span>⏳ <b>${c.unanswered}</b> unanswered</span></span><span class="pct" style="background:${col[0]};color:${col[1]}">${accTxt(a)}</span></div>
  <div class="track" role="img" aria-label="${c.correct} correct, ${c.wrong} incorrect, ${c.unanswered} unanswered out of ${c.total}"><i class="g" style="width:${c.correct / c.total * 100}%"></i><i class="r" style="width:${c.wrong / c.total * 100}%"></i></div>`;
}
function srcChip(q) { return `📄 ${q.file}${q.page ? ` · page ${q.page}` : ''} · Q${q.n} of ${q.of}`; }
function renderQ() {
  const q = S.qs[S.i]; if (malek) malek.questionShown(q.id + ':' + S.t0); Object.assign(S, { answered: false, sel: null, order: null, graph: new Set(), hintShown: false });
  const u = unitOf(q.l), c = sessionCounts();
  let h = header();
  h += `<main class="quiz"><div class="qhead"><button class="back" onclick="APP.leave()">← Exit</button>
      <div class="qtitle"><b>${esc(S.label)}</b><span id="qnum">Question ${S.i + 1} of ${S.qs.length}</span></div></div>
    <div class="progwrap"><div class="prog" role="progressbar" aria-label="Completion" aria-valuenow="${c.completion}" aria-valuemin="0" aria-valuemax="100"><i id="pg" style="width:${c.completion}%"></i></div><span id="pgt">${c.completion}% complete</span></div>
    <div class="acc" id="acc">${accHTML()}</div>
    <article class="card enter" id="card" data-qid="${q.id}" style="--uc:${u.color}">
      <div class="chips"><span class="chip u">${u.icon} ${u.name}</span><span class="chip">${esc(q.sk)}</span><span class="chip src">${srcChip(q)}</span></div>
      <div class="prompt" id="prompt">${q.p}</div>${visOf(q) ? `<div class="visual">${visOf(q)}</div>` : ''}<div id="zone"></div>
      <div id="hintArea" aria-live="polite"></div><div class="actions" id="acts"></div><div id="fb" aria-live="polite"></div></article></main>`;
  render(h);
  setActs(q);
  ({ input: rInput, choice: rChoice, sign: rSign, order: rOrder, nlpick: rNlpick, graph: rGraph, nlmiss: rNlmiss })[q.t](q);
}
function visOf(q) { return q.vis ? q.vis() : q.visHTML ? q.visHTML : q.visNL ? wrapNL(q.visNL) : ''; }
function exvOf(q) { return q.exv ? q.exv() : q.exvNL ? wrapNL(q.exvNL) : ''; }
function setActs(q) {
  const needCheck = ['input', 'order', 'graph', 'nlmiss'].includes(q.t);
  $('#acts').innerHTML = (needCheck ? `<button class="btn" id="checkBtn" onclick="APP.check()">Check ✓</button>` : '') +
    (inExam() ? '' : `<button class="btn ghost sm" id="hintBtn" onclick="APP.hint()">💡 Hint</button>`) + `<span class="nextlock">Answer to unlock <b>Next</b> 🔒</span>`;
}
function hint() { if (S.answered || S.hintShown) return; S.hintShown = true; $('#hintArea').innerHTML = `<div class="hintbox">💡 ${S.qs[S.i].hint}</div>`; $('#hintBtn').disabled = true; beep('tap'); if (malek) malek.help(); }
const steps = arr => `<ol>${arr.map(x => `<li>${x}</li>`).join('')}</ol>`;

/* ---- renderers ---- */
function partsHTML(q) {
  return '<div class="parts">' + q.parts.map((p, k) => `<div class="part ${p.lab ? 'block' : ''}">${p.lab ? `<label class="lab" for="in${k}">${p.lab}</label>` : ''}<div class="irow">${p.pre || ''}<input class="ans" id="in${k}" autocomplete="off" inputmode="text" ${p.lab ? '' : `aria-label="Answer${q.parts.length > 1 ? ' ' + (k + 1) : ''}"`}>${p.post ? `<span class="post">${p.post}</span>` : ''}<span class="preview" id="pv${k}" aria-hidden="true"></span></div></div>`).join('') + '</div>';
}
function bindParts(q, focus) {
  q.parts.forEach((p, k) => { const el = $('#in' + k);
    el.addEventListener('input', () => { el.classList.remove('no'); const pv = $('#pv' + k); if (!pv) return; const pp = parseNum(el.value); pv.innerHTML = pp && pp.frac ? '= ' + prettyParsed(pp) : ''; });
    el.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (S.answered) next(); else if (k < q.parts.length - 1) $('#in' + (k + 1)).focus(); else check(); } }); });
  if (focus) setTimeout(() => $('#in0') && $('#in0').focus({ preventScroll: true }), 300);
}
function rInput(q) { $('#zone').innerHTML = partsHTML(q) + `<div class="tip">Type fractions like <b>3/4</b>, mixed numbers like <b>2 3/4</b> (with a space), and negatives with <b>-</b>.</div>`; bindParts(q, true); }
function rChoice(q) { $('#zone').innerHTML = `<div class="opts" role="group" aria-label="Answer choices">${q.opts.map(o => `<button class="opt" data-v="${esc(o.v)}" onclick="APP.pickChoice(this)">${o.h}</button>`).join('')}</div>`; }
function rSign(q) {
  $('#zone').innerHTML = `<div class="signbox"><span>${q.L}</span><span class="qm" id="qm" aria-hidden="true">?</span><span>${q.R}</span></div>
   <div class="opts" role="group" aria-label="Choose a sign">${(q.signs || ['>', '<', '=']).map(s => `<button class="opt" data-v="${s}" aria-label="${{ '>': 'greater than', '<': 'less than', '=': 'equal to', '≠': 'not equal to' }[s]}" onclick="APP.pickSign(this)">${s === '>' ? '&gt;' : s === '<' ? '&lt;' : s}</button>`).join('')}</div>`;
}
function rOrder(q) { S.order = { pool: shuffle(q.tiles.map((t, i) => i)), slots: Array(q.tiles.length).fill(null) }; drawOrder(q); }
function drawOrder(q, focusPool) {
  const o = S.order, lockd = S.answered;
  const tile = (i, where, k) => `<button class="tile" ${lockd ? 'disabled' : ''} data-i="${i}" aria-label="${stripTags(q.tiles[i].h)}${where === 'slot' ? `, in position ${k + 1}. Press to remove.` : '. Press to place.'}" onclick="APP.moveTile('${where}',${k})">${q.tiles[i].h}</button>`;
  $('#zone').innerHTML = `<div class="ozone"><div class="olabel">${q.dir === 'up' ? '⬆ Least → Greatest' : '⬇ Greatest → Least'} — tap numbers to place them</div>
    <div class="slots">${o.slots.map((s, k) => `<div class="slot"><span aria-hidden="true">${k + 1}</span>${s !== null ? tile(s, 'slot', k) : ''}</div>`).join('')}</div>
    <div class="olabel" style="margin-top:12px">Numbers</div>
    <div class="pool">${o.pool.map((s, k) => tile(s, 'pool', k)).join('') || '<span class="tip" style="align-self:center">All placed! Press Check ✓ (tap a number to take it back)</span>'}</div></div>`;
  const cb = $('#checkBtn'); if (cb && !S.answered) cb.disabled = o.slots.includes(null);
  if (focusPool) { const t = $('.pool .tile') || $('#checkBtn'); t && t.focus(); }
}
function moveTile(where, k) {
  if (S.answered) return; const o = S.order, q = S.qs[S.i]; beep('tap');
  if (where === 'pool') { const t = o.pool.splice(k, 1)[0]; o.slots[o.slots.indexOf(null)] = t; } else { o.pool.push(o.slots[k]); o.slots[k] = null; }
  drawOrder(q, true);
}
const NL5 = { min: -5, max: 5, step: 1, labels: 'all' };
function rNlpick(q) { $('#zone').innerHTML = `<div class="opts lines" role="group" aria-label="Number line choices">${shuffle(q.pts).map((v, i) => `<button class="opt" data-v="${v}" aria-label="Choice ${String.fromCharCode(65 + i)}" onclick="APP.pickChoice(this)"><span class="optl" aria-hidden="true">${String.fromCharCode(65 + i)}</span>${NL({ ...NL5, points: [{ v, c: q.c }] })}</button>`).join('')}</div>`; }
function rGraph(q) {
  $('#zone').innerHTML = `<div class="nlwrap" ${q.line.vertical ? 'style="max-width:200px"' : ''}>${NL({ ...q.line, interactive: true, id: 'gline' })}</div><div class="nlhelp">👆 Tap (or Tab + Enter) a tick mark to place a point. Tap it again to remove it. <b>${q.a.length} point${q.a.length > 1 ? 's' : ''}</b> needed · placed: <b id="gcount">0</b></div>` + (q.parts ? `<div class="gparts">${partsHTML(q)}</div>` : '');
  if (q.parts) bindParts(q, false);
  $$('#gline .hit').forEach(g => { const tog = () => { if (S.answered) return; const v = +g.dataset.v; S.graph.has(v) ? S.graph.delete(v) : S.graph.add(v); g.setAttribute('aria-pressed', S.graph.has(v)); beep('tap'); drawGraphPts(q); };
    g.setAttribute('aria-pressed', 'false'); g.addEventListener('click', tog); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tog(); } }); });
  drawGraphPts(q);
}
function drawGraphPts(q, marks) {
  let s = [...S.graph].map(v => { const col = marks ? (q.a.includes(v) ? '#16a34a' : '#dc2626') : '#1d4fd8', P = nlPos(q.line, v); return `<circle class="pt" cx="${P.x}" cy="${P.y}" r="9" fill="${col}"/>`; }).join('');
  if (marks) q.a.filter(v => !S.graph.has(v)).forEach(v => { const P = nlPos(q.line, v); s += `<circle cx="${P.x}" cy="${P.y}" r="9" fill="none" stroke="#16a34a" stroke-width="3" stroke-dasharray="4 3"/>`; });
  $('#gline .pts').innerHTML = s; const gc = $('#gcount'); if (gc) gc.textContent = S.graph.size;
  const cb = $('#checkBtn'); if (cb && !S.answered) cb.disabled = S.graph.size === 0;
}
function rNlmiss(q) {
  const L = q.line, w = 660, labs = []; for (let v = L.min; v <= L.max; v += L.step) if (!q.blanks.includes(v)) labs.push(v);
  let h = `<div class="nlwrap"><div class="nlm">${NL({ ...L, labels: labs })}`;
  q.blanks.forEach((v, k) => { h += `<input class="ans" id="in${k}" autocomplete="off" style="left:${nlX(L, v) / w * 100}%" aria-label="Missing number ${k + 1} of ${q.blanks.length}">`; });
  $('#zone').innerHTML = h + '</div></div><div class="nlhelp">Type the number that belongs in each box. Use - for negatives.</div>';
  q.parts = q.blanks.map(v => ({ a: v })); bindParts(q, true);
}

/* ---- checking ---- */
function nudge(msg) { $('#hintArea').innerHTML = `<div class="hintbox">✏️ ${msg}</div>`; }
function check() {
  if (!S || S.done) return; if (S.answered) return next();
  const q = S.qs[S.i];
  if (q.t === 'order' && S.order.slots.includes(null)) { nudge('Place every number first.'); return; }
  if (q.t === 'graph' && S.graph.size === 0) { nudge('Tap the number line to place your point' + (q.a.length > 1 ? 's' : '') + ' first.'); return; }
  if (q.t === 'input' || q.t === 'nlmiss' || (q.t === 'graph' && q.parts)) {
    const vals = q.parts.map((p, k) => $('#in' + k).value.trim()), empty = vals.findIndex(v => !v);
    if (empty >= 0) { nudge('Type an answer in every box first.'); $('#in' + empty).focus(); return; }
    const parsed = vals.map(parseNum), bad = parsed.findIndex(p => !p);
    if (bad >= 0) { nudge('Hmm, I can\'t read that. Use numbers like 12, -5, 3.75, 3/4 or 2 3/4.'); $('#in' + bad).focus(); return; }
    const needD = q.parts.findIndex((p, k) => p.dec && parsed[k].frac);
    if (needD >= 0) { nudge('Write your answer as a <b>decimal</b> number (like 0.3), not a fraction.'); $('#in' + needD).focus(); return; }
    const needF = q.parts.findIndex((p, k) => p.f && !parsed[k].frac && !Number.isInteger(p.a));
    if (needF >= 0 && Math.abs(parsed[needF].v - q.parts[needF].a) < 1e-9) { nudge('Correct value — now write it as a <b>fraction</b> (like 3/4) or mixed number!'); $('#in' + needF).focus(); return; }
  }
  grade();
}
function gradeParts(q) {
  const res = q.parts.map((p, k) => { const pp = parseNum($('#in' + k).value); return pp && Math.abs(pp.v - p.a) < 1e-9 ? pp : null; });
  q.parts.forEach((p, k) => { const el = $('#in' + k); el.disabled = true; if (inExam()) return; el.classList.add(res[k] ? 'ok' : 'no'); el.setAttribute('aria-invalid', !res[k]); });
  return res;
}
function grade() {
  const q = S.qs[S.i]; let ok = false, note = '', given = '';
  if (q.t === 'input' || q.t === 'nlmiss') {
    const res = gradeParts(q); ok = res.every(Boolean); given = q.parts.map((p, k) => $('#in' + k).value).join(', ');
    if (ok && res.find(pp => pp && pp.frac && gcd(pp.n, pp.d) > 1)) note = `Tip: always simplify! Simplest form: ${q.parts.map(p => p.show || fmt(p.a)).join(', ')}`;
  } else if (q.t === 'choice' || q.t === 'sign' || q.t === 'nlpick') {
    ok = String(S.sel) === String(q.a); given = String(S.sel);
    $$('#zone .opt').forEach(b => { b.disabled = true; if (inExam()) { if (b.dataset.v === String(S.sel)) b.classList.add('picked'); } else if (b.dataset.v === String(q.a)) b.classList.add('ok'); else if (b.dataset.v === String(S.sel)) b.classList.add('no'); });
    if (q.t === 'sign' && !inExam()) $('#qm').classList.add(ok ? 'okf' : 'nof');
  } else if (q.t === 'order') {
    const vals = S.order.slots.map(i => q.tiles[i].v), want = q.tiles.map(t => t.v).sort((a, b) => q.dir === 'up' ? a - b : b - a);
    ok = vals.every((v, k) => v === want[k]); given = vals.join(', '); S.answered = true; drawOrder(q);
    if (!inExam()) $$('.slots .tile').forEach((b, k) => b.classList.add(vals[k] === want[k] ? 'ok' : 'no'));
  } else if (q.t === 'graph') {
    let partsOk = true; if (q.parts) partsOk = gradeParts(q).every(Boolean);
    ok = S.graph.size === q.a.length && q.a.every(v => S.graph.has(v)) && partsOk; given = [...S.graph].join(', ');
    S.answered = true; drawGraphPts(q, !inExam());
  }
  S.answered = true; S.results.push({ id: q.id, ok, given });
  const r = ST.rec[q.id] || { a: 0, c: 0, last: null };
  const wasWrong = r.last === false;
  r.a++; if (ok) r.c++; r.last = ok; r.ts = Date.now(); ST.rec[q.id] = r;
  const exam = inExam();
  feedback(ok, q, note); keep(); save();
  if (exam) return;   // badges would hint at right/wrong; they are checked when the exam finishes
  if (ok && wasWrong) award('comeback');
  checkBadges();
}
function correctHTML(q) {
  if (q.t === 'input') return q.parts.map(p => (p.lab ? `<span class="cl">${p.lab}</span> ` : '') + `<b>${p.show || fmt(p.a)}</b>${p.post ? ' ' + p.post : ''}`).join('<br>');
  if (q.t === 'choice') return `<b>${q.opts.find(o => o.v === q.a).h}</b>`;
  if (q.t === 'sign') return `<span class="signbox inl">${q.L} <b style="color:var(--ok)">${q.a === '>' ? '&gt;' : q.a === '<' ? '&lt;' : q.a}</b> ${q.R}</span>`;
  if (q.t === 'nlmiss') return q.blanks.map(fmt).join(', ');
  if (q.t === 'order') return q.tiles.slice().sort((a, b) => q.dir === 'up' ? a.v - b.v : b.v - a.v).map(t => `<b>${t.h}</b>`).join(' , ');
  if (q.t === 'graph') return q.a.map(fmt).join(', ') + ' <span class="tip">(green circles)</span>' + (q.parts ? '<br>' + q.parts.map(p => `${p.lab} <b>${fmt(p.a)}</b>`).join('<br>') : '');
  if (q.t === 'nlpick') return `<div class="nlwrap" style="margin-top:6px">${NL({ ...NL5, points: [{ v: q.a, c: '#16a34a' }] })}</div>`;
}
function feedback(ok, q, note) {
  const last = S.i === S.qs.length - 1, nextBtn = `<button class="btn" id="nextBtn" onclick="APP.next()">${last ? 'Finish & see results 🏁' : 'Next →'}</button>`;
  if (inExam()) {   // exam: no colours, sounds, XP or answers until the end
    const c = sessionCounts(); $('#acc').innerHTML = accHTML(); $('#pg').style.width = c.completion + '%'; $('#pgt').textContent = c.completion + '% complete'; $('.prog').setAttribute('aria-valuenow', c.completion);
    $('#hintArea').innerHTML = ''; $('#fb').innerHTML = `<div class="fb saved"><h4>✍️ Answer saved</h4><p>You'll see your score and the corrections when you finish the exam.</p></div>`;
    $('#acts').innerHTML = nextBtn; setTimeout(() => { const n = $('#nextBtn'); n && n.focus({ preventScroll: true }); }, 120);
    return;
  }
  const card = $('#card'), cb = $('#checkBtn'); card.classList.remove('enter'); void card.offsetWidth;
  if (ok) {
    S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
    const gain = 10 + Math.min(10, (S.streak - 1) * 2); S.xp += gain; ST.xp += gain;
    card.classList.add('good'); const r = (cb || card).getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top + 10, S.streak >= 3 ? 90 : 50); floatXP('+' + gain + ' XP', r.left + r.width / 2, r.top);
    beep('ok'); if (malek) malek.correct();
    if (malek && S.qs.length >= 6 && S.i + 1 === Math.ceil(S.qs.length / 2)) setTimeout(() => malek.milestone('half:' + S.t0), 2200);
    if (S.streak >= 5) award('streak5'); if (S.streak >= 10) award('streak10');
  } else { S.streak = 0; card.classList.add('badc'); if (!reduce()) card.classList.add('shake'); beep('bad'); if (malek) malek.incorrect(); }
  bump('#xpPill', '#xpv', ST.xp); bump('#firePill', '#stv', S.streak);
  $('#acc').innerHTML = accHTML(); const c = sessionCounts(); $('#pg').style.width = c.completion + '%'; $('#pgt').textContent = c.completion + '% complete'; $('.prog').setAttribute('aria-valuenow', c.completion);
  $('#hintArea').innerHTML = ''; const hb = $('#hintBtn'); hb && hb.remove();
  const exv = exvOf(q) ? `<div style="margin-top:10px">${exvOf(q)}</div>` : '';
  $('#fb').innerHTML = ok
    ? `<div class="fb good"><h4>✅ Correct!</h4>${note ? `<div class="note">${note}</div>` : ''}<details><summary>See why it works</summary>${steps(q.ex)}${exv}</details></div>`
    : `<div class="fb bad"><h4>❌ Not quite — here's the fix</h4><div class="ca">Correct answer: ${correctHTML(q)}</div><div class="how">How to solve it:</div>${steps(q.ex)}${exv}</div>`;
  $('#acts').innerHTML = ok ? nextBtn.replace('class="btn"', 'class="btn green"') : nextBtn;
  setTimeout(() => { const n = $('#nextBtn'); n && n.focus({ preventScroll: true }); }, 120);   // no auto-scroll: the student scrolls to the feedback
}
function bump(pill, val, v) { const p = $(pill), x = $(val); if (!p || !x) return; x.textContent = v; p.classList.remove('bump'); void p.offsetWidth; p.classList.add('bump'); }
function floatXP(t, x, y) { if (reduce()) return; const d = document.createElement('div'); d.className = 'xpf'; d.textContent = t; d.style.left = (x - 40) + 'px'; d.style.top = (y - 10) + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 1200); }
function next() { if (!S || !S.answered) return; if (S.i >= S.qs.length - 1) return finish(); S.i++; renderQ(); }
function leave() {
  const c = sessionCounts(), k = S.kind, u = S.uid;
  const back = () => { S = null; k === 'exam' || k === 'redo' ? examsPage() : (k === 'lesson' || k.startsWith('unit') || k === 'fixunit') ? unitPage(u) : hub(); };
  if (!c.attempted) return back();
  modal(`<h3>Leave this ${k === 'exam' ? 'exam' : 'round'}?</h3><p>You've answered ${c.attempted} of ${c.total}. ${canSave ? 'It is saved on this device — continue it any time from <b>Exams → My tests</b>.' : 'This browser is blocking storage, so it will <b>not</b> be saved.'}</p>
    <div class="mrow"><button class="btn ghost" data-act="stay">Keep going</button><button class="btn" data-act="go">Leave</button></div>`, a => { if (a === 'go') back(); });
}

/* ================= RESULTS ================= */
function finish() {
  const c = sessionCounts(), secs = elapsed();
  S.done = true; ST.open = ST.open.filter(o => o.id !== S.t0);
  ST.sessions.unshift({ d: Date.now(), label: S.label, total: c.total, correct: c.correct, secs }); ST.sessions = ST.sessions.slice(0, 30);
  const b = ST.best[S.scope]; if (!b || c.accuracy > b) ST.best[S.scope] = c.accuracy;
  const entry = { id: S.t0, d: Date.now(), name: S.label, res: S.results, secs };
  if (S.kind === 'exam') { ST.exams = [{ ...entry, lessons: S.uid.lessons }, ...ST.exams].slice(0, 50); checkBadges(); }
  else ST.rounds = [{ ...entry, round: true }, ...ST.rounds].slice(0, 50);
  save(); if (c.total >= 10 && c.correct === c.total) award('perfect');
  results(secs);
}
// Results screen for the session in S (also used to reopen a saved exam, with replay = true).
function results(secs, replay) {
  const c = sessionCounts(), st = c.accuracy >= 90 ? 3 : c.accuracy >= 70 ? 2 : c.accuracy >= 50 ? 1 : 0, exam = S.kind === 'exam' || replay;
  // lesson breakdown
  const groups = new Map(); S.qs.forEach((q, i) => { const k = q.sk; if (!groups.has(k)) groups.set(k, { c: 0, n: 0, u: q.l }); const g = groups.get(k); g.n++; if (S.results[i] && S.results[i].ok) g.c++; });
  const missed = S.qs.filter((q, i) => S.results[i] && !S.results[i].ok);
  const givenOf = q => (S.results.find(r => r.id === q.id) || {}).given;
  S.lastMissed = missed;
  let h = header();
  h += `<main><article class="card endc"><img class="rlogo" src="assets/logo.png" alt="International Education Egypt logo" width="110" height="110">
    <div class="trophy" aria-hidden="true">${st === 3 ? '🏆' : st === 2 ? '🥈' : st === 1 ? '🥉' : '📘'}</div>
    <h1>${st === 3 ? 'Outstanding' : st >= 2 ? 'Great job' : st === 1 ? 'Good effort' : 'Keep practising'}, ${esc(ST.name)}!</h1><p class="sub">${esc(S.label)}</p>
    <div class="bigstars" aria-label="${st} of 3 stars">${[1, 2, 3].map(i => `<span style="color:${i <= st ? 'var(--gold)' : '#dfe3ef'}">★</span>`).join('')}</div>
    <div class="acc wide">${accHTML()}</div>
    <div class="endstats"><div><b>${c.correct}/${c.total}</b>Score</div><div><b>${accTxt(c.accuracy)}</b>Accuracy</div><div><b>${c.completion}%</b>Completion</div>${exam ? '' : `<div><b>+${S.xp}</b>XP</div><div><b>🔥 ${S.bestStreak}</b>Best streak</div>`}<div><b>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}</b>Time</div></div>
    ${S.newBadges.length ? `<div class="newb">${S.newBadges.map(id => { const b = BADGES.find(x => x.id === id); return `<span>${b.icon} ${b.name}</span>`; }).join('')}</div>` : ''}
    <div class="actions center">${missed.length ? `<button class="btn" onclick="APP.retryMissed()">🔁 ${exam ? 'Redo' : 'Practise'} ${missed.length} ${exam ? 'wrong' : 'missed'}</button>` : ''}
      ${exam ? `<button class="btn ghost" onclick="APP.examRetake(${S.t0})">↻ Retake</button><button class="btn ghost" onclick="APP.exams()">📝 My tests</button>`
        : `<button class="btn ghost" onclick="APP.again()">↻ Play again</button>`}<button class="btn ghost" onclick="APP.report()">📊 My report</button><button class="btn green" onclick="APP.quarter(${CQ})">🗺️ Quarter ${CQ}</button></div>
    <h2 class="sec">Lesson breakdown</h2><div class="tw"><table class="bt"><thead><tr><th>Lesson</th><th>Correct</th><th>Accuracy</th></tr></thead><tbody>
    ${[...groups.entries()].map(([k, g]) => `<tr><td>${unitOf(g.u).icon} ${esc(k)}</td><td>${g.c}/${g.n}</td><td><div class="minibar"><i style="width:${pct(g.c, g.n)}%;background:${pct(g.c, g.n) >= 70 ? 'var(--ok)' : pct(g.c, g.n) >= 50 ? 'var(--gold)' : 'var(--bad)'}"></i></div>${pct(g.c, g.n)}%</td></tr>`).join('')}</tbody></table></div>
    ${missed.length ? `<h2 class="sec">Review your mistakes</h2><div class="missed">${missed.map(q => `<details class="m"><summary><small>${srcChip(q)} · ${esc(q.sk)}</small><span>${stripTags(q.p).slice(0, 140)}</span></summary><div class="mbody">${givenOf(q) ? `<div class="ya">Your answer: <b>${esc(givenOf(q))}</b></div>` : ''}<div class="ca">Correct answer: ${correctHTML(q)}</div>${steps(q.ex)}</div></details>`).join('')}</div>` : ''}
  </article></main>`;
  render(h);
  if (replay) return;
  if (st >= 1) { beep('win'); for (let k = 0; k < 4; k++) setTimeout(() => confetti(innerWidth * (.2 + .2 * k), innerHeight * .3, 70, 1.2), k * 250); }
  if (malek) st >= 1 ? malek.lessonComplete() : malek.encourage();
}
let lastPlay = null;
let CQ = 1;   // quarter the student is currently in

/* ================= REPORT ================= */
function report() {
  S = null; if (!ST.name) return welcome();
  const all = statsFor(Q);
  const unitRows = UNITS.map((u, i) => ({ u, i, s: statsFor(Q.filter(q => q.l === u.id)) }));
  const lessonRows = []; UNITS.forEach(u => lessonsOf(u.id).forEach(l => lessonRows.push({ u, l, s: statsFor(l.qs) })));
  const weak = lessonRows.filter(r => r.s.tries >= 3 && r.s.accuracy < 70).sort((a, b) => a.s.accuracy - b.s.accuracy);
  const notStarted = lessonRows.filter(r => !r.s.attempted);
  const bar = (v, col) => `<div class="minibar"><i style="width:${v || 0}%;background:${col}"></i></div>`;
  const accCol = a => a === null ? '#c7cbe0' : a >= 70 ? 'var(--ok)' : a >= 50 ? 'var(--gold)' : 'var(--bad)';
  let h = header();
  h += `<main><button class="back" onclick="APP.home()">← Home</button>
  <article class="card report" id="report">
    <div class="rhead"><img src="assets/logo.png" alt="International Education Egypt logo" width="84" height="84"><div><h1>Student Performance Report</h1>
      <p><b>${esc(ST.name)}</b> · Grade 6 Math Quest · ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p></div></div>
    <div class="endstats"><div><b>${all.attempted}/${all.total}</b>Questions answered</div><div><b>${all.completion}%</b>Completion</div><div><b>${accTxt(all.accuracy)}</b>Accuracy (all tries)</div><div><b>${all.correctLast}</b>Correct now</div><div><b>${all.mistakes}</b>Still to fix</div><div><b>${ST.xp}</b>XP</div></div>
    <p class="formula">Accuracy = correct answers ÷ answers checked (every try counts). Completion = different questions answered ÷ ${Q.length}.</p>
    <h2 class="sec">By unit</h2><div class="tw"><table class="bt"><thead><tr><th>Unit</th><th>Completion</th><th>Accuracy</th><th>Stars</th></tr></thead><tbody>
    ${unitRows.map(r => `<tr><td>${r.u.icon} Q${qrOf(r.u)} · Unit ${unitNo(r.u)}: ${r.u.name}</td><td>${bar(r.s.completion, r.u.color)}${r.s.attempted}/${r.s.total}</td><td>${bar(r.s.accuracy, accCol(r.s.accuracy))}${accTxt(r.s.accuracy)}</td><td class="stars">${starStr(r.s.stars)}</td></tr>`).join('')}</tbody></table></div>
    <h2 class="sec">🎯 What to practise next</h2>
    ${weak.length ? `<ul class="todo">${weak.slice(0, 8).map(r => `<li><b>${r.l.code}</b> ${r.l.name} — accuracy ${r.s.accuracy}% <button class="btn sm ghost" onclick="APP.playLesson('${r.u.id}','${r.l.code}')">Practise</button></li>`).join('')}</ul>` : `<p class="muted">${all.tries ? 'No weak lessons yet — great work! (A lesson appears here when its accuracy is below 70% after 3+ tries.)' : 'Answer some questions to see suggestions here.'}</p>`}
    ${notStarted.length ? `<p class="muted">Not started yet: ${notStarted.map(r => `<b>${r.l.code}</b>`).join(', ')}</p>` : ''}
    <h2 class="sec">By lesson</h2><div class="tw"><table class="bt"><thead><tr><th>Lesson</th><th>Answered</th><th>Accuracy</th><th>To fix</th></tr></thead><tbody>
    ${lessonRows.map(r => `<tr><td>${r.u.icon} <b>${r.l.code}</b> ${r.l.name}</td><td>${r.s.attempted}/${r.s.total}</td><td>${bar(r.s.accuracy, accCol(r.s.accuracy))}${accTxt(r.s.accuracy)}</td><td>${r.s.mistakes || '—'}</td></tr>`).join('')}</tbody></table></div>
    <h2 class="sec">Badges (${Object.keys(ST.badges).length}/${BADGES.length})</h2><div class="badges">${BADGES.map(b => `<div class="badge ${ST.badges[b.id] ? 'got' : ''}"><span>${b.icon}</span><b>${b.name}</b><small>${b.d}</small></div>`).join('')}</div>
    <h2 class="sec">Recent rounds</h2>${ST.sessions.length ? `<div class="tw"><table class="bt"><thead><tr><th>Date</th><th>Round</th><th>Score</th><th>Accuracy</th></tr></thead><tbody>${ST.sessions.slice(0, 10).map(s => `<tr><td>${new Date(s.d).toLocaleDateString('en-GB')}</td><td>${esc(s.label)}</td><td>${s.correct}/${s.total}</td><td>${pct(s.correct, s.total)}%</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">No finished rounds yet.</p>'}
    <div class="actions center"><button class="btn" onclick="APP.copyReport()">📋 Copy report as text</button><button class="btn ghost warnb" onclick="APP.resetAll()">🗑️ Reset all progress</button></div>
    <p class="muted small">Saved on this device only${canSave ? '' : ' (storage is blocked in this browser — progress ends when the page closes)'}.</p>
  </article></main>`;
  render(h);
}
function reportText() {
  const all = statsFor(Q), L = [];
  L.push(`Grade 6 Math Quest — Student Performance Report (International Education Egypt)`, `Student: ${ST.name}`, `Date: ${new Date().toLocaleDateString('en-GB')}`,
    `Answered: ${all.attempted}/${all.total} (${all.completion}%) · Accuracy: ${accTxt(all.accuracy)} · Still to fix: ${all.mistakes} · XP: ${ST.xp}`, '', 'By unit:');
  UNITS.forEach((u, i) => { const s = statsFor(Q.filter(q => q.l === u.id)); L.push(`  Q${qrOf(u)} Unit ${unitNo(u)} ${u.name}: ${s.attempted}/${s.total} answered, accuracy ${accTxt(s.accuracy)}`); });
  L.push('', 'By lesson:'); UNITS.forEach(u => lessonsOf(u.id).forEach(l => { const s = statsFor(l.qs); L.push(`  ${l.sk}: ${s.attempted}/${s.total}, accuracy ${accTxt(s.accuracy)}${s.mistakes ? `, ${s.mistakes} to fix` : ''}`); }));
  L.push('', `Badges: ${BADGES.filter(b => ST.badges[b.id]).map(b => b.name).join(', ') || 'none yet'}`);
  return L.join('\n');
}
function copyReport() {
  const t = reportText();
  const done = () => toast('📋 Report copied — paste it into an email or document');
  try { navigator.clipboard.writeText(t).then(done, () => fallbackCopy(t)); } catch (e) { fallbackCopy(t); }
}
function fallbackCopy(t) {
  modal(`<h3>Copy your report</h3><p>Select all the text below and copy it.</p><textarea class="copybox" readonly>${esc(t)}</textarea><div class="mrow"><button class="btn" data-act="ok">Done</button></div>`);
  setTimeout(() => { const ta = $('.copybox'); ta && ta.select(); }, 50);
}
function resetAll() {
  modal(`<h3>Reset all progress?</h3><p>This deletes ${esc(ST.name)}'s answers, saved tests, XP, badges and report on this device. It can't be undone.</p><div class="mrow"><button class="btn ghost" data-act="no">Cancel</button><button class="btn danger" data-act="yes">Yes, reset</button></div>`,
    a => { if (a === 'yes') { const n = ST.name; ST = blank(); ST.name = n; save(); toast('Progress reset'); hub(); } });
}

/* ================= MIXED PICKER ================= */
function pickMixed(n) {
  const pool = n ? qsIn(n) : Q, uu = n ? unitsIn(n) : UNITS;
  modal(`<h3>🏆 ${n ? `Quarter ${n} ` : ''}Mixed Challenge</h3><p>Questions from ${uu.length > 1 ? `all ${uu.length} units` : 'this quarter'}, shuffled.</p><div class="opts2">
    <button class="btn ghost" data-act="20">⚡ Quick round <small>20 questions</small></button><button class="btn ghost" data-act="40">🔥 Big round <small>40 questions</small></button>
    <button class="btn" data-act="0">📚 Marathon <small>all ${pool.length}</small></button><button class="btn ghost sm" data-act="x">Cancel</button></div>`,
    a => { if (a !== 'x') { lastPlay = ['mixed', +a || 0, n]; play('mixed', +a || 0, n); } });
}

/* ================= EXAMS (build from chosen lessons, saved on this device) ================= */
function examsPage() {
  S = null; if (!ST.name) return welcome();
  const exams = [...ST.exams, ...ST.rounds].sort((a, b) => b.d - a.d), quarters = [...new Set(UNITS.map(qrOf))];
  const unitBox = u => `<fieldset class="exu"><legend><label><input type="checkbox" onchange="APP.exAll(this,'${u.id}')"> ${u.icon} ${esc(u.name)}</label></legend>
    <div class="exl">${lessonsOf(u.id).map(l => `<label><input type="checkbox" name="exl" value="${u.id}|${l.code}" data-u="${u.id}"> <span><b>${l.code}</b> ${esc(l.name)} <small>(${l.qs.length})</small></span></label>`).join('')}</div></fieldset>`;
  render(header() + `<main><button class="back" onclick="APP.home()">← Home</button>
    <section class="uhero" style="--uc:#5b3fd6"><span class="ui big" aria-hidden="true">📝</span><div><span class="un">Exams</span><h1>My tests &amp; exams</h1>
      <p>Continue a saved test, or build a new exam: tick the lessons, choose how many questions, then start. Exam answers are checked only at the end — then you get a report and can redo the wrong questions.</p></div></section>
    <h2 class="sec">My <span class="gt">tests</span></h2>
    ${canSave ? '' : '<p class="warn">⚠️ This browser is blocking storage, so tests cannot be saved after the page closes.</p>'}
    ${ST.open.length ? `<h3 class="exq">⏳ Not finished yet</h3>${openList()}` : ''}${exams.length ? '<h3 class="exq">✅ Finished</h3>' : ''}
    ${exams.length ? `<div class="tw"><table class="bt"><thead><tr><th>Date</th><th>Test</th><th>Score</th><th>Accuracy</th><th></th></tr></thead><tbody>${exams.map(e => {
      const wrong = e.res.filter(r => !r.ok).length, n = e.res.length;
      return `<tr><td>${new Date(e.d).toLocaleDateString('en-GB')}</td><td>${esc(e.name)}<br><small class="muted">${e.round ? 'Practice' : e.lessons.map(x => x.split('|')[1]).join(', ')}</small></td><td>${n - wrong}/${n}</td><td>${pct(n - wrong, n)}%</td>
        <td class="exact"><button class="btn sm ghost" onclick="APP.examReport(${e.id})">📄 Report</button>${wrong ? `<button class="btn sm" onclick="APP.examWrong(${e.id})">🔁 Redo ${wrong} wrong</button>` : ''}<button class="btn sm ghost" onclick="APP.examRetake(${e.id})">↻ Retake</button></td></tr>`;
    }).join('')}</tbody></table></div>` : ST.open.length ? '' : '<p class="muted">No tests yet. Every test you start is saved on this device automatically.</p>'}
    <h2 class="sec">Build a <span class="gt">new exam</span></h2>
    <article class="card exb">
      <div class="exrow"><label>Exam name<input id="exName" maxlength="60" placeholder="e.g. Decimals test 1"></label>
        <label>Number of questions<select id="exN"><option value="10">10</option><option value="20" selected>20</option><option value="30">30</option><option value="50">50</option><option value="0">All questions in the chosen lessons</option></select></label></div>
      ${quarters.map(n => `<h3 class="exq">Quarter ${n}</h3>${unitsIn(n).map(unitBox).join('')}`).join('')}
      <div class="actions center"><button class="btn" onclick="APP.startExam()">▶ Start exam</button></div>
    </article>
  </main>`);
}
// Spread the questions evenly over the chosen lessons, then shuffle.
function examQuestions(lessons, n) {
  const lists = lessons.map(v => { const [u, code] = v.split('|'), l = lessonsOf(u).find(x => x.code === code); return l ? shuffle(l.qs) : []; });
  const total = Math.min(n || Infinity, lists.reduce((s, l) => s + l.length, 0)), qs = [];
  for (let k = 0; qs.length < total; k++) lists.forEach(l => { if (l[k] && qs.length < total) qs.push(l[k]); });
  return shuffle(qs);
}
function startExam() {
  const lessons = $$('input[name=exl]:checked').map(i => i.value);
  if (!lessons.length) return toast('Tick at least one lesson for the exam ✏️');
  const name = $('#exName').value.trim() || `Exam ${new Date().toLocaleDateString('en-GB')}`;
  play('exam', { qs: examQuestions(lessons, +$('#exN').value), label: name, lessons });
}
const examById = id => [...ST.exams, ...ST.rounds].find(e => e.id === id);
function examReport(id) {
  const e = examById(id); if (!e) return examsPage();
  const res = e.res.filter(r => byId[r.id]);   // skip questions that no longer exist
  S = { kind: 'exam', uid: { lessons: e.lessons }, scope: 'exam', label: e.name, qs: res.map(r => byId[r.id]), results: res, i: 0, streak: 0, bestStreak: 0, xp: 0, newBadges: [], t0: e.id, done: true };
  results(e.secs, true);
}
function examWrong(id) { const e = examById(id); if (e) play('retry', e.res.filter(r => !r.ok && byId[r.id]).map(r => byId[r.id])); }
function examRetake(id) {
  const e = examById(id); if (!e) return examsPage();
  play(e.round ? 'redo' : 'exam', { qs: shuffle(e.res.map(r => byId[r.id]).filter(Boolean)), label: e.name.replace(/ \(retake\)$/, '') + ' (retake)', lessons: e.lessons });
}

/* ================= PUBLIC API (used by onclick) ================= */
window.APP = {
  home: hub, unit: unitPage, report, pickMixed, check, hint, next, leave, moveTile, copyReport, resetAll,
  play: (k, u, i) => { lastPlay = [k, u, i]; play(k, u, i); },
  playLesson: (uid, code) => { const i = lessonsOf(uid).findIndex(l => l.code === code); lastPlay = ['lesson', uid, i]; play('lesson', uid, i); },
  again: () => lastPlay ? play(...lastPlay) : hub(),
  retryMissed: () => play('retry', S.lastMissed),
  pickChoice: b => { if (!S || S.answered) return; S.sel = b.dataset.v; grade(); },
  pickSign: b => { if (!S || S.answered) return; S.sel = b.dataset.v; const qm = $('#qm'); qm.textContent = b.textContent; qm.classList.add('filled'); grade(); },
  toggleSound: b => { sound = !sound; b.textContent = sound ? '🔊' : '🔇'; b.setAttribute('aria-label', sound ? 'Mute sounds' : 'Turn sounds on'); b.setAttribute('aria-pressed', !sound); },
  changeName: () => welcome(),
  quarter: n => { beep('tap'); quarterPage(n); },
  teach: (uid, code) => { beep('tap'); teachPage(uid, code); },
  info: (uid, code) => { beep('tap'); infoPage(uid, code); },
  video: uid => { beep('tap'); videoPage(uid); },
  exams: () => { beep('tap'); examsPage(); },
  exAll: (cb, uid) => $$(`input[data-u="${uid}"]`).forEach(i => { i.checked = cb.checked; }),
  resume, dropTest, startExam, examReport, examWrong, examRetake,
};
document.addEventListener('keydown', e => { if (e.key === 'Enter' && S && S.answered && !S.done && document.activeElement && !['BUTTON', 'INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) next(); });
// Malek (IEE learning buddy): no welcome screen; he docks at once and greets with his lip-synced welcome.
// appName/subject must match the recorded voice lines word for word, or the welcome clip will not play.
const malek = window.IEEMalek ? IEEMalek.init({
  appId: 'g6-math-quest',
  appName: { en: 'Grade 6 Math Quest' },
  subject: { en: 'numbers, fractions and integers' },
  subjectLabel: { en: 'Math · Grade 6' },
  lang: 'en',
  welcome: false,
  assetsBase: 'IEE-Malek-v1.1.0/iee-malek/assets/',
  welcomeVideos: { en: 'IEE-Malek-v1.1.0/iee-malek/assets/voice/welcome-en.mp4' },
  voiceClips: window.IEE_MALEK_CLIPS || null
}) : null;
// Malek must never scroll the page by himself. The page keeps space for him instead (see "Malek placement" in index.html).
if (malek && malek._buddy) malek._buddy.ensureClear = function () {};
ST.name ? hub() : welcome();
})();
