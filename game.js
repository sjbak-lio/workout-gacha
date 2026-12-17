// ===== Supabase (공개용 publishable 키: 브라우저에 넣어도 되는 키, RLS로 보호) =====
const SB_URL = 'https://cmxpmvkrijrimgshzbdw.supabase.co';
const SB_KEY = 'sb_publishable_kDMneKHH8r0XzJfSs9G_oQ_7sU_DQ_j';
const SB_HEADERS = { apikey: SB_KEY, 'Content-Type': 'application/json' };

const RARITIES = [
  { id: 'N', p: 0.5, color: '#3b5dc9', label: 'N · 가볍게' },
  { id: 'R', p: 0.3, color: '#63c74d', label: 'R · 보통' },
  { id: 'SR', p: 0.15, color: '#b55088', label: 'SR · 빡세게' },
  { id: 'SSR', p: 0.05, color: '#feae34', label: 'SSR · 전설' },
];

// ===== 사운드 (WebAudio 8비트 삑삑) =====
let audio;
function beep(freq, dur = 0.08, type = 'square', vol = 0.06, delay = 0) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime + delay;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + dur);
  } catch (_) {}
}
const fanfare = (rare) => {
  const notes = rare === 'SSR' ? [523, 659, 784, 1047, 1319] : rare === 'SR' ? [523, 659, 784, 1047] : [523, 659, 784];
  notes.forEach((n, i) => beep(n, 0.14, 'square', 0.07, i * 0.1));
};

// ===== 뽑기 기계 그리기 =====
const cv = document.getElementById('machine');
const ctx = cv.getContext('2d');
const K = '#1a1c2c';

function px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, 1, 1); }
function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function inCircle(dx, dy, r) { return dx * dx + dy * dy <= r * r + r * 0.6; }
function circle(cx, cy, r, fill, outline = K) {
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
    if (!inCircle(x, y, r)) continue;
    const edge = !inCircle(x + 1, y, r) || !inCircle(x - 1, y, r) || !inCircle(x, y + 1, r) || !inCircle(x, y - 1, r);
    px(cx + x, cy + y, edge && outline ? outline : (typeof fill === 'function' ? fill(x, y) : fill));
  }
}
function capsule(cx, cy, r, color) {
  circle(cx, cy, r, (x, y) => (y < 0 ? color : y === 0 ? K : '#f4f4f4'));
  px(cx - 2, cy - 2, '#ffffff');
}

const CAP_COLORS = ['#e43b44', '#3b5dc9', '#63c74d', '#feae34', '#b55088', '#2ce8f5', '#f77622'];
const BALL_POS = [[29,48],[40,49],[51,48],[23,40],[33,41],[44,40],[55,41],[28,32],[38,33],[49,32],[58,33],[33,24],[45,25]];
const balls = BALL_POS.map(([x, y], i) => ({ x, y, c: CAP_COLORS[i % CAP_COLORS.length] }));

let handleAngle = 0;
let shake = 0;
let chuteCap = null; // { color, y }

function drawMachine() {
  ctx.clearRect(0, 0, 80, 104);
  const sx = shake ? Math.round((Math.random() - 0.5) * 2) : 0;
  ctx.save();
  ctx.translate(sx, 0);

  // 그림자
  rect(10, 100, 60, 3, 'rgba(0,0,0,0.25)');
  // 지붕
  rect(30, 4, 20, 2, K); rect(29, 6, 22, 5, K); rect(30, 6, 20, 4, '#e43b44'); rect(31, 6, 18, 1, '#ff7a80');
  // 유리 돔
  circle(40, 34, 25, (x, y) => (x < -12 && y < -8 && (x + y) % 5 === 0 ? '#ffffff' : '#bfe9f5'));
  // 캡슐들
  balls.forEach((b) => {
    const j = shake ? (Math.random() - 0.5) * 3 : 0;
    capsule(Math.round(b.x + j), Math.round(b.y + j), 5, b.c);
  });
  // 돔 하이라이트
  for (let i = 0; i < 8; i++) px(24 + i * 0.5, 20 + i, '#ffffff');
  // 몸통
  rect(11, 55, 58, 45, K);
  rect(12, 56, 56, 43, '#e43b44');
  rect(12, 56, 56, 2, '#ff7a80');
  rect(12, 92, 56, 7, '#a22633');
  // 라벨 (픽셀 별)
  rect(16, 60, 16, 9, K); rect(17, 61, 14, 7, '#fee761');
  [[24,62],[23,63],[24,63],[25,63],[21,64],[22,64],[23,64],[24,64],[25,64],[26,64],[27,64],[22,65],[23,65],[24,65],[25,65],[26,65],[22,66],[26,66]].forEach(([x, y]) => px(x, y, '#e43b44'));
  // 동전 투입구
  rect(52, 60, 10, 10, K); rect(53, 61, 8, 8, '#94b0c2'); rect(56, 62, 2, 6, K);
  // 손잡이 다이얼
  circle(40, 74, 8, '#f4f4f4');
  circle(40, 74, 2, '#94b0c2');
  for (let t = -6; t <= 6; t++) {
    const x = 40 + Math.cos(handleAngle) * t;
    const y = 74 + Math.sin(handleAngle) * t;
    px(Math.round(x), Math.round(y), K);
    px(Math.round(x + Math.sin(handleAngle)), Math.round(y - Math.cos(handleAngle)), '#566c86');
  }
  // 배출구
  rect(46, 84, 18, 12, K); rect(47, 85, 16, 10, '#29366f');
  if (chuteCap) capsule(55, Math.round(chuteCap.y), 4, chuteCap.color);
  ctx.restore();
}


