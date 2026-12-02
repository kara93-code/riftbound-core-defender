// Staged screenshots: each scene is built by driving the real world —
// same createWorld, same step, same render — then freezing it. No
// compositing, no borrowed pixels: the shot is the game itself.
import { CENTER, SHIELD_R, STEP } from './config.js';

/** Aim the shield at the nearest live threat, like a decent player would. */
function autopilotInput(world) {
  const s = world.state;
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
  return {
    mouseSeen: true,
    mouseX: CENTER.x + Math.cos(aim) * 200,
    mouseY: CENTER.y + Math.sin(aim) * 200,
    rotate: 0,
    boost: false,
    pulse: s.energy >= s.energyCap && near >= 2,
  };
}

function runFor(world, seconds, pulseOK) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i += 1) {
    if (world.state.phase !== 'play') break;
    const input = autopilotInput(world);
    if (pulseOK === false) input.pulse = false;
    world.step(STEP, input);
  }
}

export function stageShot(name, world) {
  const s = world.state;
  if (name === 'play') {
    // Wave 7 mid-fight: COLLECT 15 shards in VOID LATTICE, combo running.
    world.startCampaign();
    s.wave = 7;
    s.score = 3200;
    s.best = 4870;
    s.combo = 9;
    s.mult = 5;
    s.comboTimer = 2.5;
    s.perfects = 12;
    s.kills = 47;
    s.energy = 65;
    s.coreHp = 78;
    s.milestone = 3;
    s.upgrades.shield = 1;
    s.bestCombo = 11;
    s.highestWave = 7;
    world.startWave();
    runFor(world, 9, false);
    // Freeze a readable mid-fight: five foes inbound at fixed bearings,
    // one clean Perfect floater at the shield tip (no text pile-up).
    const extra = [
      ['crawler', -0.5, 240], ['dasher', 0.8, 210], ['splitter', 2.4, 260],
      ['bomber', -2.2, 200], ['phantom', 3.0, 230],
    ];
    for (const [kind, ang, r] of extra) {
      const def = { crawler: { hp: 1, speed: 40, radius: 14, score: 50, damage: 5 }, dasher: { hp: 1, speed: 90, radius: 12, score: 75, damage: 5 }, splitter: { hp: 2, speed: 55, radius: 16, score: 100, damage: 4 }, bomber: { hp: 2, speed: 55, radius: 15, score: 150, damage: 15 }, phantom: { hp: 3, speed: 70, radius: 13, score: 125, damage: 8 } }[kind];
      s.enemies.push({
        kind, x: CENTER.x + Math.cos(ang) * r, y: CENTER.y + Math.sin(ang) * r,
        hp: def.hp, maxHp: def.hp, speed: def.speed, radius: def.radius,
        score: def.score, damage: def.damage, target: 'core', stun: 0,
        tEnter: null, wobble: 0, fireTimer: 5, mini: false,
      });
    }
    s.floaters = [{
      x: CENTER.x + Math.cos(s.shieldAngle) * (SHIELD_R + 30),
      y: CENTER.y + Math.sin(s.shieldAngle) * (SHIELD_R + 30) - 24,
      text: 'PERFECT DEFLECT +150', color: '#5ee6ff', life: 1.2,
    }];
    return { best: s.best };
  }
  if (name === 'boss') {
    // Wave 10 boss fight: VOID HUNTER at 172/250 HP, pulse ready.
    world.startCampaign();
    s.wave = 10;
    s.score = 8150;
    s.best = 8150;
    s.combo = 14;
    s.mult = 8;
    s.comboTimer = 2.5;
    s.perfects = 23;
    s.kills = 96;
    s.energy = 100;
    s.coreHp = 64;
    s.milestone = 6;
    s.upgrades.shield = 2;
    s.upgrades.pulse = 1;
    s.bestCombo = 14;
    s.highestWave = 10;
    world.startWave();
    runFor(world, 8);
    if (s.boss) s.boss.hp = 172;
    s.floaters = s.boss ? [{
      x: CENTER.x + Math.cos(s.boss.angle) * s.boss.orbitR,
      y: CENTER.y + Math.sin(s.boss.angle) * s.boss.orbitR - 70,
      text: 'DEFLECTED SHOT — HIT +25', color: '#ffe66d', life: 1.2,
    }] : [];
    return { best: s.best };
  }
  if (name === 'end') {
    // Game over: final score, grade, and the numbered cause of death.
    world.startCampaign();
    s.wave = 7;
    s.score = 4870;
    s.best = 4870;
    s.kills = 63;
    s.perfects = 18;
    s.bestCombo = 11;
    s.highestWave = 7;
    s.coreHp = 0;
    s.credits = 0;
    s.deathCause = 'a BOMBER detonated 40px from the Core after 3 foes slipped past the shield.';
    s.deathFix = 'Prioritise it before it gets within 40px of the Core.';
    s.grade = 'B';
    s.phase = 'over';
    return { best: s.best };
  }
  // Default: title screen with records on the board.
  s.best = 4870;
  s.bestCombo = 11;
  s.highestWave = 7;
  s.killsByFoe = { crawler: 41, dasher: 22, splitter: 9, bomber: 6, phantom: 4 };
  s.breachedByFoe = { crawler: 3, dasher: 2, bomber: 1 };
  return { best: s.best };
}
