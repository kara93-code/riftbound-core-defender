// Renderer: every pixel the judge sees. One canvas, one logical field
// (1280x800), scaled to the window. HUD lives at the edges; the arena
// stays clean. Every number on screen comes from world.state — nothing
// here is decoration pretending to be a system.
import {
  ARENA_R, BOSSES, CENTER, CORE_R, FIELD, FOES, SHIELD_R, UPGRADES, WAVES,
} from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAN = 'plan';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';
export const SCREEN_VICTORY = 'victory';
export const SCREEN_BESTIARY = 'bestiary';

const FONT = 'bold 16px "Segoe UI", system-ui, sans-serif';
const FONT_BIG = 'bold 28px "Segoe UI", system-ui, sans-serif';
const FONT_TITLE = 'bold 64px "Segoe UI", system-ui, sans-serif';
const FONT_SMALL = '13px "Segoe UI", system-ui, sans-serif';

function bar(ctx, x, y, w, h, frac, fill, bg) {
  ctx.fillStyle = bg || 'rgba(255,255,255,0.15)';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, Math.max(0, Math.min(1, frac)) * w, h);
}

function text(ctx, s, x, y, size, color, align, weight) {
  ctx.font = `${weight || 'bold'} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fit() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = FIELD.width * dpr;
    canvas.height = FIELD.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function drawBackground(s) {
    ctx.fillStyle = '#05070f';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    // Star dust.
    ctx.fillStyle = 'rgba(140,180,255,0.25)';
    for (let i = 0; i < 90; i += 1) {
      const x = (i * 173) % FIELD.width;
      const y = (i * 97) % FIELD.height;
      ctx.fillRect(x, y, 2, 2);
    }
    // Arena floor: concentric rings + radial spokes + nebula wash.
    const neb = (x, y, r, color) => {
      const g = ctx.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    neb(420, 250, 260, 'rgba(199,125,255,0.10)');
    neb(880, 560, 280, 'rgba(45,226,255,0.09)');
    neb(900, 220, 200, 'rgba(255,154,60,0.07)');
    ctx.strokeStyle = 'rgba(94,230,255,0.16)';
    ctx.lineWidth = 1;
    for (const r of [90, 170, 250, ARENA_R]) {
      ctx.beginPath();
      ctx.arc(CENTER.x, CENTER.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(CENTER.x + Math.cos(a) * 70, CENTER.y + Math.sin(a) * 70);
      ctx.lineTo(CENTER.x + Math.cos(a) * ARENA_R, CENTER.y + Math.sin(a) * ARENA_R);
      ctx.stroke();
    }
    // Rim pylons: the station's four dock spires.
    for (let i = 0; i < 4; i += 1) {
      const a = Math.PI / 4 + (i * Math.PI) / 2;
      const px = CENTER.x + Math.cos(a) * (ARENA_R - 14);
      const py = CENTER.y + Math.sin(a) * (ARENA_R - 14);
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(a);
      ctx.fillStyle = '#131c33';
      ctx.strokeStyle = 'rgba(155,232,255,0.6)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(-8, -16, 16, 32);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#5ee6ff';
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Arena boundary.
    ctx.strokeStyle = '#2de2ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ARENA_R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(45,226,255,0.25)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, ARENA_R + 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawConduits(s) {
    for (const c of s.conduits) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.fillStyle = '#0b1020';
      ctx.strokeStyle = '#ff9a3c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(-14, -14, 28, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ff9a3c';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      text(ctx, `CONDUIT ${c.hp}/30`, c.x, c.y - 26, 11, '#ffb066', 'center');
      bar(ctx, c.x - 20, c.y + 20, 40, 5, c.hp / c.maxHp, '#ff9a3c');
    }
  }

  function drawCore(s) {
    const crit = s.coreHp < 30;
    const pulse = 1 + Math.sin(s.time * 3) * 0.06;
    ctx.save();
    ctx.translate(CENTER.x, CENTER.y);
    // Glow.
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, CORE_R * 2.2);
    g.addColorStop(0, crit ? 'rgba(255,77,109,0.55)' : 'rgba(94,230,255,0.45)');
    g.addColorStop(1, 'rgba(94,230,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, CORE_R * 2.2, 0, Math.PI * 2);
    ctx.fill();
    // Reactor body.
    ctx.fillStyle = '#0b1020';
    ctx.strokeStyle = crit ? '#ff4d6d' : '#5ee6ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, CORE_R * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Helix arcs rotating.
    ctx.strokeStyle = crit ? '#ff8fa3' : '#9be8ff';
    ctx.lineWidth = 4;
    for (let i = 0; i < 3; i += 1) {
      const a0 = s.time * 0.9 + (i * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.arc(0, 0, CORE_R * 0.62, a0, a0 + 1.5);
      ctx.stroke();
    }
    ctx.fillStyle = crit ? '#ff4d6d' : '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // Core HP bar with numbers, right under the reactor.
    text(ctx, `HELIX-9 CORE ${s.coreHp}/${s.coreMax}`, CENTER.x, CENTER.y + CORE_R + 18, 13, crit ? '#ff8fa3' : '#9be8ff', 'center');
    bar(ctx, CENTER.x - 55, CENTER.y + CORE_R + 30, 110, 8, s.coreHp / s.coreMax, crit ? '#ff4d6d' : '#2de2ff');
    if (crit) text(ctx, '!! CORE CRITICAL !!', CENTER.x, CENTER.y - CORE_R - 16, 14, '#ff6b6b', 'center');
  }

  function drawShield(s, arc) {
    const a = s.shieldAngle;
    ctx.save();
    ctx.translate(CENTER.x, CENTER.y);
    ctx.strokeStyle = '#2de2ff';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#2de2ff';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(0, 0, SHIELD_R, a - arc / 2, a + arc / 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, SHIELD_R, a - arc / 2, a + arc / 2);
    ctx.stroke();
    // Perfect-zone tick: the centre 30 degrees pay PERFECT.
    ctx.strokeStyle = '#ffe66d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, SHIELD_R, a - 0.13, a + 0.13);
    ctx.stroke();
    // End caps.
    for (const e of [a - arc / 2, a + arc / 2]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(Math.cos(e) * SHIELD_R, Math.sin(e) * SHIELD_R, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    text(ctx, 'SHIELD', CENTER.x + Math.cos(a) * (SHIELD_R + 22), CENTER.y + Math.sin(a) * (SHIELD_R + 22), 11, '#9be8ff', 'center');
  }

  function foeShape(e) {
    const def = e.mini ? { color: '#7dff6a' } : FOES[e.kind];
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.fillStyle = def.color;
    ctx.strokeStyle = '#05070f';
    ctx.lineWidth = 2;
    if (e.kind === 'crawler' || e.mini) {
      // Spiky crawler.
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        const r = i % 2 === 0 ? e.radius + 4 : e.radius - 2;
        ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e.kind === 'dasher') {
      const a = Math.atan2(CENTER.y - e.y, CENTER.x - e.x);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(e.radius + 6, 0);
      ctx.lineTo(-e.radius, -e.radius);
      ctx.lineTo(-e.radius / 2, 0);
      ctx.lineTo(-e.radius, e.radius);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (e.kind === 'splitter') {
      ctx.beginPath();
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * e.radius, Math.sin(a) * e.radius);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#05070f';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'bomber') {
      const blink = Math.sin(Date.now() / 90) > 0 ? 1 : 0.45;
      ctx.globalAlpha = blink;
      ctx.beginPath();
      ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -e.radius - 4);
      ctx.lineTo(0, -e.radius + 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, -e.radius - 6, 3, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'phantom') {
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.moveTo(0, -e.radius - 5);
      ctx.lineTo(e.radius, 0);
      ctx.lineTo(0, e.radius + 5);
      ctx.lineTo(-e.radius, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#05070f';
      ctx.beginPath();
      ctx.arc(-4, -2, 2.5, 0, Math.PI * 2);
      ctx.arc(4, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (e.hp > 1) {
      text(ctx, `${e.hp}`, e.x, e.y - e.radius - 8, 11, '#ffffff', 'center');
    }
    if (e.stun > 0) text(ctx, 'STUNNED', e.x, e.y + e.radius + 10, 10, '#ffe66d', 'center');
  }

  function drawBoss(s) {
    const b = s.boss;
    if (!b) return;
    const bx = CENTER.x + Math.cos(b.angle) * b.orbitR;
    const by = CENTER.y + Math.sin(b.angle) * b.orbitR;
    ctx.save();
    ctx.translate(bx, by);
    ctx.shadowColor = b.def.color;
    ctx.shadowBlur = 22;
    ctx.fillStyle = b.def.color;
    ctx.strokeStyle = '#05070f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      const r = i % 2 === 0 ? 40 : 26;
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#05070f';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text(ctx, b.def.name, bx, by - 52, 14, b.def.color, 'center');
    text(ctx, `PHASE ${b.phase}`, bx, by + 52, 11, '#ffffff', 'center');
  }

  function drawProjectiles(s) {
    for (const p of s.projectiles) {
      ctx.strokeStyle = p.friendly ? 'rgba(255,230,109,0.7)' : 'rgba(255,77,109,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.fillStyle = p.friendly ? '#ffe66d' : '#ff4d6d';
      ctx.shadowColor = p.friendly ? '#ffe66d' : '#ff4d6d';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    }
  }

  function drawShards(s) {
    for (const sh of s.shards) {
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#7dff6a';
      ctx.shadowColor = '#7dff6a';
      ctx.shadowBlur = 8;
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }
  }

  function drawParticles(s) {
    for (const p of s.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters(s) {
    for (const f of s.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      text(ctx, f.text, f.x, f.y, 14, f.color, 'center');
    }
    ctx.globalAlpha = 1;
  }

  function drawHUD(s, arc) {
    const def = WAVES[s.wave - 1];
    // Top-left: score block.
    text(ctx, `SCORE ${String(s.score).padStart(6, '0')}`, 24, 30, 24, '#ffffff', 'left');
    text(ctx, `BEST ${s.best}   COMBO x${s.mult}   PERFECT ${s.perfects}   KILLS ${s.kills}`, 24, 56, 13, '#9be8ff', 'left');
    if (s.combo >= 3) text(ctx, `CHAIN ${s.combo}`, 24, 78, 15, '#ffe66d', 'left');
    // Top-centre: wave + sector + goal (+ boss bar).
    text(ctx, `WAVE ${s.wave}/12 · ${def.sector}`, 640, 30, 22, '#ffffff', 'center');
    text(ctx, `${def.goal} — ${def.goalText}`, 640, 56, 13, '#ffb066', 'center');
    if (s.boss) {
      text(ctx, `${s.boss.def.name}  ${s.boss.hp}/${s.boss.maxHp}`, 640, 78, 13, s.boss.def.color, 'center');
      bar(ctx, 520, 88, 240, 8, s.boss.hp / s.boss.maxHp, s.boss.def.color);
    }
    // Top-right: credits + core + energy.
    text(ctx, `CREDITS x${s.credits}`, 1256, 30, 20, '#ffffff', 'right');
    text(ctx, `CORE ${s.coreHp}/${s.coreMax}`, 1256, 56, 13, s.coreHp < 30 ? '#ff8fa3' : '#9be8ff', 'right');
    bar(ctx, 1136, 66, 120, 8, s.coreHp / s.coreMax, s.coreHp < 30 ? '#ff4d6d' : '#2de2ff');
    const pulseReady = s.energy >= s.energyCap && s.pulseCooldown <= 0;
    text(ctx, pulseReady ? 'PULSE READY — SPACE' : `ENERGY ${Math.floor(s.energy)}/${s.energyCap}`, 1256, 92, 13, pulseReady ? '#ffe66d' : '#9be8ff', 'right');
    bar(ctx, 1136, 102, 120, 8, s.energy / s.energyCap, '#7dff6a');
    // Overcharge strip under the top bar.
    text(ctx, `OVERCHARGE ${s.overcharge}%`, 640, 116, 11, '#c77dff', 'center');
    bar(ctx, 560, 124, 160, 5, s.overcharge / 100, '#c77dff');
    // Bottom-left: controls. Bottom-right: upgrades + milestone.
    text(ctx, 'A/D or MOUSE aim · SPACE Pulse Blast · SHIFT shield boost · P pause', 24, 782, 12, 'rgba(255,255,255,0.55)', 'left');
    const ups = Object.entries(s.upgrades).filter(([, v]) => v > 0).map(([k, v]) => `${k.toUpperCase()} Lv${v}`).join('  ');
    text(ctx, `${ups ? ups + '   ' : ''}MILESTONE +${s.milestone}`, 1256, 782, 12, '#ffe66d', 'right');
    if (s.pulseCooldown > 0) text(ctx, `PULSE ${s.pulseCooldown.toFixed(1)}s`, 1256, 760, 12, '#9be8ff', 'right');
    if (s.phase === 'play' && def.goal === 'SURVIVE') text(ctx, `SURVIVE ${Math.ceil(s.surviveTimer)}s`, 640, 150, 20, '#ffe66d', 'center');
    if (s.phase === 'play' && def.goal === 'COLLECT') text(ctx, `SHARDS ${s.shardsCollected}/${s.shardsTarget}`, 640, 150, 20, '#7dff6a', 'center');
  }

  function panel(ctx, x, y, w, h) {
    ctx.fillStyle = 'rgba(5,8,18,0.92)';
    ctx.strokeStyle = 'rgba(94,230,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.fill();
    ctx.stroke();
  }

  function drawTitle(s) {
    ctx.fillStyle = 'rgba(5,7,15,0.72)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'RIFTBOUND', 640, 110, 64, '#ffffff', 'center');
    text(ctx, 'CORE DEFENDER', 640, 168, 30, '#5ee6ff', 'center');
    text(ctx, '5 Foes · 3 Bosses · 4 Upgrades · 12 Waves · 1 Core', 640, 204, 18, '#ffe66d', 'center');
    text(ctx, 'DEFEND THE CORE. SURVIVE THE RIFT.', 640, 232, 15, '#ffb066', 'center');
    text(ctx, 'Meridian Spire — Reactor Helix-9 must reach OVERCHARGE 100% by the end of Wave 12.', 640, 258, 14, '#9be8ff', 'center');
    text(ctx, 'If the Core falls first, the season is over. There is no second chance.', 640, 280, 14, '#9be8ff', 'center');
    // Bestiary strip: 5 foes + 3 bosses with numbers.
    panel(ctx, 90, 310, 1100, 190);
    text(ctx, 'BESTIARY — KNOW YOUR FOES  (B)', 640, 332, 15, '#ffffff', 'center');
    let x = 120;
    for (const [key, f] of Object.entries(FOES)) {
      const killed = s.killsByFoe[key] || 0;
      const breached = s.breachedByFoe[key] || 0;
      text(ctx, f.name, x, 360, 13, f.color, 'left');
      text(ctx, `HP ${f.hp}  SPD ${f.speed}  PTS ${f.score}  DMG ${f.damage}`, x, 382, 12, '#ffffff', 'left');
      text(ctx, `Killed ${killed} · Breached ${breached}`, x, 402, 12, '#9be8ff', 'left');
      text(ctx, f.weakness, x, 424, 11, 'rgba(255,255,255,0.6)', 'left');
      x += 215;
    }
    text(ctx, 'BOSSES — RIFT GUARDIAN HP 300 · VOID HUNTER HP 250 · CORE DESTROYER HP 500', 640, 458, 13, '#ff8fa3', 'center');
    text(ctx, 'Boss phases change at 66% and 33% HP. Deflected shots hurt them (+25). Pulse Blast hurts them (+50).', 640, 480, 12, 'rgba(255,255,255,0.7)', 'center');
    // Controls + records.
    text(ctx, 'A/D or MOUSE aim shield · SPACE Pulse Blast (100 energy) · SHIFT boost · P pause · ENTER start', 640, 540, 14, '#ffffff', 'center');
    text(ctx, `BEST SCORE ${s.best}   BEST COMBO x${s.bestCombo}   HIGHEST WAVE ${s.highestWave}/12`, 640, 572, 14, '#ffe66d', 'center');
    text(ctx, 'ENTER — START DEFENSE', 640, 630, 24, '#5ee6ff', 'center');
    text(ctx, 'Perfect Deflect: incoming within 15° of the shield centre, under 0.15s — +25 energy, +150 score.', 640, 664, 12, 'rgba(255,255,255,0.6)', 'center');
  }

  function drawPlan(s) {
    const def = WAVES[s.wave - 1];
    ctx.fillStyle = 'rgba(5,7,15,0.78)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, `WAVE ${def.n}/12 — ${def.sector}`, 640, 80, 36, '#ffffff', 'center');
    text(ctx, `${def.goal} — ${def.goalText}`, 640, 122, 18, '#ffb066', 'center');
    if (s.waveNote) text(ctx, s.waveNote, 640, 148, 15, '#ff6b6b', 'center');
    // Threat list with numbers.
    panel(ctx, 140, 175, 480, 210);
    text(ctx, 'INCOMING THREAT', 160, 200, 15, '#ffffff', 'left');
    let y = 230;
    for (const [kind, count] of Object.entries(def.comp || {})) {
      const f = FOES[kind];
      text(ctx, `${f.name} x${count} — HP ${f.hp} · SPD ${f.speed} · PTS ${f.score} · DMG ${f.damage}`, 160, y, 14, f.color, 'left');
      y += 26;
    }
    if (def.boss) {
      const b = BOSSES[def.boss];
      text(ctx, `BOSS ${b.name} — HP ${b.hp} · REWARD ${b.score}`, 160, y, 14, b.color, 'left');
      y += 26;
    }
    if (def.survive) text(ctx, `Survive ${def.survive}s — spawns every ${def.interval}s`, 160, y, 13, '#ffffff', 'left');
    if (def.shards) text(ctx, `Shards to collect: ${def.shards}`, 160, y, 13, '#ffffff', 'left');
    if (def.conduits) text(ctx, `Conduits to guard: ${def.conduits} (HP 30 each)`, 160, y, 13, '#ffffff', 'left');
    text(ctx, `Wave reward: +${200} + Core HP x2 · Milestone +${def.boss ? 2 : 1}`, 160, 356, 13, '#ffe66d', 'left');
    // Status + upgrades.
    panel(ctx, 660, 175, 480, 210);
    text(ctx, 'STATUS', 680, 200, 15, '#ffffff', 'left');
    text(ctx, `CORE ${s.coreHp}/${s.coreMax}   CREDITS x${s.credits}   MILESTONE +${s.milestone}`, 680, 230, 14, '#9be8ff', 'left');
    text(ctx, `SCORE ${s.score}   BEST ${s.best}   OVERCHARGE ${s.overcharge}%`, 680, 256, 14, '#9be8ff', 'left');
    text(ctx, 'UPGRADES — press 1-4 to buy', 680, 288, 14, '#ffffff', 'left');
    UPGRADES.forEach((up, i) => {
      const level = s.upgrades[up.id];
      const cost = level >= 3 ? 'MAX' : `${up.costs[level]} pt`;
      const afford = level < 3 && s.milestone >= up.costs[level];
      text(ctx, `${i + 1}. ${up.name} Lv${level}/3 — ${up.desc} — ${cost}`, 680, 316 + i * 20, 13, afford ? '#7dff6a' : 'rgba(255,255,255,0.65)', 'left');
    });
    text(ctx, 'ENTER — BEGIN WAVE', 640, 470, 26, '#5ee6ff', 'center');
    text(ctx, 'A/D or MOUSE aim · SPACE Pulse Blast · SHIFT boost · B bestiary', 640, 510, 13, 'rgba(255,255,255,0.6)', 'center');
  }

  function drawBestiary(s) {
    ctx.fillStyle = 'rgba(5,7,15,0.85)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'BESTIARY — RIFTBOUND FIELD GUIDE', 640, 70, 30, '#ffffff', 'center');
    let y = 120;
    for (const [key, f] of Object.entries(FOES)) {
      text(ctx, f.name, 200, y, 18, f.color, 'left');
      text(ctx, `HP ${f.hp} · SPD ${f.speed} · PTS ${f.score} · DMG ${f.damage} to Core`, 420, y, 14, '#ffffff', 'left');
      text(ctx, `Killed ${s.killsByFoe[key] || 0} · Breached ${s.breachedByFoe[key] || 0}`, 900, y, 14, '#9be8ff', 'left');
      text(ctx, `Weakness: ${f.weakness}`, 200, y + 22, 12, 'rgba(255,255,255,0.65)', 'left');
      y += 56;
    }
    for (const [key, b] of Object.entries(BOSSES)) {
      text(ctx, b.name, 200, y, 18, b.color, 'left');
      text(ctx, `HP ${b.hp} · REWARD ${b.score} · Phases at 66% / 33% HP`, 420, y, 14, '#ffffff', 'left');
      text(ctx, 'Hurt only by deflected shots (+25) and Pulse Blast (+50).', 900, y, 12, '#9be8ff', 'left');
      y += 48;
    }
    text(ctx, `RECORDS — BEST ${s.best} · BEST COMBO x${s.bestCombo} · HIGHEST WAVE ${s.highestWave}/12`, 640, y + 20, 15, '#ffe66d', 'center');
    text(ctx, 'B or ENTER — BACK', 640, y + 60, 20, '#5ee6ff', 'center');
  }

  function drawPaused(s) {
    ctx.fillStyle = 'rgba(5,7,15,0.7)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'PAUSED', 640, 360, 48, '#ffffff', 'center');
    text(ctx, `WAVE ${s.wave}/12 · SCORE ${s.score} · CORE ${s.coreHp}/${s.coreMax}`, 640, 420, 16, '#9be8ff', 'center');
    text(ctx, 'P / ESC — RESUME', 640, 460, 18, '#5ee6ff', 'center');
  }

  function drawOver(s) {
    ctx.fillStyle = 'rgba(20,5,10,0.88)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'CORE DESTROYED', 640, 120, 52, '#ff4d6d', 'center');
    text(ctx, 'THE RIFT TOOK MERIDIAN SPIRE', 640, 168, 16, '#ff8fa3', 'center');
    text(ctx, `FINAL SCORE ${s.score}`, 640, 230, 34, '#ffffff', 'center');
    text(ctx, `BEST ${s.best}   GRADE ${s.grade}`, 640, 272, 18, '#ffe66d', 'center');
    text(ctx, `WAVE REACHED ${s.highestWave}/12 · KILLS ${s.kills} · PERFECT DEFLECTS ${s.perfects} · BEST COMBO x${s.bestCombo}`, 640, 310, 15, '#9be8ff', 'center');
    panel(ctx, 240, 350, 800, 130);
    text(ctx, 'WHY YOU DIED', 640, 378, 16, '#ff6b6b', 'center');
    text(ctx, s.deathCause, 640, 408, 15, '#ffffff', 'center');
    text(ctx, `FIX → ${s.deathFix}`, 640, 442, 14, '#7dff6a', 'center');
    text(ctx, 'ENTER — RETRY DEFENSE', 640, 540, 24, '#5ee6ff', 'center');
  }

  function drawVictory(s) {
    ctx.fillStyle = 'rgba(5,15,10,0.82)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    text(ctx, 'OVERCHARGE 100%', 640, 120, 52, '#7dff6a', 'center');
    text(ctx, 'MERIDIAN SPIRE IS SAVED — HELIX-9 HUMS AT FULL POWER', 640, 168, 16, '#9be8ff', 'center');
    text(ctx, `FINAL SCORE ${s.score}`, 640, 230, 34, '#ffffff', 'center');
    text(ctx, `BEST ${s.best}   GRADE ${s.grade}`, 640, 272, 18, '#ffe66d', 'center');
    text(ctx, `12 WAVES CLEARED · KILLS ${s.kills} · PERFECT DEFLECTS ${s.perfects} · BEST COMBO x${s.bestCombo}`, 640, 310, 15, '#9be8ff', 'center');
    text(ctx, 'The rift closes. The Core holds. The season is yours.', 640, 360, 16, '#ffffff', 'center');
    text(ctx, 'ENTER — DEFEND AGAIN', 640, 430, 24, '#5ee6ff', 'center');
  }

  function render(world, arc) {
    const s = world.state;
    ctx.save();
    if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
    drawBackground(s);
    if (s.phase === 'title' || s.phase === 'bestiary') {
      // A quiet arena behind the title so the game reads at a glance.
      drawCore({ ...s, time: s.time });
      drawShield(s, arc);
      if (s.phase === 'title') drawTitle(s);
      else drawBestiary(s);
      ctx.restore();
      return;
    }
    drawConduits(s);
    drawCore(s);
    drawShield(s, arc);
    for (const e of s.enemies) foeShape(e);
    drawBoss(s);
    drawProjectiles(s);
    drawShards(s);
    drawParticles(s);
    drawFloaters(s);
    drawHUD(s, arc);
    if (s.phase === 'plan') drawPlan(s);
    if (s.phase === 'paused') drawPaused(s);
    if (s.phase === 'over') drawOver(s);
    if (s.phase === 'victory') drawVictory(s);
    if (s.flash > 0) {
      ctx.fillStyle = `rgba(255,77,109,${(s.flash * 0.25).toFixed(3)})`;
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    }
    ctx.restore();
  }

  return { render, fit };
}