// ===== 종목 아이콘 (Codex 생성 도트 이미지) =====
const ICONS = {};
const iconsReady = Promise.all(SPORTS.map((s) => new Promise((res) => {
  const im = new Image();
  im.onload = im.onerror = () => res();
  im.src = `img/${s.id}.png`;
  ICONS[s.id] = im;
})));
function drawIcon(ctx, id, silhouette = false) {
  const cv = ctx.canvas;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.imageSmoothingEnabled = false;
  if (silhouette) ctx.filter = 'brightness(0) opacity(0.22)';
  ctx.drawImage(ICONS[id], 0, 0, cv.width, cv.height);
  ctx.filter = 'none';
}

// ===== 도감 (localStorage) =====
const DEX_KEY = 'workout-gacha-dex';
const RANK = { N: 0, R: 1, SR: 2, SSR: 3 };
let dex = {};
try { dex = JSON.parse(localStorage.getItem(DEX_KEY)) || {}; } catch (_) {}

function renderDex() {
  const box = document.getElementById('dex');
  box.innerHTML = '';
  SPORTS.forEach((s) => {
    const got = dex[s.id];
    const cell = document.createElement('div');
    cell.className = 'dex-cell' + (got ? ' got r-' + got : '');
    const c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    const draw = () => drawIcon(c.getContext('2d'), s.id, !got);
    draw(); iconsReady.then(draw);
    const n = document.createElement('span');
    n.textContent = got ? s.name : '???';
    cell.append(c, n);
    if (got) cell.title = `${s.name} (최고 ${got})`;
    box.append(cell);
  });
  document.getElementById('dexCount').textContent = `${Object.keys(dex).length}/${SPORTS.length}`;
}

// ===== 오늘 랭킹 (Supabase) =====
async function loadRanking() {
  const list = document.getElementById('ranking');
  const start = new Date(); start.setHours(0, 0, 0, 0);
  try {
    const res = await fetch(`${SB_URL}/rest/v1/workout_draws?select=sport&created_at=gte.${encodeURIComponent(start.toISOString())}&limit=5000`, { headers: SB_HEADERS });
    if (!res.ok) throw new Error(res.status);
    const rows = await res.json();
    const counts = {};
    rows.forEach((r) => { counts[r.sport] = (counts[r.sport] || 0) + 1; });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    document.getElementById('todayTotal').textContent = rows.length ? `총 ${rows.length}회` : '';
    if (!sorted.length) { list.innerHTML = '<li class="muted">아직 아무도 안 뽑았어요. 첫 번째가 되어 보세요!</li>'; return; }
    const max = sorted[0][1];
    list.innerHTML = '';
    sorted.forEach(([name, n]) => {
      const sport = SPORTS.find((s) => s.name === name);
      const li = document.createElement('li');
      li.innerHTML = `<span class="rk-name"></span><span class="bar"><i style="width:${Math.max(8, (n / max) * 100)}%;background:${sport ? sport.color : '#94b0c2'}"></i></span><b>${n}</b>`;
      li.querySelector('.rk-name').textContent = name;
      list.append(li);
    });
  } catch (e) {
    list.innerHTML = '<li class="muted">기록을 불러오지 못했어요.</li>';
  }
}

async function saveDraw(sport, rarity) {
  try {
    const res = await fetch(`${SB_URL}/rest/v1/workout_draws`, {
      method: 'POST',
      headers: { ...SB_HEADERS, Prefer: 'return=minimal' },
      body: JSON.stringify({ sport: sport.name, rarity }),
    });
    return res.ok;
  } catch (_) { return false; }
}

