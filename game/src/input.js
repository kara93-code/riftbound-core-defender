// Input: keyboard + mouse, read once per frame. The mouse aims the shield
// directly; A/D (or arrow keys) rotate it as a full keyboard alternative.
// Edge-triggered actions (pulse, confirm, pause, bestiary, buy) are consumed
// by the caller through takeEdge, so one press never fires twice.

export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_PULSE = 'pulse';
export const ACTION_BESTIARY = 'bestiary';

export function createInput(canvas) {
  const keys = new Set();
  const edges = new Set();
  let mouseX = 640;
  let mouseY = 200;
  let mouseSeen = false;

  function keyName(e) {
    // BUGFIX R4 (3 Des 2026): e.key for named keys is capitalised by the
    // browser ('Enter', 'Escape', 'ArrowLeft', 'Shift') but every check below
    // compares lowercase ('enter', 'escape', 'arrowleft', 'shift') — so Enter
    // (start), Escape (pause), arrows (rotate) and Shift (boost) were all
    // dead in a real browser. Lowercase every key, not just single chars.
    const k = e.key.toLowerCase();
    return k === ' ' ? 'space' : k;
  }

  window.addEventListener('keydown', (e) => {
    const k = keyName(e);
    if (['space', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(k)) e.preventDefault();
    if (!keys.has(k)) {
      if (k === 'enter') edges.add(ACTION_CONFIRM);
      if (k === 'p' || k === 'escape') edges.add(ACTION_PAUSE);
      if (k === 'space') edges.add(ACTION_PULSE);
      if (k === 'b') edges.add(ACTION_BESTIARY);
      if (k === '1' || k === '2' || k === '3' || k === '4') edges.add(`buy${k}`);
    }
    keys.add(k);
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => keys.clear());
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - r.left) / r.width) * 1280;
    mouseY = ((e.clientY - r.top) / r.height) * 800;
    mouseSeen = true;
  });
  canvas.addEventListener('mousedown', () => edges.add(ACTION_CONFIRM));

  return {
    takeEdge(action) {
      if (edges.has(action)) { edges.delete(action); return true; }
      return false;
    },
    read() {
      const rotate = (keys.has('a') || keys.has('arrowleft') ? -1 : 0)
        + (keys.has('d') || keys.has('arrowright') ? 1 : 0);
      return {
        rotate,
        boost: keys.has('shift'),
        mouseSeen,
        mouseX,
        mouseY,
        pulse: this.takeEdge(ACTION_PULSE),
        confirm: this.takeEdge(ACTION_CONFIRM),
        pause: this.takeEdge(ACTION_PAUSE),
        bestiary: this.takeEdge(ACTION_BESTIARY),
        buy: [1, 2, 3, 4].find((n) => this.takeEdge(`buy${n}`)) ?? 0,
      };
    },
  };
}
