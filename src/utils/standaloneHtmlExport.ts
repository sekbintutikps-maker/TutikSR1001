import { APP_CONFIG } from '../config/appConfig';

export function downloadStandaloneHtml(): void {
  const serializedConfig = JSON.stringify(
    {
      schoolName: APP_CONFIG.schoolName,
      subject: APP_CONFIG.subject,
      gradePhase: APP_CONFIG.gradePhase,
      topic: APP_CONFIG.topic,
      duration: APP_CONFIG.duration,
      mascotName: APP_CONFIG.mascotName,
      villageName: APP_CONFIG.villageName,
      gravity: APP_CONFIG.gravity,
      learningObjectives: APP_CONFIG.learningObjectives,
      simulationAssumptions: APP_CONFIG.simulationAssumptions,
      conceptCards: APP_CONFIG.conceptCards,
      mission2Quiz: APP_CONFIG.mission2Quiz,
      mission4Quiz: APP_CONFIG.mission4Quiz,
      mission7Evaluation: APP_CONFIG.mission7Evaluation,
      badges: APP_CONFIG.badges,
      scienceReferences: APP_CONFIG.scienceReferences,
    },
    null,
    2
  ).replace(/<\/script>/gi, '<\\/script>');

  const htmlContent = `<!doctype html>
<html lang="id" class="font-normal">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Misi Detektif Sains: Lab Maya Pesawat Sederhana — ${APP_CONFIG.schoolName}</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js"><\/script>
<style>
  :root {
    --bg: #F6F9F7; --surface: #FFFFFF; --muted: #EAF1EC; --border: #D5E2DA;
    --ink: #0F172A; --ink2: #475569; --emerald: #059669; --cerulean: #0284C7; --amber: #D97706;
  }
  * { box-sizing: border-box; }
  html.font-normal { font-size: 16px; }
  html.font-large { font-size: 18px; }
  html.font-xlarge { font-size: 20px; }
  body { margin: 0; font-family: system-ui, -apple-system, 'Segoe UI', sans-serif; background: var(--bg); color: var(--ink); line-height: 1.55; }
  .wrap { max-width: 1100px; margin: 0 auto; padding: 16px; }
  header { background: var(--surface); border-bottom: 1px solid var(--border); padding: 12px 16px; position: sticky; top: 0; z-index: 20; }
  .header-row { max-width: 1100px; margin: 0 auto; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; }
  .brand { font-weight: 800; font-size: 1.05rem; color: var(--ink); }
  .toolbar { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .btn { border: 1px solid var(--border); background: var(--surface); color: var(--ink); padding: 8px 14px; border-radius: 8px; font-weight: 600; font-size: 0.85rem; cursor: pointer; min-height: 40px; }
  .btn:hover { background: var(--muted); }
  .btn-primary { background: var(--emerald); border-color: var(--emerald); color: #fff; }
  .btn-primary:hover { background: #047857; }
  .btn-info { background: var(--cerulean); border-color: var(--cerulean); color: #fff; }
  .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 18px; margin-bottom: 16px; }
  .stepper { display: flex; gap: 6px; overflow-x: auto; padding: 10px 0; }
  .step-btn { border: 1px solid var(--border); background: var(--surface); padding: 8px 12px; border-radius: 8px; font-size: 0.8rem; font-weight: 600; cursor: pointer; white-space: nowrap; }
  .step-btn.active { background: var(--emerald); color: #fff; border-color: var(--emerald); }
  .step-btn:disabled { opacity: 0.45; cursor: not-allowed; }
  .mascot-box { display: flex; gap: 12px; align-items: flex-start; background: var(--muted); border: 1px solid var(--border); border-radius: 12px; padding: 14px; margin-bottom: 16px; }
  .grid-2 { display: grid; grid-template-columns: 1fr; gap: 16px; }
  @media (min-width: 860px) { .grid-2 { grid-template-columns: 1.3fr 1fr; } }
  label { display: block; font-weight: 600; font-size: 0.9rem; margin-bottom: 4px; }
  input[type="text"], input[type="number"], select, textarea { width: 100%; padding: 10px; border: 1px solid var(--border); border-radius: 8px; font: inherit; font-size: 0.95rem; }
  textarea { min-height: 82px; resize: vertical; }
  input[type="range"] { width: 100%; accent-color: var(--emerald); }
  canvas { width: 100%; height: auto; border: 1px solid var(--border); border-radius: 10px; background: #F8FBF9; display: block; }
  table { width: 100%; border-collapse: collapse; font-size: 0.85rem; font-variant-numeric: tabular-nums; }
  th, td { border-bottom: 1px solid var(--muted); padding: 8px; text-align: left; }
  th { background: var(--bg); color: var(--ink2); }
  .hint-box { border: 1px solid #F59E0B; background: #FEF3C7; color: #92400E; padding: 10px 12px; border-radius: 8px; font-size: 0.85rem; margin-top: 8px; }
  .ok-box { border: 1px solid var(--emerald); background: var(--muted); color: #065F46; padding: 10px 12px; border-radius: 8px; font-size: 0.85rem; margin-top: 8px; }
  .err-box { border: 1px solid #DC2626; background: #FEE2E2; color: #991B1B; padding: 10px 12px; border-radius: 8px; font-size: 0.85rem; margin-top: 10px; }
  .nav-footer { display: flex; justify-content: space-between; gap: 10px; margin-top: 18px; }
  @media (prefers-reduced-motion: reduce) { * { transition: none !important; animation: none !important; } }
</style>
</head>
<body>
<header>
  <div class="header-row">
    <div class="brand">Detektif Sains · Lab Maya Pesawat Sederhana</div>
    <div class="toolbar">
      <button type="button" class="btn" id="btn-font">Huruf: Normal</button>
      <button type="button" class="btn" id="btn-mute">Suara: Aktif</button>
      <button type="button" class="btn" id="btn-reset">Mulai Ulang</button>
    </div>
  </div>
</header>

<main class="wrap">
  <div id="mission-meta" style="font-size:0.85rem;color:var(--ink2);margin-bottom:6px;"></div>
  <div class="stepper" id="stepper"></div>
  <div id="stage"></div>
</main>

<script>
// =========================================================================
// KONFIGURASI GURU (SILAKAN EDIT TEKS, SOAL, ATAU PARAMETER DI BAGIAN INI)
// =========================================================================
const APP_CONFIG = ${serializedConfig};

const STORAGE_KEY = 'mpi_pesawat_sederhana_mandiri_v2';
const MISSIONS = [
  'Misi 0 · Identitas',
  'Misi 1 · Masalah',
  'Misi 2 · Konsep',
  'Misi 3 · Lab Maya',
  'Misi 4 · Olah Data',
  'Misi 5 · Rekayasa Ramp',
  'Misi 6 · Simpulan',
  'Misi 7 · Evaluasi',
  'Misi 8 · Rekap & PDF'
];

function defaultState() {
  return {
    step: 0, maxStep: 0, fontScale: 'normal', muted: false,
    student: { name: '', className: 'VIII-A', absentNo: '', date: new Date().toLocaleDateString('id-ID') },
    m1: { question: '', hypothesis: '' },
    m2: { activeCard: 0, answers: {}, wrongs: {}, solved: [] },
    m3: { tool: 'bidang_miring', incMass: 50, incH: 1.2, incS: 3.0, levMass: 40, levLb: 0.5, levLk: 1.5, incTrials: [], levTrials: [], varFree: '', varDep: '', varCtrl: '', note: '' },
    m4: { answers: {}, wrongs: {}, solved: [], pattern: '' },
    m5: { rampS: 3.5, surface: 'semen_beralur', passed: false, reason: '', prediction: '' },
    m6: { conclusion: '', gotong: '', reflection: '' },
    m7: { answers: {}, wrongs: {}, submitted: [] }
  };
}

let state = defaultState();
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) state = Object.assign(defaultState(), JSON.parse(raw));
} catch (e) {}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

let audioCtx = null;
function beep(freq, dur) {
  if (state.muted) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.frequency.value = freq;
    g.gain.value = 0.06;
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) {}
}

function calcInclined(m, h, s) {
  const W = m * APP_CONFIG.gravity;
  const safeS = Math.max(h + 0.2, s);
  const km = Math.round((safeS / h) * 100) / 100;
  const F = Math.round(((W * h) / safeS) * 100) / 100;
  const work = Math.round(W * h * 100) / 100;
  const deg = Math.round((Math.asin(Math.min(1, h / safeS)) * 180 / Math.PI) * 100) / 100;
  return { W, km, F, work, deg, safeS };
}

function calcLever(m, lb, lk) {
  const W = m * APP_CONFIG.gravity;
  const km = Math.round((lk / lb) * 100) / 100;
  const F = Math.round(((W * lb) / lk) * 100) / 100;
  return { W, km, F };
}

function applyPrefs() {
  document.documentElement.className = 'font-' + state.fontScale;
  document.getElementById('btn-font').textContent = 'Huruf: ' + (state.fontScale === 'normal' ? 'Normal' : state.fontScale === 'large' ? 'Besar' : 'Ekstra');
  document.getElementById('btn-mute').textContent = 'Suara: ' + (state.muted ? 'Bisukan' : 'Aktif');
}

document.getElementById('btn-font').onclick = function() {
  state.fontScale = state.fontScale === 'normal' ? 'large' : state.fontScale === 'large' ? 'xlarge' : 'normal';
  saveState(); applyPrefs(); beep(540, 0.06);
};
document.getElementById('btn-mute').onclick = function() {
  state.muted = !state.muted; saveState(); applyPrefs();
};
document.getElementById('btn-reset').onclick = function() {
  if (confirm('Yakin ingin menghapus semua jawaban dan memulai misi dari awal?')) {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = defaultState(); render();
  }
};

function goStep(n) {
  state.step = n;
  if (n > state.maxStep) state.maxStep = n;
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function esc(s) {
  return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function renderStepper() {
  document.getElementById('mission-meta').textContent =
    APP_CONFIG.schoolName + ' · ' + APP_CONFIG.subject + ' · ' + APP_CONFIG.gradePhase + ' · Topik: ' + APP_CONFIG.topic;
  const el = document.getElementById('stepper');
  el.innerHTML = MISSIONS.map((m, i) =>
    '<button type="button" class="step-btn ' + (i === state.step ? 'active' : '') + '" ' +
    (i > state.maxStep ? 'disabled' : '') + ' onclick="goStep(' + i + ')">' + m + '</button>'
  ).join('');
}

let lastChartUrl = null;

function render() {
  applyPrefs();
  renderStepper();
  const stage = document.getElementById('stage');
  const s = state.step;

  if (s === 0) {
    stage.innerHTML =
      '<div class="mascot-box"><div><strong>' + esc(APP_CONFIG.mascotName) + ':</strong> Halo Detektif Sains! Mari bantu warga ' + esc(APP_CONFIG.villageName) + ' (Pak Karto, Cak Mat, Koh Hendra, dan Mbah Sastro) memecahkan tantangan panen dan jalur kursi roda Balai Desa dengan Pesawat Sederhana.</div></div>' +
      '<div class="card"><h2>Identitas Peserta Didik</h2>' +
      '<div style="display:grid;gap:12px;max-width:520px;">' +
      '<div><label>Nama Lengkap *</label><input type="text" id="in-name" value="' + esc(state.student.name) + '" placeholder="Contoh: Siti Aminah" /></div>' +
      '<div><label>Kelas *</label><input type="text" id="in-class" value="' + esc(state.student.className) + '" /></div>' +
      '<div><label>Nomor Absen *</label><input type="text" id="in-abs" value="' + esc(state.student.absentNo) + '" placeholder="Contoh: 14" /></div>' +
      '<div><label>Tanggal</label><input type="text" value="' + esc(state.student.date) + '" readonly /></div>' +
      '</div><div id="err-msg"></div>' +
      '<div class="nav-footer"><span></span><button type="button" class="btn btn-primary" id="next-0">Mulai Misi 1</button></div></div>';
    document.getElementById('next-0').onclick = function() {
      state.student.name = document.getElementById('in-name').value.trim();
      state.student.className = document.getElementById('in-class').value.trim();
      state.student.absentNo = document.getElementById('in-abs').value.trim();
      if (!state.student.name || !state.student.className || !state.student.absentNo) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Mohon lengkapi nama, kelas, dan nomor absen terlebih dahulu ya!</div>';
        beep(240, 0.12); return;
      }
      beep(660, 0.12); goStep(1);
    };
  } else if (s === 1) {
    stage.innerHTML =
      '<div class="mascot-box"><div><strong>' + esc(APP_CONFIG.mascotName) + ':</strong> Di Desa Harmoni, warga bergotong royong menaikkan karung panen 50 kg ke bak pikap setinggi 1,2 m, sekaligus menyiapkan akses kursi roda untuk Mbah Sastro di tangga Balai Desa (0,8 m).</div></div>' +
      '<div class="card"><h2>Misi 1 · Temukan Masalah</h2>' +
      '<p>Tuliskan pertanyaan penyelidikanmu serta dugaan awal (hipotesis) tentang bagaimana papan miring atau pengungkit memengaruhi gaya dorong!</p>' +
      '<label>Pertanyaan Penyelidikanmu *</label><textarea id="m1-q">' + esc(state.m1.question) + '</textarea>' +
      '<label style="margin-top:12px;">Dugaan Awal (Hipotesis) *</label><textarea id="m1-h">' + esc(state.m1.hypothesis) + '</textarea>' +
      '<div id="err-msg"></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(0)">Kembali</button><button type="button" class="btn btn-primary" id="next-1">Lanjut ke Misi 2</button></div></div>';
    document.getElementById('next-1').onclick = function() {
      state.m1.question = document.getElementById('m1-q').value.trim();
      state.m1.hypothesis = document.getElementById('m1-h').value.trim();
      if (state.m1.question.length < 5 || state.m1.hypothesis.length < 5) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Tuliskan pertanyaan dan dugaan awalmu minimal 5 huruf sebelum lanjut.</div>';
        return;
      }
      beep(660, 0.12); goStep(2);
    };
  } else if (s === 2) {
    const c = APP_CONFIG.conceptCards[state.m2.activeCard];
    stage.innerHTML =
      '<div class="card"><h2>Misi 2 · Pelajari Konsep Pesawat Sederhana</h2>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">' +
      APP_CONFIG.conceptCards.map((item, idx) =>
        '<button type="button" class="btn ' + (idx === state.m2.activeCard ? 'btn-primary' : '') + '" onclick="state.m2.activeCard=' + idx + ';saveState();render();">' + esc(item.title) + '</button>'
      ).join('') + '</div>' +
      '<div style="background:var(--bg);padding:14px;border-radius:10px;border:1px solid var(--border);">' +
      '<h3 style="margin-top:0;">' + esc(c.title) + '</h3><p>' + esc(c.principle) + '</p>' +
      '<p><strong>Rumus:</strong> <code>' + esc(c.formulaForce) + '</code> · <code>' + esc(c.formulaKM) + '</code></p>' +
      '<p><strong>Contoh Desa:</strong> ' + esc(c.villageExample) + '</p>' +
      '<p style="color:#92400E;"><strong>Waspada Miskonsepsi:</strong> ' + esc(c.misconceptionNote) + '</p></div></div>' +
      '<div class="card"><h3>Mini-Kuis Konsep (Berpetunjuk Otomatis)</h3>' +
      renderQuizList(APP_CONFIG.mission2Quiz, state.m2.answers, state.m2.wrongs, 'm2') +
      '<div id="err-msg"></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(1)">Kembali</button><button type="button" class="btn btn-primary" id="next-2">Lanjut ke Lab Maya (Misi 3)</button></div></div>';
    document.getElementById('next-2').onclick = function() {
      const done = APP_CONFIG.mission2Quiz.every(q => state.m2.answers[q.id] === q.correctIndex);
      if (!done) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Selesaikan seluruh mini-kuis dengan benar terlebih dahulu (gunakan petunjuk bila perlu).</div>';
        return;
      }
      beep(660, 0.12); goStep(3);
    };
  } else if (s === 3) {
    const inc = calcInclined(state.m3.incMass, state.m3.incH, state.m3.incS);
    const lev = calcLever(state.m3.levMass, state.m3.levLb, state.m3.levLk);
    const totalT = state.m3.incTrials.length + state.m3.levTrials.length;
    stage.innerHTML =
      '<div class="card"><h2>Misi 3 · Lab Maya (Eksperimen Variabel)</h2>' +
      '<div class="ok-box" style="margin-bottom:12px;"><strong>Asumsi Simulasi:</strong> ' + APP_CONFIG.simulationAssumptions.join(' ') + '</div>' +
      '<div style="display:flex;gap:8px;margin-bottom:12px;">' +
      '<button type="button" class="btn ' + (state.m3.tool==='bidang_miring'?'btn-primary':'') + '" onclick="state.m3.tool=\'bidang_miring\';saveState();render();">Bidang Miring</button>' +
      '<button type="button" class="btn ' + (state.m3.tool==='tuas'?'btn-primary':'') + '" onclick="state.m3.tool=\'tuas\';saveState();render();">Tuas / Pengungkit</button></div>' +
      '<div class="grid-2"><canvas id="lab-canvas" width="600" height="270"></canvas><div>' +
      (state.m3.tool === 'bidang_miring'
        ? '<label>Massa m: ' + state.m3.incMass + ' kg</label><input type="range" min="20" max="100" step="10" value="' + state.m3.incMass + '" oninput="state.m3.incMass=+this.value;renderLab();" />' +
          '<label>Tinggi h: ' + state.m3.incH + ' m</label><input type="range" min="0.5" max="2.0" step="0.1" value="' + state.m3.incH + '" oninput="state.m3.incH=+this.value;if(state.m3.incS<=state.m3.incH+0.3)state.m3.incS=+(state.m3.incH+0.5).toFixed(1);renderLab();" />' +
          '<label>Panjang Papan s: ' + inc.safeS + ' m</label><input type="range" min="1.5" max="6.0" step="0.5" value="' + inc.safeS + '" oninput="state.m3.incS=+this.value;renderLab();" />' +
          '<p id="lab-readout" style="font-weight:700;">W=' + inc.W + ' N · F=' + inc.F + ' N · KM=' + inc.km + '× · Usaha=' + inc.work + ' J</p>' +
          '<button type="button" class="btn btn-primary" onclick="recordInc()">+ Rekam Data Bidang Miring</button>'
        : '<label>Massa m: ' + state.m3.levMass + ' kg</label><input type="range" min="10" max="100" step="10" value="' + state.m3.levMass + '" oninput="state.m3.levMass=+this.value;renderLab();" />' +
          '<label>Lengan Beban lb: ' + state.m3.levLb + ' m</label><input type="range" min="0.2" max="1.5" step="0.1" value="' + state.m3.levLb + '" oninput="state.m3.levLb=+this.value;renderLab();" />' +
          '<label>Lengan Kuasa lk: ' + state.m3.levLk + ' m</label><input type="range" min="0.4" max="3.0" step="0.2" value="' + state.m3.levLk + '" oninput="state.m3.levLk=+this.value;renderLab();" />' +
          '<p id="lab-readout" style="font-weight:700;">W=' + lev.W + ' N · F=' + lev.F + ' N · KM=' + lev.km + '×</p>' +
          '<button type="button" class="btn btn-primary" onclick="recordLev()">+ Rekam Data Tuas</button>'
      ) + '</div></div></div>' +
      '<div class="card"><h3>Tabel Data Simulasi (' + totalT + ' / minimal 3 percobaan)</h3>' +
      buildTrialTables() +
      '<div style="display:grid;gap:10px;margin-top:14px;">' +
      '<div><label>Variabel Bebas (yang kamu ubah) *</label><input type="text" id="m3-vf" value="' + esc(state.m3.varFree) + '" /></div>' +
      '<div><label>Variabel Terikat (yang berubah/diukur) *</label><input type="text" id="m3-vd" value="' + esc(state.m3.varDep) + '" /></div>' +
      '<div><label>Variabel Kontrol (yang dibuat tetap) *</label><input type="text" id="m3-vc" value="' + esc(state.m3.varCtrl) + '" /></div>' +
      '<div><label>Catatan Pengamatan *</label><textarea id="m3-note">' + esc(state.m3.note) + '</textarea></div></div>' +
      '<div id="err-msg"></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(2)">Kembali</button><button type="button" class="btn btn-primary" id="next-3">Lanjut ke Olah Data (Misi 4)</button></div></div>';
    drawLabCanvas();
    document.getElementById('next-3').onclick = function() {
      state.m3.varFree = document.getElementById('m3-vf').value.trim();
      state.m3.varDep = document.getElementById('m3-vd').value.trim();
      state.m3.varCtrl = document.getElementById('m3-vc').value.trim();
      state.m3.note = document.getElementById('m3-note').value.trim();
      if (state.m3.incTrials.length + state.m3.levTrials.length < 3 || !state.m3.varFree || !state.m3.varDep || !state.m3.varCtrl || !state.m3.note) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Rekam minimal 3 data simulasi dan lengkapi seluruh kolom variabel &amp; catatan.</div>';
        return;
      }
      beep(660, 0.12); goStep(4);
    };
  } else if (s === 4) {
    stage.innerHTML =
      '<div class="card"><h2>Misi 4 · Olah Data &amp; Grafik Otomatis</h2>' +
      '<canvas id="chart-canvas" width="660" height="300"></canvas>' +
      '<div style="margin-top:14px;"><label>Interpretasi Pola Grafik *</label><textarea id="m4-pat" placeholder="Jelaskan hubungan antara panjang lintasan s / lengan kuasa lk terhadap gaya F dan KM...">' + esc(state.m4.pattern) + '</textarea></div></div>' +
      '<div class="card"><h3>Latihan Hitung Kasus Desa</h3>' +
      renderQuizList(APP_CONFIG.mission4Quiz, state.m4.answers, state.m4.wrongs, 'm4') +
      '<div id="err-msg"></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(3)">Kembali</button><button type="button" class="btn btn-primary" id="next-4">Lanjut ke Misi 5</button></div></div>';
    drawChartCanvas();
    document.getElementById('next-4').onclick = function() {
      state.m4.pattern = document.getElementById('m4-pat').value.trim();
      const done = APP_CONFIG.mission4Quiz.every(q => state.m4.answers[q.id] === q.correctIndex);
      if (state.m4.pattern.length < 10 || !done) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Tuliskan interpretasi pola grafik dan selesaikan latihan hitung dengan benar.</div>';
        return;
      }
      beep(660, 0.12); goStep(5);
    };
  } else if (s === 5) {
    const r = calcInclined(75, 0.8, state.m5.rampS);
    const pass = state.m5.rampS <= 6.0 && r.F <= 150 && r.deg <= 12;
    stage.innerHTML =
      '<div class="card"><h2>Misi 5 · Rekayasa Jalur Kursi Roda (Ramp) Balai Desa</h2>' +
      '<p>Beban kursi roda + Mbah Sastro = 75 kg (750 N), tinggi tangga h = 0,8 m. Syarat lolos: panjang s ≤ 6,0 m, gaya dorong F ≤ 150 N, sudut ≤ 12°.</p>' +
      '<label>Panjang Ramp (s): ' + state.m5.rampS.toFixed(1) + ' m</label>' +
      '<input type="range" min="1.5" max="6.5" step="0.1" value="' + state.m5.rampS + '" oninput="state.m5.rampS=+this.value;state.m5.passed=false;saveState();render();" />' +
      '<div class="' + (pass ? 'ok-box' : 'hint-box') + '">F = ' + r.F + ' N · KM = ' + r.km + '× · Sudut = ' + r.deg + '° · Status: <strong>' + (pass ? 'LOLOS KRITERIA AMAN' : 'BELUM LOLOS') + '</strong></div>' +
      '<div style="margin-top:12px;"><button type="button" class="btn btn-info" id="btn-test-ramp">Uji Kelayakan Desain Ramp</button></div>' +
      '<div style="margin-top:12px;"><label>Alasan Ilmiah Rancanganmu *</label><textarea id="m5-rea">' + esc(state.m5.reason) + '</textarea></div>' +
      '<div style="margin-top:12px;"><label>Prediksi Keberhasilan di Balai Desa *</label><textarea id="m5-pre">' + esc(state.m5.prediction) + '</textarea></div>' +
      '<div id="err-msg"></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(4)">Kembali</button><button type="button" class="btn btn-primary" id="next-5">Lanjut ke Misi 6</button></div></div>';
    document.getElementById('btn-test-ramp').onclick = function() {
      state.m5.passed = pass; saveState(); beep(pass ? 780 : 250, 0.14); render();
    };
    document.getElementById('next-5').onclick = function() {
      state.m5.reason = document.getElementById('m5-rea').value.trim();
      state.m5.prediction = document.getElementById('m5-pre').value.trim();
      if (!state.m5.passed || state.m5.reason.length < 10 || state.m5.prediction.length < 10) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Pastikan desain ramp lolos uji kelayakan dan isi alasan serta prediksimu.</div>';
        return;
      }
      beep(660, 0.12); goStep(6);
    };
  } else if (s === 6) {
    stage.innerHTML =
      '<div class="card"><h2>Misi 6 · Simpulkan &amp; Refleksi</h2>' +
      '<label>Kesimpulan Terhadap Dugaan Awal (Hipotesis Misi 1) *</label><textarea id="m6-c">' + esc(state.m6.conclusion) + '</textarea>' +
      '<label style="margin-top:12px;">Kaitan Pesawat Sederhana dalam Gotong Royong Desa *</label><textarea id="m6-g">' + esc(state.m6.gotong) + '</textarea>' +
      '<label style="margin-top:12px;">Refleksi Diri *</label><textarea id="m6-r">' + esc(state.m6.reflection) + '</textarea>' +
      '<div id="err-msg"></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(5)">Kembali</button><button type="button" class="btn btn-primary" id="next-6">Lanjut ke Evaluasi (Misi 7)</button></div></div>';
    document.getElementById('next-6').onclick = function() {
      state.m6.conclusion = document.getElementById('m6-c').value.trim();
      state.m6.gotong = document.getElementById('m6-g').value.trim();
      state.m6.reflection = document.getElementById('m6-r').value.trim();
      if (state.m6.conclusion.length < 8 || state.m6.gotong.length < 8 || state.m6.reflection.length < 8) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Mohon isi ketiga bagian kesimpulan dan refleksi dengan lengkap.</div>';
        return;
      }
      beep(660, 0.12); goStep(7);
    };
  } else if (s === 7) {
    stage.innerHTML =
      '<div class="card"><h2>Misi 7 · Evaluasi Akhir Detektif Sains</h2>' +
      renderQuizList(APP_CONFIG.mission7Evaluation, state.m7.answers, state.m7.wrongs, 'm7') +
      '<div id="err-msg"></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(6)">Kembali</button><button type="button" class="btn btn-primary" id="next-7">Lihat Rekap &amp; Unduh PDF</button></div></div>';
    document.getElementById('next-7').onclick = function() {
      const answeredAll = APP_CONFIG.mission7Evaluation.every(q => typeof state.m7.answers[q.id] === 'number');
      if (!answeredAll) {
        document.getElementById('err-msg').innerHTML = '<div class="err-box">Jawab semua 5 soal evaluasi terlebih dahulu sebelum membuka rekap.</div>';
        return;
      }
      beep(880, 0.2); goStep(8);
    };
  } else {
    const benar = APP_CONFIG.mission7Evaluation.filter(q => state.m7.answers[q.id] === q.correctIndex).length;
    const skor = Math.round((benar / APP_CONFIG.mission7Evaluation.length) * 100);
    stage.innerHTML =
      '<div class="card"><h2>Misi 8 · Rekap Misi, Lencana &amp; Ekspor PDF</h2>' +
      '<p><strong>Nama:</strong> ' + esc(state.student.name) + ' · <strong>Kelas:</strong> ' + esc(state.student.className) + ' · <strong>Skor Evaluasi:</strong> ' + skor + '/100</p>' +
      '<p><strong>Lencana Tercapai:</strong> ' + APP_CONFIG.badges.map(b => b.name).join(' · ') + '</p>' +
      '<button type="button" class="btn btn-primary" onclick="exportPdf()">Unduh LKPD PDF</button>' +
      '<div style="margin-top:16px;font-size:0.85rem;color:var(--ink2);"><strong>Fakta Sains / Sumber Rujukan:</strong><ul>' +
      APP_CONFIG.scienceReferences.map(r => '<li><strong>' + esc(r.title) + ':</strong> ' + esc(r.source) + '</li>').join('') +
      '</ul></div>' +
      '<div class="nav-footer"><button type="button" class="btn" onclick="goStep(7)">Kembali</button><span></span></div></div>';
  }
}

function renderQuizList(questions, answers, wrongs, bucket) {
  return questions.map((q, idx) => {
    const chosen = answers[q.id];
    const wCount = wrongs[q.id] || 0;
    const isCorrect = chosen === q.correctIndex;
    let fb = '';
    if (typeof chosen === 'number') {
      if (isCorrect) {
        fb = '<div class="ok-box"><strong>Benar!</strong> ' + esc(q.explanation) + '</div>';
      } else {
        fb = '<div class="hint-box"><strong>Belum tepat.</strong> ' +
          (wCount >= 1 ? '<div><em>Petunjuk 1:</em> ' + esc(q.hint1) + '</div>' : '') +
          (wCount >= 2 ? '<div style="margin-top:4px;"><em>Petunjuk 2:</em> ' + esc(q.hint2) + '</div>' : '') +
          '</div>';
      }
    }
    return '<div style="border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:12px;">' +
      '<p style="margin-top:0;font-weight:600;">' + (idx + 1) + '. ' + esc(q.question) + '</p>' +
      '<div style="display:grid;gap:6px;">' +
      q.options.map((opt, oi) =>
        '<button type="button" class="btn ' + (chosen === oi ? (isCorrect ? 'btn-primary' : 'btn-info') : '') +
        '" style="text-align:left;" onclick="answerQuiz(\'' + bucket + '\',\'' + q.id + '\',' + oi + ')">' +
        String.fromCharCode(65 + oi) + '. ' + esc(opt) + '</button>'
      ).join('') + '</div>' + fb + '</div>';
  }).join('');
}

window.answerQuiz = function(bucket, qid, oi) {
  const list = bucket === 'm2' ? APP_CONFIG.mission2Quiz : bucket === 'm4' ? APP_CONFIG.mission4Quiz : APP_CONFIG.mission7Evaluation;
  const q = list.find(x => x.id === qid);
  const store = state[bucket];
  store.answers[qid] = oi;
  if (oi === q.correctIndex) { beep(740, 0.14); } else { store.wrongs[qid] = (store.wrongs[qid] || 0) + 1; beep(240, 0.14); }
  saveState(); render();
};

window.renderLab = function() { saveState(); drawLabCanvas(); };

window.recordInc = function() {
  const c = calcInclined(state.m3.incMass, state.m3.incH, state.m3.incS);
  state.m3.incTrials.push({ m: state.m3.incMass, W: c.W, h: state.m3.incH, s: c.safeS, F: c.F, km: c.km, work: c.work });
  saveState(); beep(660, 0.12); render();
};

window.recordLev = function() {
  const c = calcLever(state.m3.levMass, state.m3.levLb, state.m3.levLk);
  state.m3.levTrials.push({ m: state.m3.levMass, W: c.W, lb: state.m3.levLb, lk: state.m3.levLk, F: c.F, km: c.km });
  saveState(); beep(660, 0.12); render();
};

function buildTrialTables() {
  let html = '';
  if (state.m3.incTrials.length) {
    html += '<p><strong>Data Simulasi Bidang Miring</strong></p><table><thead><tr><th>No</th><th>m(kg)</th><th>W(N)</th><th>h(m)</th><th>s(m)</th><th>F(N)</th><th>KM</th></tr></thead><tbody>' +
      state.m3.incTrials.map((t, i) => '<tr><td>' + (i + 1) + '</td><td>' + t.m + '</td><td>' + t.W + '</td><td>' + t.h + '</td><td>' + t.s + '</td><td>' + t.F + '</td><td>' + t.km + '×</td></tr>').join('') +
      '</tbody></table>';
  }
  if (state.m3.levTrials.length) {
    html += '<p style="margin-top:10px;"><strong>Data Simulasi Tuas</strong></p><table><thead><tr><th>No</th><th>m(kg)</th><th>W(N)</th><th>lb(m)</th><th>lk(m)</th><th>F(N)</th><th>KM</th></tr></thead><tbody>' +
      state.m3.levTrials.map((t, i) => '<tr><td>' + (i + 1) + '</td><td>' + t.m + '</td><td>' + t.W + '</td><td>' + t.lb + '</td><td>' + t.lk + '</td><td>' + t.F + '</td><td>' + t.km + '×</td></tr>').join('') +
      '</tbody></table>';
  }
  return html || '<p style="color:var(--ink2);">Belum ada data terekam.</p>';
}

function drawLabCanvas() {
  const canvas = document.getElementById('lab-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#F8FBF9'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const ro = document.getElementById('lab-readout');

  if (state.m3.tool === 'bidang_miring') {
    const c = calcInclined(state.m3.incMass, state.m3.incH, state.m3.incS);
    if (ro) ro.textContent = 'W=' + c.W + ' N · F=' + c.F + ' N · KM=' + c.km + '× · Usaha=' + c.work + ' J';
    const gy = 230, rx = 520, topY = gy - state.m3.incH * 65, sx = Math.max(40, rx - c.safeS * 65);
    ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(rx, gy); ctx.lineTo(rx, topY); ctx.closePath();
    ctx.fillStyle = '#DCECE2'; ctx.fill();
    ctx.strokeStyle = '#D97706'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx, gy); ctx.lineTo(rx, topY); ctx.stroke();
    ctx.fillStyle = '#0F172A'; ctx.font = 'bold 12px monospace';
    ctx.fillText('s=' + c.safeS + 'm, h=' + state.m3.incH + 'm, F=' + c.F + 'N', 50, 32);
  } else {
    const c = calcLever(state.m3.levMass, state.m3.levLb, state.m3.levLk);
    if (ro) ro.textContent = 'W=' + c.W + ' N · F=' + c.F + ' N · KM=' + c.km + '×';
    ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.moveTo(240, 155); ctx.lineTo(222, 210); ctx.lineTo(258, 210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#0F172A'; ctx.fillRect(90, 148, 390, 8);
    ctx.fillStyle = '#F59E0B'; ctx.fillRect(105, 114, 34, 34);
    ctx.fillStyle = '#0284C7'; ctx.fillText('F=' + c.F + 'N (KM=' + c.km + 'x)', 330, 120);
  }
}

function drawChartCanvas() {
  const canvas = document.getElementById('chart-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const src = state.m3.incTrials.length ? state.m3.incTrials.map(t => ({ x: t.s, F: t.F, km: t.km })) : state.m3.levTrials.map(t => ({ x: t.lk, F: t.F, km: t.km }));
  if (!src.length) return;
  src.sort((a, b) => a.x - b.x);
  const pad = 54, pw = canvas.width - pad * 2, ph = canvas.height - pad * 2;
  const maxX = Math.max(...src.map(p => p.x)), minX = Math.min(...src.map(p => p.x)), spanX = maxX - minX || 1;
  const maxF = Math.max(100, ...src.map(p => p.F)) * 1.15;
  ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(pad, pad); ctx.lineTo(pad, pad + ph); ctx.lineTo(pad + pw, pad + ph); ctx.stroke();
  ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 2.5; ctx.beginPath();
  src.forEach((p, i) => {
    const px = src.length === 1 ? pad + pw / 2 : pad + ((p.x - minX) / spanX) * pw;
    const py = pad + ph - (p.F / maxF) * ph;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    ctx.fillStyle = '#0284C7'; ctx.fillRect(px - 3, py - 3, 6, 6);
    ctx.fillStyle = '#0F172A'; ctx.font = '11px monospace'; ctx.fillText(p.x + 'm (' + p.F + 'N)', px - 18, py - 10);
  });
  ctx.stroke();
  lastChartUrl = canvas.toDataURL('image/png');
}

window.exportPdf = function() {
  if (!window.jspdf) { alert('Library jsPDF membutuhkan koneksi internet saat pertama dimuat.'); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let y = 16;
  doc.setFontSize(14); doc.text('LKPD DIGITAL: ' + APP_CONFIG.topic.toUpperCase(), 14, y); y += 8;
  doc.setFontSize(10);
  doc.text('Nama: ' + state.student.name + ' | Kelas: ' + state.student.className + ' | Absen: ' + state.student.absentNo, 14, y); y += 8;
  const addBlock = (t, v) => {
    const lines = doc.splitTextToSize(t + ': ' + (v || '-'), 180);
    if (y + lines.length * 5 > 280) { doc.addPage(); y = 16; }
    doc.text(lines, 14, y); y += lines.length * 5 + 3;
  };
  addBlock('Pertanyaan Misi 1', state.m1.question);
  addBlock('Hipotesis Misi 1', state.m1.hypothesis);
  addBlock('Variabel Bebas', state.m3.varFree);
  addBlock('Variabel Terikat', state.m3.varDep);
  addBlock('Variabel Kontrol', state.m3.varCtrl);
  addBlock('Catatan Lab Maya', state.m3.note);
  if (state.m3.incTrials.length && doc.autoTable) {
    doc.autoTable({ startY: y, head: [['No', 'm(kg)', 'W(N)', 'h(m)', 's(m)', 'F(N)', 'KM']], body: state.m3.incTrials.map((t, i) => [i+1, t.m, t.W, t.h, t.s, t.F, t.km+'x']) });
    y = doc.lastAutoTable.finalY + 6;
  }
  if (lastChartUrl) {
    if (y + 55 > 280) { doc.addPage(); y = 16; }
    doc.addImage(lastChartUrl, 'PNG', 14, y, 110, 50); y += 54;
  }
  addBlock('Interpretasi Grafik (Misi 4)', state.m4.pattern);
  addBlock('Desain Ramp (Misi 5)', 's=' + state.m5.rampS + 'm | Alasan: ' + state.m5.reason + ' | Prediksi: ' + state.m5.prediction);
  addBlock('Kesimpulan & Refleksi (Misi 6)', state.m6.conclusion + ' / ' + state.m6.gotong + ' / ' + state.m6.reflection);
  const benar = APP_CONFIG.mission7Evaluation.filter(q => state.m7.answers[q.id] === q.correctIndex).length;
  addBlock('Skor Evaluasi (Misi 7)', Math.round((benar / APP_CONFIG.mission7Evaluation.length) * 100) + '/100');
  doc.save('LKPD_PesawatSederhana_' + (state.student.name.replace(/[^a-zA-Z0-9]/g, '_') || 'Siswa') + '.pdf');
};

render();
<\/script>
</body>
</html>`;

  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'MPI_PesawatSederhana_SMPInteraktif.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
