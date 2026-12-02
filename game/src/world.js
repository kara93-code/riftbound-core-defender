// World: the whole simulation, no DOM, no rendering. The browser loop and
// the headless sim drive the same createWorld/step, so a sim result is a
// real gameplay result. One fixed step (1/60 s) per call.
//
// The loop: foes spawn at the arena rim and crawl toward the Core (or a
// conduit). Anything crossing the shield ring inside the shield arc is
// deflected — damaged, knocked back, and it pays energy and score. A
// deflect within 15 degrees of the shield normal, under 0.15 s after the
// foe entered shield reach, is PERFECT. Bosses stay out at orbit and can
// only be hurt by their own deflected shots and by Pulse Blast.
import {
  ARENA_R, BOSSES, CENTER, COMBO, CORE_R, CREDITS, DEFLECT_SHOT_DAMAGE,
  ENERGY, FOES, MINI, PERFECT, PROJECTILE_DAMAGE, PULSE, SHIELD, SHIELD_R,
  STEP, UPGRADES, WAVES, WAVE_CLEAR_SCORE,
} from './config.js';

export const EVENT_HIT = 'hit';
export const EVENT_OVER = 'over';
export const EVENT_WAVE_CLEAR = 'wave-clear';
export const EVENT_VICTORY = 'victory';

function angleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function distTo(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1);
}

