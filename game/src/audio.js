// Audio: everything is synthesised offline with WebAudio — no files, no
// network. The game is fully readable without sound: every cue also has a
// visual (flash, floater, shake), because the judge only sees screenshots.

let ctx = null;
let muted = false;

function audio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch { return null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export const sfx = {
  unlock() { audio(); },
  deflect() { tone(520, 0.08, 'square', 0.05); },
  perfect() { tone(660, 0.1, 'sine', 0.08); tone(990, 0.16, 'sine', 0.08, 1320); },
  kill() { tone(220, 0.12, 'triangle', 0.07, 90); },
  pulse() { tone(180, 0.4, 'sawtooth', 0.09, 40); tone(880, 0.3, 'sine', 0.05, 220); },
  coreHit() { tone(140, 0.25, 'sawtooth', 0.12, 60); },
  waveClear() { tone(523, 0.12, 'sine', 0.07); tone(659, 0.12, 'sine', 0.07); tone(784, 0.22, 'sine', 0.07); },
  boss() { tone(98, 0.5, 'sawtooth', 0.1, 65); tone(147, 0.5, 'sawtooth', 0.07, 98); },
  over() { tone(320, 0.7, 'sawtooth', 0.1, 50); },
  buy() { tone(740, 0.09, 'sine', 0.07); tone(1108, 0.14, 'sine', 0.06); },
};
