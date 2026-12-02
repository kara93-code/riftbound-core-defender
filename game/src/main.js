// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps (several in a slow frame, none in a fast one), and the
// renderer paints what is there. The game moves between six screens:
// title, plan, play, bestiary, paused, game over / victory.
//
// ?seed=N fixes the spawn pattern. ?shot=start|play|boss|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_COMBO_KEY, BEST_KEY, BEST_WAVE_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function readBest(key) {
  try {
    return Number.parseInt(window.localStorage.getItem(key) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Storage can be off (private windows): records then last this visit only.
  }
}

world.state.best = readBest(BEST_KEY);
world.state.bestCombo = readBest(BEST_COMBO_KEY);
world.state.highestWave = readBest(BEST_WAVE_KEY);

function persistRecords() {
  saveBest(BEST_KEY, world.state.best);
  saveBest(BEST_COMBO_KEY, world.state.bestCombo);
  saveBest(BEST_WAVE_KEY, world.state.highestWave);
}

function runShot(name) {
  const scene = stageShot(name, world);
  world.state.best = Math.max(world.state.best, scene.best);
  let painted = 0;
  function paint() {
    renderer.render(world, world.shieldArc());
    painted += 1;
    if (painted >= 2) window.__shotReady = true;
    else requestAnimationFrame(paint);
  }
  requestAnimationFrame(paint);
}

if (shot) {
  runShot(shot);
} else {
  const input = createInput(canvas);
  let last = performance.now();
  let acc = 0;
  let statusTimer = 0;

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    acc += elapsed;
    const read = input.read();
    const s = world.state;
    sfx.unlock();

    if (read.pause && (s.phase === 'play' || s.phase === 'paused')) {
      s.phase = s.phase === 'play' ? 'paused' : 'play';
    }
    if (read.bestiary && (s.phase === 'title' || s.phase === 'plan' || s.phase === 'bestiary')) {
      if (s.phase === 'bestiary') s.phase = s.prevPhase;
      else { s.prevPhase = s.phase; s.phase = 'bestiary'; }
    }
    if (read.confirm) {
      if (s.phase === 'title') world.startCampaign();
      else if (s.phase === 'plan') world.startWave();
      else if (s.phase === 'bestiary') s.phase = s.prevPhase;
      else if (s.phase === 'over' || s.phase === 'victory') { persistRecords(); world.startCampaign(); }
    }
    if (s.phase === 'plan' && read.buy > 0) {
      if (world.buyUpgrade(read.buy - 1)) sfx.buy();
    }
    if (s.phase === 'play') {
      while (acc >= STEP) {
        world.step(STEP, read);
        acc -= STEP;
        if (world.state.phase !== 'play') break;
      }
      if (world.state.phase === 'over' || world.state.phase === 'victory') {
        persistRecords();
        if (world.state.phase === 'over') sfx.over();
        else sfx.waveClear();
      }
    } else {
      acc = 0;
    }

    statusTimer += elapsed;
    if (statusTimer > 0.5) {
      statusTimer = 0;
      status.textContent = `RIFTBOUND — wave ${s.wave} of 12, score ${s.score}, core ${s.coreHp} of ${s.coreMax}, credits ${s.credits}`;
    }
    renderer.render(world, world.shieldArc());
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
