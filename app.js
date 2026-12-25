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

let taps = [];
const bpmEl = document.getElementById('bpm');
const songEl = document.getElementById('song');

document.getElementById('tap').addEventListener('pointerdown', () => {
  const now = performance.now();
  if (taps.length && now - taps[taps.length - 1] > 2000) taps = [];
  taps.push(now);
  if (taps.length > 6) taps.shift();
  if (taps.length > 1) {
    const avg = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
    const bpm = Math.min(220, Math.max(60, Math.round(60000 / avg)));
    bpmEl.textContent = `${bpm} BPM`;
  }
});

function generateSong() {
  songEl.innerHTML = '';
  STRUCTURE.forEach((sec) => {
    const row = document.createElement('div');
    row.className = 'sec';
    const info = document.createElement('span');
    info.textContent = `${sec.name} — ${sec.tracks.join(' + ')}`;
    const sel = document.createElement('select');
    BARS.forEach((n) => {
      const opt = document.createElement('option');
      opt.value = n;
      opt.textContent = `${n} mes.`;
      sel.appendChild(opt);
    });
    sel.value = BARS[Math.floor(Math.random() * BARS.length)];
    row.append(info, sel);
    songEl.appendChild(row);
  });
}

document.getElementById('gen').addEventListener('click', generateSong);
generateSong();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js');
