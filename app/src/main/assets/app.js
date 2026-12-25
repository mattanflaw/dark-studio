const BARS =;
const STRUCTURE = [
  { name: 'Intro', tracks: ['Melody', 'Effects (LPF)'] },
  { name: 'Hook', tracks: ['808', 'Beat', 'Melody', 'Effects'] },
  { name: 'Verse', tracks: ['808', 'Beat (light)', 'Melody'] },
  { name: 'Bridge', tracks: ['Melody', 'Effects (Half-Time)'] },
  { name: 'Hook', tracks: ['808', 'Beat', 'Melody', 'Effects'] },
  { name: 'Verse', tracks: ['808', 'Beat (light)', 'Melody'] },
  { name: 'Outro', tracks: ['Melody', 'Effects (Fade)'] }
];
const MELODY = [233.08, 0, 246.94, 0, 233.08, 0, 349.23, 0, 233.08, 0, 246.94, 0, 277.18, 0, 246.94, 0];
const BASS_STEPS =;
const HAT_FULL =;
const HAT_LIGHT =;

let bpm = 130, taps = [], sections = [], ctx = null, timer = null, playing = false;
let secIdx = 0, barInSec = 0, step = 0;

const bpmEl = document.getElementById('bpm');
const songEl = document.getElementById('song');
const playBtn = document.getElementById('play');

function initAudio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
}

function play808(t, freq = 58.27, slide = false) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq * 2.2, t);
  o.frequency.exponentialRampToValueAtTime(freq, t + 0.045);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * 1.19, t + 0.35);
  g.gain.setValueAtTime(0.9, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + 0.66);
}

function playClap(t) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1400;
  g.gain.setValueAtTime(0.45, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

function playHat(t) {
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.035, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; f.type = 'highpass'; f.frequency.value = 7500;
  g.gain.setValueAtTime(0.18, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

function playMelody(t, freq, dark) {
  if (!freq) return;
  const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  o.type = 'triangle';
  o.frequency.setValueAtTime(freq, t);
  f.type = 'lowpass';
  f.frequency.value = dark ? 650 : 2200;
  g.gain.setValueAtTime(0.22, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
  o.connect(f).connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + 0.4);
}

function tick() {
  const sec = sections[secIdx];
  const t = ctx.currentTime;
  const has808 = sec.tracks.includes('808');
  const fullBeat = sec.tracks.includes('Beat');
  const lightBeat = sec.tracks.includes('Beat (light)');
  const darkFx = sec.tracks.some((x) => x.includes('LPF') || x.includes('Fade'));
  const halfTime = sec.tracks.includes('Effects (Half-Time)');

  if (has808 && BASS_STEPS.includes(step)) play808(t, 58.27, step === 10);
  if ((fullBeat || lightBeat) && step === 8) playClap(t);
  if (fullBeat && HAT_FULL.includes(step)) playHat(t);
  if (lightBeat && HAT_LIGHT.includes(step)) playHat(t);
  if (!halfTime || step % 2 === 0) {
    const idx = halfTime ? step / 2 : step;
    playMelody(t, halfTime ? MELODY[idx] / 2 : MELODY[idx], darkFx);
  }

  document.querySelectorAll('.sec').forEach((el, i) => el.classList.toggle('active', i === secIdx));
  step = (step + 1) % 16;
  if (step === 0 && ++barInSec >= sec.bars) {
    barInSec = 0;
    secIdx = (secIdx + 1) % sections.length;
  }
  timer = setTimeout(tick, (60 / bpm / 4) * 1000);
}

document.getElementById('tap').addEventListener('pointerdown', () => {
  const now = performance.now();
  if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
  taps.push(now);
  if (taps.length > 6) taps.shift();
  if (taps.length > 1) {
    const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
    bpm = Math.min(220, Math.max(60, Math.round(60000 / avg)));
    bpmEl.textContent = `${bpm} BPM`;
  }
});

playBtn.addEventListener('click', () => {
  initAudio();
  playing = !playing;
  playBtn.textContent = playing ? 'STOP' : 'PLAY';
  if (playing) { secIdx = 0; barInSec = 0; step = 0; tick(); }
  else clearTimeout(timer);
});

function generateSong() {
  songEl.innerHTML = '';
  sections = STRUCTURE.map((s) => ({
    ...s,
    bars: BARS[Math.floor(Math.random() * BARS.length)]
  }));
  sections.forEach((sec, i) => {
    const row = document.createElement('div');
    row.className = 'sec';
    const info = document.createElement('span');
    info.textContent = `${sec.name} — ${sec.tracks.join(' + ')}`;
    const sel = document.createElement('select');
    BARS.forEach((n) => {
      const opt = document.createElement('option');
      opt.value = n; opt.textContent = `${n} mes.`;
      sel.appendChild(opt);
    });
    sel.value = sec.bars;
    sel.onchange = () => { sections[i].bars = Number(sel.value); };
    row.append(info, sel);
    songEl.appendChild(row);
  });
}

document.getElementById('gen').addEventListener('click', generateSong);
generateSong();
