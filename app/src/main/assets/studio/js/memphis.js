(function () {
  if (typeof STYLES !== 'undefined' && !STYLES.some((s) => s.id === 'memphis')) {
    STYLES.unshift({
      id: 'memphis',
      name: 'Dark Memphis',
      bpm: '130',
      R: {
        kk: Array.of(2, 3),
        ks: Array.of(3, 6, 7, 10, 11, 13),
        sn: Array.of(8),
        cl: 1,
        hg: 2,
        hd: 0.12,
        rl: 2,
        rm: 3,
        op: Array.of(6, 14),
        pc: 0.15,
        d8: 0.4,
        lg: 0.75,
        sl: 0.45,
        sy: 0.75
      },
      pg: Array.of(0, 2, 3, 11),
      ry: Array.of(0, 1, 2),
      in: Array.of('Bell', 'Strings'),
      pf: 'Dirty',
      st: 0.65,
      gl: 0.25
    });
  }

  function mountBar() {
    if (document.getElementById('memphis-bar')) return;
    let taps = Array.of();
    const bar = document.createElement('div');
    bar.id = 'memphis-bar';
    bar.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:99999;display:flex;gap:6px';

    const tapBtn = document.createElement('button');
    tapBtn.textContent = 'TAP 130';
    tapBtn.style.cssText = 'background:#000;color:#fff;border:1px solid #fff;padding:10px 14px;font:14px system-ui';
    tapBtn.addEventListener('pointerdown', () => {
      const now = performance.now();
      if (taps.length && now - taps.at(-1) > 2000) taps = Array.of();
      taps.push(now);
      if (taps.length > 6) taps.shift();
      if (taps.length > 1) {
        const avg = (taps.at(-1) - taps.at(0)) / (taps.length - 1);
        const bpm = Math.min(220, Math.max(60, Math.round(60000 / avg)));
        if (typeof S !== 'undefined') S.bpm = bpm;
        const bpmInput = document.getElementById('bpm');
        if (bpmInput) bpmInput.value = bpm;
        tapBtn.textContent = 'TAP ' + bpm;
        if (typeof save === 'function') save();
        if (typeof renderSong === 'function') renderSong();
      }
    });
    bar.appendChild(tapBtn);

    Array.of(2, 4, 8).forEach((n) => {
      const b = document.createElement('button');
      b.textContent = n + 'm';
      b.style.cssText = 'background:#000;color:#fff;border:1px solid #666;padding:10px 12px;font:14px system-ui';
      b.onclick = () => {
        if (typeof S !== 'undefined' && S.song && S.song.at(sb)) {
          S.song.at(sb).bars = n;
          if (typeof save === 'function') save();
          if (typeof renderSong === 'function') renderSong();
        }
      };
      bar.appendChild(b);
    });

    document.body.appendChild(bar);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBar);
  else mountBar();
})();