// ===== 뽑기 =====
function rollRarity() {
  let r = Math.random();
  for (const x of RARITIES) { if ((r -= x.p) < 0) return x; }
  return RARITIES[0];
}

const btn = document.getElementById('drawBtn');
const overlay = document.getElementById('overlay');
const capEl = document.getElementById('capsule');
const card = document.getElementById('card');
let busy = false;

function animate(duration, step) {
  return new Promise((done) => {
    const t0 = performance.now();
    function f(now) {
      const t = Math.min(1, (now - t0) / duration);
      step(t);
      drawMachine();
      if (t < 1) requestAnimationFrame(f); else done();
    }
    requestAnimationFrame(f);
  });
}


// ===== 등급별 임팩트 영상 =====
const impact = document.getElementById('impact');
const IMPACT = { N: 'n', R: 'r', SR: 'sr', SSR: 'ssr' };
// 영상 안에서 캡슐이 갈라지는 시점(초) → 이때 팡파레. 영상 길이(ms)만큼 재생 후 카드 공개
const BURST_AT = 1.5;
const IMPACT_MS = { N: 2200, R: 3300, SR: 2200, SSR: 3600 };
function playImpact(rarity) {
  return new Promise((done) => {
    let fin = false;
    const end = (ok) => { if (fin) return; fin = true; impact.pause(); impact.classList.add('hidden'); capEl.className = 'capsule'; done(ok); };
    impact.src = `video/${IMPACT[rarity.id]}.mp4`;
    impact.currentTime = 0;
    capEl.className = 'capsule hidden-cap';
    impact.classList.remove('hidden');
    impact.play().then(() => {
      setTimeout(() => fanfare(rarity.id), BURST_AT * 1000);
      setTimeout(() => end(true), IMPACT_MS[rarity.id]);
    }).catch(() => end(false));
    impact.onerror = () => end(false);
  });
}

async function draw() {
  if (busy) return;
  busy = true; btn.disabled = true;
  overlay.classList.add('hidden'); card.classList.add('hidden');

  const rarity = rollRarity();
  const sport = SPORTS[Math.floor(Math.random() * SPORTS.length)];

  // 1) 레버 돌리기 + 덜컹덜컹
  shake = 1;
  let lastTick = -1;
  await animate(1100, (t) => {
    handleAngle = t * Math.PI * 2;
    const tick = Math.floor(t * 8);
    if (tick !== lastTick) { beep(180 + tick * 30, 0.05); lastTick = tick; }
  });
  shake = 0;
  // 2) 캡슐 떨어짐
  chuteCap = { color: rarity.color, y: 80 };
  await animate(350, (t) => { chuteCap.y = 80 + t * 10; });
  beep(120, 0.1, 'triangle', 0.1);

  // 3) 캡슐 열기 연출 (등급별 영상, 안 되면 CSS 연출)
  overlay.classList.remove('hidden');
  const savePromise = saveDraw(sport, rarity.id);
  const played = await playImpact(rarity);
  if (!played) {
    capEl.style.setProperty('--cap', rarity.color);
    capEl.className = 'capsule shake r-' + rarity.id;
    await new Promise((r) => setTimeout(r, 900));
    capEl.classList.add('open');
    fanfare(rarity.id);
    await new Promise((r) => setTimeout(r, 350));
  }

  // 4) 카드 공개
  card.className = 'card r-' + rarity.id;
  card.style.setProperty('--sport', sport.color);
  document.getElementById('cardRarity').textContent = rarity.label;
  document.getElementById('cardName').textContent = sport.name;
  document.getElementById('cardMission').textContent = '오늘의 미션: ' + sport.missions[RANK[rarity.id]];
  const ic = document.getElementById('cardIcon').getContext('2d');
  drawIcon(ic, sport.id);
  const saved = document.getElementById('cardSaved');
  saved.textContent = '기록 저장 중…';
  savePromise.then((ok) => { saved.textContent = ok ? '✔ 오늘의 기록에 저장됐어요' : '오프라인이라 기록은 저장 못 했어요'; loadRanking(); });

  if (!dex[sport.id] || RANK[rarity.id] > RANK[dex[sport.id]]) {
    dex[sport.id] = rarity.id;
    try { localStorage.setItem(DEX_KEY, JSON.stringify(dex)); } catch (_) {}
    renderDex();
  }

  chuteCap = null; drawMachine();
  busy = false; btn.disabled = false;
}

btn.addEventListener('click', draw);
document.getElementById('againBtn').addEventListener('click', draw);
document.getElementById('okBtn').addEventListener('click', () => {
  overlay.classList.add('hidden');
  beep(880, 0.1); beep(1175, 0.15, 'square', 0.06, 0.1);
});

drawMachine();
renderDex();
loadRanking();