export function createWorld(random) {
  const state = {
    phase: 'title', // title | plan | play | paused | over | victory | bestiary
    prevPhase: 'title',
    time: 0,
    wave: 1,
    score: 0,
    best: 0,
    bestCombo: 0,
    highestWave: 0,
    combo: 0,
    comboTimer: 0,
    mult: 1,
    perfects: 0,
    deflects: 0,
    kills: 0,
    waveKills: 0,
    slips: 0,
    energy: 0,
    energyCap: ENERGY.cap,
    pulseCooldown: 0,
    coreHp: 100,
    coreMax: 100,
    credits: CREDITS,
    milestone: 0,
    upgrades: { shield: 0, capacitor: 0, pulse: 0, core: 0 },
    shieldAngle: -Math.PI / 2,
    boost: false,
    enemies: [],
    projectiles: [],
    shards: [],
    particles: [],
    floaters: [],
    boss: null,
    conduits: [],
    spawnQueue: [],
    spawnTimer: 0,
    spawnPause: 0,
    surviveTimer: 0,
    shardsCollected: 0,
    shardsTarget: 0,
    overcharge: 0,
    killsByFoe: {},
    breachedByFoe: {},
    lastHit: null,
    deathCause: '',
    deathFix: '',
    shake: 0,
    flash: 0,
    invuln: 0,
    grade: '',
    waveNote: '',
  };

  function waveDef() {
    return WAVES[state.wave - 1];
  }

  function shieldArc() {
    return SHIELD.arc + state.upgrades.shield * SHIELD.arcPerLevel + (state.boost ? SHIELD.boostArc : 0);
  }

  function pulseRadius() {
    return PULSE.radius + state.upgrades.pulse * PULSE.radiusPerLevel;
  }

  function addFloater(x, y, text, color) {
    state.floaters.push({ x, y, text, color: color || '#ffffff', life: 1.2 });
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < (n || 10); i += 1) {
      const a = random() * Math.PI * 2;
      const sp = 60 + random() * 180;
      state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.5 + random() * 0.4, color });
    }
  }

  function addScore(base, x, y, useMult) {
    // Kills pay the combo multiplier; deflects pay flat (+50 / +150) per the spec.
    const pts = useMult === false ? base : base * state.mult;
    state.score += pts;
    if (state.score > state.best) state.best = state.score;
    return pts;
  }

  function bumpCombo() {
    state.combo += 1;
    state.comboTimer = COMBO.window;
    if (state.combo > state.bestCombo) state.bestCombo = state.combo;
    state.mult = Math.min(COMBO.maxMult, 1 + Math.floor(state.combo / 2));
  }

  function resetCombo() {
    state.combo = 0;
    state.comboTimer = 0;
    state.mult = 1;
  }

  function gainEnergy(n) {
    state.energy = Math.min(state.energyCap, state.energy + n);
  }

  function spawnEnemy(kind, target) {
    const def = FOES[kind];
    const angle = random() * Math.PI * 2;
    const x = CENTER.x + Math.cos(angle) * (ARENA_R - 6);
    const y = CENTER.y + Math.sin(angle) * (ARENA_R - 6);
    state.enemies.push({
      kind, x, y, hp: def.hp, maxHp: def.hp, speed: def.speed,
      radius: def.radius, score: def.score, damage: def.damage,
      target: target || 'core', stun: 0, tEnter: null, wobble: random() * Math.PI * 2,
      fireTimer: 4 + random() * 2, mini: false,
    });
  }

  function spawnMini(x, y) {
    state.enemies.push({
      kind: 'mini', x, y, hp: MINI.hp, maxHp: MINI.hp, speed: MINI.speed,
      radius: MINI.radius, score: MINI.score, damage: MINI.damage,
      target: 'core', stun: 0, tEnter: null, wobble: random() * Math.PI * 2,
      fireTimer: 99, mini: true,
    });
  }

  function spawnBoss(kind) {
    const def = BOSSES[kind];
    state.boss = {
      kind, def, hp: def.hp, maxHp: def.hp,
      angle: -Math.PI / 2, orbitR: 235, radius: 34,
      fireTimer: 2.0, phase: 1, patternStep: 0,
    };
  }

  function buildWave() {
    const def = waveDef();
    // Overcharge is campaign progress: waves cleared / 12.
    state.overcharge = Math.round(((state.wave - 1) / 12) * 100);
    state.enemies = [];
    state.projectiles = [];
    state.shards = [];
    state.spawnQueue = [];
    Object.entries(def.comp || {}).forEach(([kind, count]) => {
      for (let i = 0; i < count; i += 1) state.spawnQueue.push(kind);
    });
    // Shuffle the queue with the seeded stream so the order is fixed per seed.
    for (let i = state.spawnQueue.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [state.spawnQueue[i], state.spawnQueue[j]] = [state.spawnQueue[j], state.spawnQueue[i]];
    }
    state.spawnTimer = 0.5;
    state.surviveTimer = def.survive || 0;
    state.shardsCollected = 0;
    state.shardsTarget = def.shards || 0;
    state.waveKills = 0;
    state.conduits = [];
    const nConduit = def.conduits || 0;
    for (let i = 0; i < nConduit; i += 1) {
      const a = -Math.PI / 2 + (i - (nConduit - 1) / 2) * 1.1;
      state.conduits.push({
        x: CENTER.x + Math.cos(a) * 215, y: CENTER.y + Math.sin(a) * 215,
        hp: 30, maxHp: 30, angle: a,
      });
    }
    if (def.boss) spawnBoss(def.boss);
  }

  function startWave() {
    buildWave();
    state.phase = 'play';
    state.waveNote = '';
    if (state.wave > state.highestWave) state.highestWave = state.wave;
  }

  function startCampaign() {
    Object.assign(state, {
      phase: 'plan', time: 0, wave: 1, score: 0, combo: 0, comboTimer: 0,
      mult: 1, perfects: 0, deflects: 0, kills: 0, waveKills: 0, slips: 0,
      energy: 0, energyCap: ENERGY.cap, pulseCooldown: 0, coreHp: 100, coreMax: 100,
      credits: CREDITS, milestone: 0, upgrades: { shield: 0, capacitor: 0, pulse: 0, core: 0 },
      shieldAngle: -Math.PI / 2, enemies: [], projectiles: [], shards: [],
      particles: [], floaters: [], boss: null, conduits: [], spawnQueue: [],
      overcharge: 0, killsByFoe: {}, breachedByFoe: {}, lastHit: null,
      deathCause: '', deathFix: '', shake: 0, flash: 0, invuln: 0, grade: '',
    });
  }

  function buyUpgrade(index) {
    const up = UPGRADES[index];
    if (!up) return false;
    const level = state.upgrades[up.id];
    if (level >= 3) return false;
    const cost = up.costs[level];
    if (state.milestone < cost) return false;
    state.milestone -= cost;
    state.upgrades[up.id] = level + 1;
    if (up.id === 'capacitor') state.energyCap = ENERGY.cap + state.upgrades.capacitor * ENERGY.capPerLevel;
    if (up.id === 'core') {
      state.coreMax = 100 + state.upgrades.core * 20;
      state.coreHp = Math.min(state.coreMax, state.coreHp + 20);
    }
    return true;
  }

  function killEnemy(e, awardScore) {
    e.dead = true;
    state.kills += 1;
    state.waveKills += 1;
    state.killsByFoe[e.kind] = (state.killsByFoe[e.kind] || 0) + 1;
    if (awardScore !== false) {
      const pts = addScore(e.score, e.x, e.y);
      addFloater(e.x, e.y - 14, `+${pts}`, '#ffe66d');
    }
    gainEnergy(ENERGY.kill);
    bumpCombo();
    burst(e.x, e.y, e.mini ? MINI.color : FOES[e.kind].color, 12);
    // Shards: a kill drops one (splitter drops two); minis drop none.
    const drops = e.kind === 'splitter' ? 2 : (e.mini ? 0 : 1);
    for (let i = 0; i < drops; i += 1) {
      state.shards.push({ x: e.x, y: e.y, vx: (random() - 0.5) * 40, vy: (random() - 0.5) * 40 });
    }
    if (e.kind === 'splitter') {
      for (let i = 0; i < 3; i += 1) {
        const a = random() * Math.PI * 2;
        spawnMini(e.x + Math.cos(a) * 18, e.y + Math.sin(a) * 18);
      }
    }
  }

  function damageCore(amount, source, dist) {
    if (state.invuln > 0) return;
    state.coreHp -= amount;
    state.flash = 1;
    state.shake = 10;
    state.breachedByFoe[source] = (state.breachedByFoe[source] || 0) + 1;
    state.lastHit = { source, dist: Math.round(dist), slips: state.slips };
    resetCombo();
    if (state.coreHp <= 0) {
      state.coreHp = 0;
      loseCredit();
    }
  }

  function loseCredit() {
    state.credits -= 1;
    if (state.credits > 0) {
      state.coreHp = Math.round(state.coreMax * 0.6);
      state.enemies = [];
      state.projectiles = [];
      state.invuln = 2.0;
      state.spawnPause = 1.5;
      addFloater(CENTER.x, CENTER.y - 90, 'CREDIT USED — CORE RESTORED 60%', '#ff6b6b');
      burst(CENTER.x, CENTER.y, '#ff6b6b', 24);
    } else {
      gameOver();
    }
  }

  function gradeFor(score) {
    if (score >= 15000) return 'S';
    if (score >= 9000) return 'A';
    if (score >= 5000) return 'B';
    return 'C';
  }

  function gameOver() {
    state.phase = 'over';
    state.grade = gradeFor(state.score);
    const hit = state.lastHit;
    if (hit && FOES[hit.source]) {
      const foe = FOES[hit.source];
      state.deathCause = `a ${foe.name} ${hit.source === 'bomber' ? 'detonated' : 'broke through'} ${hit.dist}px from the Core after ${hit.slips} foe${hit.slips === 1 ? '' : 's'} slipped past the shield.`;
      state.deathFix = foe.weakness;
    } else if (hit && hit.source === 'conduit') {
      state.deathCause = 'the last conduit fell — the rift poured straight into the Core.';
      state.deathFix = 'Guard conduits first: aim the shield at the conduit lane, not the Core.';
    } else {
      state.deathCause = 'the Core took hit after hit while the shield was elsewhere.';
      state.deathFix = 'Keep the shield on the nearest foe — the closest threat is always the next hit.';
    }
  }

  function waveClear() {
    const bonus = WAVE_CLEAR_SCORE + state.coreHp * 2;
    state.score += bonus;
    if (state.score > state.best) state.best = state.score;
    state.milestone += waveDef().boss ? 2 : 1;
    const cleared = state.wave;
    if (cleared >= 12) {
      state.overcharge = 100;
      state.phase = 'victory';
      state.grade = gradeFor(state.score);
      return EVENT_VICTORY;
    }
    state.wave = cleared + 1;
    state.overcharge = Math.round((cleared / 12) * 100);
    state.phase = 'plan';
    return EVENT_WAVE_CLEAR;
  }

  function waveFailedConduit() {
    state.credits -= 1;
    if (state.credits > 0) {
      state.waveNote = 'CONDUIT LOST — 1 credit spent, wave restarts';
      state.phase = 'plan';
      state.enemies = [];
      state.projectiles = [];
    } else {
      state.lastHit = { source: 'conduit', dist: 0, slips: state.slips };
      gameOver();
    }
  }

  function usePulse() {
    if (state.energy < state.energyCap || state.pulseCooldown > 0) return false;
    state.energy = 0;
    state.pulseCooldown = PULSE.cooldown;
    const r = pulseRadius();
    burst(CENTER.x, CENTER.y, '#5ee6ff', 30);
    state.shake = 6;
    for (const e of [...state.enemies]) {
      if (distTo(e.x, e.y, CENTER.x, CENTER.y) > r) continue;
      if (e.hp <= 2) killEnemy(e);
      else { e.hp -= 1; e.stun = PULSE.stunSeconds; }
    }
    for (const p of [...state.projectiles]) {
      if (!p.friendly && distTo(p.x, p.y, CENTER.x, CENTER.y) <= r) {
        p.dead = true;
        state.score += 5;
      }
    }
    if (state.boss && distTo(state.boss.x ?? CENTER.x, state.boss.y ?? CENTER.y, CENTER.x, CENTER.y) <= r) {
      state.boss.hp -= PULSE.bossDamage;
    }
    return true;
  }

  function fireBossShot(angle, speed) {
    const b = state.boss;
    const bx = CENTER.x + Math.cos(b.angle) * b.orbitR;
    const by = CENTER.y + Math.sin(b.angle) * b.orbitR;
    state.projectiles.push({
      x: bx, y: by,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      friendly: false, r: 7,
    });
  }

  function fireBoss() {
    const b = state.boss;
    if (!b) return;
    const toCore = Math.atan2(CENTER.y - (CENTER.y + Math.sin(b.angle) * b.orbitR), CENTER.x - (CENTER.x + Math.cos(b.angle) * b.orbitR));
    const speed = 170;
    if (b.def.pattern === 'spread3') {
      [-0.18, 0, 0.18].forEach((off) => fireBossShot(toCore + off, speed));
    } else if (b.def.pattern === 'radial8') {
      for (let i = 0; i < 8; i += 1) fireBossShot((i / 8) * Math.PI * 2 + b.patternStep, speed);
      b.patternStep += 0.35;
    } else {
      for (let i = 0; i < 3; i += 1) fireBossShot(b.patternStep + (i / 3) * Math.PI * 2, speed);
      b.patternStep += 0.7;
    }
    const frac = b.hp / b.maxHp;
    const base = b.def.fireInterval * (b.phase === 3 ? 0.6 : b.phase === 2 ? 0.75 : 1);
    b.fireTimer = base * (0.9 + random() * 0.2);
    void frac;
  }

  function stepBoss(dt) {
    const b = state.boss;
    if (!b) return;
    b.angle += dt * (b.phase === 3 ? 0.5 : 0.32);
    b.x = CENTER.x + Math.cos(b.angle) * b.orbitR;
    b.y = CENTER.y + Math.sin(b.angle) * b.orbitR;
    const frac = b.hp / b.maxHp;
    const phase = frac <= 0.33 ? 3 : frac <= 0.66 ? 2 : 1;
    if (phase !== b.phase) {
      b.phase = phase;
      addFloater(b.x, b.y - 48, `PHASE ${phase} — FASTER`, '#ff6b6b');
    }
    b.fireTimer -= dt;
    if (b.fireTimer <= 0) fireBoss();
    if (b.hp <= 0) {
      const pts = addScore(b.def.score, b.x, b.y);
      addFloater(b.x, b.y - 50, `${b.def.name} DOWN +${pts}`, '#ffe66d');
      burst(b.x, b.y, b.def.color, 40);
      state.boss = null;
    }
  }

  function stepEnemy(e, dt) {
    if (e.stun > 0) { e.stun -= dt; return; }
    const target = e.target === 'core' ? CENTER : state.conduits[e.target] || CENTER;
    let dx = target.x - e.x;
    let dy = target.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    dx /= d; dy /= d;
    if (e.kind === 'phantom') {
      const w = Math.sin(state.time * 3 + e.wobble) * 0.7;
      const px = -dy * w;
      const py = dx * w;
      dx += px; dy += py;
      const nd = Math.hypot(dx, dy) || 1;
      dx /= nd; dy /= nd;
      e.fireTimer -= dt;
      if (e.fireTimer <= 0 && d < 320) {
        e.fireTimer = 5;
        state.projectiles.push({
          x: e.x, y: e.y, vx: dx * 170, vy: dy * 170, friendly: false, r: 6,
        });
      }
    }
    const speed = e.speed * (state.wave >= 9 ? 1.15 : 1);
    e.x += dx * speed * dt;
    e.y += dy * speed * dt;

    const dc = distTo(e.x, e.y, CENTER.x, CENTER.y);
    // Shield reach: the foe enters the deflect zone at the shield ring.
    // tEnter marks that moment; a deflect within 0.15 s of it (shield
    // already in place) with the approach inside 15 degrees is PERFECT.
    const inZone = dc <= SHIELD_R + e.radius;
    if (inZone && e.tEnter === null) e.tEnter = state.time;
    if (inZone) {
      const ang = Math.atan2(e.y - CENTER.y, e.x - CENTER.x);
      if (Math.abs(angleDiff(ang, state.shieldAngle)) <= shieldArc() / 2) {
        const contact = e.tEnter === null ? 0 : state.time - e.tEnter;
        const perfect = Math.abs(angleDiff(ang, state.shieldAngle)) <= (PERFECT.angleDeg * Math.PI) / 180
          && contact < PERFECT.contactSeconds;
        e.hp -= 1;
        state.deflects += 1;
        if (perfect) {
          state.perfects += 1;
          gainEnergy(ENERGY.perfect);
          addScore(150, e.x, e.y, false);
          addFloater(e.x, e.y - 20, 'PERFECT DEFLECT +150', '#5ee6ff');
        } else {
          gainEnergy(ENERGY.deflect);
          addScore(50, e.x, e.y, false);
          addFloater(e.x, e.y - 20, 'DEFLECT +50', '#9be8ff');
        }
        bumpCombo();
        burst(e.x, e.y, '#5ee6ff', 8);
        // Knock back out past the shield ring.
        e.x = CENTER.x + Math.cos(ang) * (SHIELD_R + 42);
        e.y = CENTER.y + Math.sin(ang) * (SHIELD_R + 42);
        e.tEnter = null;
        if (e.hp <= 0) killEnemy(e);
        return;
      }
    }
    // Slipped past the shield ring without being deflected.
    if (e.tEnter !== null && dc <= SHIELD_R - e.radius - 6) {
      state.slips += 1;
      e.tEnter = null;
    }
    // Bomber detonates 40px from the reactor edge.
    if (e.kind === 'bomber' && dc <= CORE_R + 40) {
      burst(e.x, e.y, '#ff4d6d', 18);
      damageCore(15, 'bomber', dc - CORE_R);
      e.dead = true;
      return;
    }
    // Reached the Core.
    if (dc <= CORE_R + e.radius) {
      damageCore(e.damage, e.kind, dc);
      e.dead = true;
      return;
    }
    // Reached a conduit.
    if (typeof e.target === 'number') {
      const c = state.conduits[e.target];
      if (c && distTo(e.x, e.y, c.x, c.y) <= 22) {
        c.hp -= e.damage;
        burst(c.x, c.y, '#ff9a3c', 10);
        e.dead = true;
        if (c.hp <= 0) {
          state.conduits.splice(e.target, 1);
          state.enemies.forEach((o) => { if (o.target === e.target) o.target = 'core'; });
          if (state.conduits.length === 0 && waveDef().goal === 'PROTECT') waveFailedConduit();
        }
      }
    }
  }

  function stepProjectile(p, dt) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    const dc = distTo(p.x, p.y, CENTER.x, CENTER.y);
    if (!p.friendly) {
      if (dc <= SHIELD_R + p.r) {
        const ang = Math.atan2(p.y - CENTER.y, p.x - CENTER.x);
        if (Math.abs(angleDiff(ang, state.shieldAngle)) <= shieldArc() / 2) {
          const perfect = Math.abs(angleDiff(ang, state.shieldAngle)) <= (PERFECT.angleDeg * Math.PI) / 180;
          state.deflects += 1;
          if (perfect) {
            state.perfects += 1;
            gainEnergy(ENERGY.perfect);
            addScore(150, p.x, p.y, false);
            addFloater(p.x, p.y - 16, 'PERFECT DEFLECT +150', '#5ee6ff');
          } else {
            gainEnergy(ENERGY.deflect);
            addScore(50, p.x, p.y, false);
            addFloater(p.x, p.y - 16, 'DEFLECT +50', '#9be8ff');
          }
          bumpCombo();
          burst(p.x, p.y, '#5ee6ff', 6);
          p.friendly = true;
          const back = Math.atan2(p.y - CENTER.y, p.x - CENTER.x);
          p.vx = Math.cos(back) * 420;
          p.vy = Math.sin(back) * 420;
          return;
        }
      }
      if (dc <= CORE_R + p.r) {
        damageCore(PROJECTILE_DAMAGE, 'phantom', dc);
        p.dead = true;
        return;
      }
    } else if (state.boss && distTo(p.x, p.y, state.boss.x, state.boss.y) <= state.boss.radius + p.r) {
      state.boss.hp -= DEFLECT_SHOT_DAMAGE;
      addFloater(p.x, p.y - 14, `HIT +${DEFLECT_SHOT_DAMAGE}`, '#ffe66d');
      burst(p.x, p.y, '#ffe66d', 8);
      p.dead = true;
      return;
    }
    if (dc > ARENA_R + 60) p.dead = true;
  }

  function stepShards(dt) {
    const sx = CENTER.x + Math.cos(state.shieldAngle) * SHIELD_R;
    const sy = CENTER.y + Math.sin(state.shieldAngle) * SHIELD_R;
    for (const s of state.shards) {
      const dx = sx - s.x;
      const dy = sy - s.y;
      const d = Math.hypot(dx, dy) || 1;
      s.x += (dx / d) * 260 * dt + s.vx * dt;
      s.y += (dy / d) * 260 * dt + s.vy * dt;
      s.vx *= 0.9; s.vy *= 0.9;
      if (d < 26) {
        s.dead = true;
        state.shardsCollected += 1;
        state.score += 10;
        addFloater(s.x, s.y - 10, 'SHARD +10', '#7dff6a');
      } else if (distTo(s.x, s.y, CENTER.x, CENTER.y) <= CORE_R + 8) {
        s.dead = true;
        state.shardsCollected += 1;
      }
    }
    state.shards = state.shards.filter((s) => !s.dead);
  }

  function checkWaveEnd() {
    const def = waveDef();
    if (state.phase !== 'play') return null;
    if (def.goal === 'SURVIVE') {
      if (state.surviveTimer <= 0) {
        state.enemies = [];
        return waveClear();
      }
      return null;
    }
    if (def.goal === 'COLLECT') {
      if (state.shardsCollected >= state.shardsTarget) {
        state.enemies = [];
        return waveClear();
      }
      return null;
    }
    if (def.goal === 'BOSS') {
      if (!state.boss && state.spawnQueue.length === 0 && state.enemies.length === 0) return waveClear();
      return null;
    }
    if (state.spawnQueue.length === 0 && state.enemies.length === 0) return waveClear();
    return null;
  }

  function step(dt, input) {
    state.time += dt;
    // Particles and floaters decay in every phase so menus stay alive.
    for (const p of state.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floaters) { f.y -= 34 * dt; f.life -= dt; }
    state.floaters = state.floaters.filter((f) => f.life > 0);
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 30);
    if (state.flash > 0) state.flash = Math.max(0, state.flash - dt * 2.2);
    if (state.invuln > 0) state.invuln -= dt;
    if (state.pulseCooldown > 0) state.pulseCooldown -= dt;
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) resetCombo();
    }
    if (state.phase !== 'play') return null;

    // Shield steering: mouse aims, A/D rotates, Shift boosts.
    state.boost = !!input.boost;
    if (input.mouseSeen) {
      state.shieldAngle = Math.atan2(input.mouseY - CENTER.y, input.mouseX - CENTER.x);
    } else if (input.rotate) {
      state.shieldAngle += input.rotate * SHIELD.rotateSpeed * (state.boost ? SHIELD.boostRotate : 1) * dt;
    }
    if (input.pulse) usePulse();

    // Spawning.
    const def = waveDef();
    if (state.spawnPause > 0) state.spawnPause -= dt;
    else {
      state.spawnTimer -= dt;
      if (def.goal === 'SURVIVE') {
        state.surviveTimer -= dt;
        if (state.surviveTimer > 0 && state.spawnTimer <= 0) {
          state.spawnTimer = def.interval;
          const kinds = Object.keys(def.comp);
          spawnEnemy(kinds[Math.floor(random() * kinds.length)]);
        }
      } else if (state.spawnQueue.length > 0 && state.spawnTimer <= 0) {
        state.spawnTimer = def.interval;
        const kind = state.spawnQueue.shift();
        let target = 'core';
        if (state.conduits.length > 0 && random() < 0.4) {
          target = Math.floor(random() * state.conduits.length);
        }
        spawnEnemy(kind, target);
      }
    }

    for (const e of state.enemies) stepEnemy(e, dt);
    state.enemies = state.enemies.filter((e) => !e.dead);
    for (const p of state.projectiles) stepProjectile(p, dt);
    state.projectiles = state.projectiles.filter((p) => !p.dead);
    stepShards(dt);
    stepBoss(dt);
    if (state.phase !== 'play') return null;
    return checkWaveEnd();
  }

  return {
    state,
    step,
    startCampaign,
    startWave,
    buyUpgrade,
    waveDef,
    shieldArc,
    pulseRadius,
    STEP,
  };
}
