// Headless sim test for RIFTBOUND: CORE DEFENDER (node --test sim.mjs).
// Drives the pure simulation: wave 1 must clear, the shop must sell, a
// boss must be hurt by its own deflected shots, a collect wave must
// complete, and two runs with the same seed must produce the same score.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandom } from './game/src/random.js';
import { createWorld } from './game/src/world.js';
import { CENTER, STEP, WAVES } from './game/src/config.js';

function autoPlay(world, seconds) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    const s = world.state;
    if (s.phase !== 'play') break;
    let best = null;
    let bestD = Infinity;
    for (const e of s.enemies) {
      const d = Math.hypot(e.x - CENTER.x, e.y - CENTER.y);
      if (d < bestD) { bestD = d; best = e; }
    }
    for (const p of s.projectiles) {
      if (p.friendly) continue;
      const d = Math.hypot(p.x - CENTER.x, p.y - CENTER.y);
      if (d < bestD) { bestD = d; best = p; }
    }
    const aim = best ? Math.atan2(best.y - CENTER.y, best.x - CENTER.x) : -Math.PI / 2;
    let near = 0;
    for (const e of s.enemies) {
      if (Math.hypot(e.x - CENTER.x, e.y - CENTER.y) < 200) near += 1;
    }
    world.step(STEP, {
      mouseSeen: true,
      mouseX: CENTER.x + Math.cos(aim) * 200,
      mouseY: CENTER.y + Math.sin(aim) * 200,
      rotate: 0,
      boost: false,
      pulse: s.energy >= s.energyCap && near >= 2,
    });
  }
}

test('wave 1 clears and the plan screen opens', () => {
  const world = createWorld(createRandom(1));
  world.startCampaign();
  world.startWave();
  autoPlay(world, 120);
  assert.equal(world.state.phase, 'plan', `phase=${world.state.phase} wave=${world.state.wave} kills=${world.state.kills}`);
  assert.equal(world.state.wave, 2);
  assert.ok(world.state.score > 0);
});

test('plan screen sells SHIELD AMPLIFIER, then wave 2 starts', () => {
  const world = createWorld(createRandom(1));
  world.startCampaign();
  world.startWave();
  autoPlay(world, 120);
  assert.equal(world.state.phase, 'plan');
  assert.equal(world.state.milestone, 1);
  assert.equal(world.buyUpgrade(0), true);
  assert.equal(world.state.upgrades.shield, 1);
  assert.equal(world.state.milestone, 0);
  world.startWave();
  assert.equal(world.state.wave, 2);
  assert.equal(world.state.phase, 'play');
});

test('collect wave 2 completes on shards', () => {
  const world = createWorld(createRandom(1));
  world.startCampaign();
  world.startWave();
  autoPlay(world, 120);
  assert.equal(world.state.phase, 'plan');
  world.startWave();
  autoPlay(world, 150);
  assert.equal(world.state.phase, 'plan', `phase=${world.state.phase} shards=${world.state.shardsCollected}/${world.state.shardsTarget}`);
  assert.equal(world.state.wave, 3);
});

test('boss is hurt by its own deflected shot', () => {
  const world = createWorld(createRandom(3));
  world.startCampaign();
  world.state.wave = 5;
  world.startWave();
  world.step(STEP, { mouseSeen: false, rotate: 0, boost: false, pulse: false });
  const boss = world.state.boss;
  assert.ok(boss, 'boss should exist on wave 5');
  const hpBefore = boss.hp;
  world.state.projectiles.push({
    x: boss.x - 30, y: boss.y, vx: 420, vy: 0, friendly: true, r: 7,
  });
  world.step(STEP, { mouseSeen: false, rotate: 0, boost: false, pulse: false });
  assert.ok(boss.hp < hpBefore, `boss hp ${boss.hp} should be below ${hpBefore}`);
});

test('same seed, same score after 30 s', () => {
  const run = () => {
    const w = createWorld(createRandom(7));
    w.startCampaign();
    w.startWave();
    autoPlay(w, 30);
    return w.state.score;
  };
  assert.equal(run(), run());
});

test('campaign has 12 waves, 4+ goals, 3 bosses', () => {
  assert.equal(WAVES.length, 12);
  const goals = new Set(WAVES.map((w) => w.goal));
  assert.ok(goals.size >= 4, `goals: ${[...goals].join(',')}`);
  const bosses = WAVES.filter((w) => w.boss).map((w) => w.boss);
  assert.deepEqual(bosses, ['guardian', 'hunter', 'destroyer']);
});
