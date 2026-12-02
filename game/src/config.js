// RIFTBOUND: CORE DEFENDER — every tuning number in one place.
// The playfield is a fixed 1280x800 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 800 };
export const CENTER = { x: 640, y: 400 };
export const ARENA_R = 300;
export const CORE_R = 46;
export const SHIELD_R = 130;

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const CREDITS = 3;

/** Shield: arc width in radians, rotation speed, boost while Shift is held. */
export const SHIELD = {
  arc: 1.22, // ~70 degrees
  arcPerLevel: 0.18, // +15% per SHIELD AMPLIFIER level
  rotateSpeed: 3.6,
  boostRotate: 1.8,
  boostArc: 0.35,
};

/** Energy: deflect pays, Pulse Blast spends a full bar. */
export const ENERGY = {
  deflect: 10,
  perfect: 25,
  kill: 5,
  cap: 100,
  capPerLevel: 25,
};

/** Pulse Blast: radial wave from the Core. */
export const PULSE = {
  radius: 240,
  radiusPerLevel: 40,
  cooldown: 6,
  bossDamage: 50,
  stunSeconds: 2,
};

/** Combo: deflects and kills chain within the window; multiplier caps at x8. */
export const COMBO = { window: 3.0, maxMult: 8 };

/** Perfect Deflect: incoming within 15 degrees of the shield normal and
 *  contacted less than 0.15 s after entering shield reach. */
export const PERFECT = { angleDeg: 15, contactSeconds: 0.15 };

/** One named foe per row: hp, speed (px/s), score, damage to the Core, radius. */
export const FOES = {
  crawler: { name: 'CRAWLER', hp: 1, speed: 40, score: 50, damage: 5, radius: 14, color: '#ff9a3c', weakness: 'Slow — deflect it twice.' },
  dasher: { name: 'DASHER', hp: 1, speed: 90, score: 75, damage: 5, radius: 12, color: '#c77dff', weakness: 'Weak while turning.' },
  splitter: { name: 'SPLITTER', hp: 2, speed: 55, score: 100, damage: 4, radius: 16, color: '#7dff6a', weakness: 'Save Pulse Blast for the split.' },
  bomber: { name: 'BOMBER', hp: 2, speed: 55, score: 150, damage: 15, radius: 15, color: '#ff4d6d', weakness: 'Kill it before it reaches 40px.' },
  phantom: { name: 'PHANTOM', hp: 3, speed: 70, score: 125, damage: 8, radius: 13, color: '#5ee6ff', weakness: 'Watch its wobble.' },
};

/** Splitter minis: hp 1, score 25, damage 2. */
export const MINI = { hp: 1, speed: 70, score: 25, damage: 2, radius: 8, color: '#7dff6a' };

/** Three bosses: hp, score reward, fire interval, pattern. */
export const BOSSES = {
  guardian: { name: 'RIFT GUARDIAN', hp: 300, score: 1000, fireInterval: 1.6, color: '#ff9a3c', pattern: 'spread3' },
  hunter: { name: 'VOID HUNTER', hp: 250, score: 1500, fireInterval: 1.1, color: '#c77dff', pattern: 'radial8' },
  destroyer: { name: 'CORE DESTROYER', hp: 500, score: 3000, fireInterval: 0.9, color: '#ff4d6d', pattern: 'spiral' },
};

/** Deflected projectiles hurt the boss they came from. */
export const DEFLECT_SHOT_DAMAGE = 25;
/** A projectile that reaches the Core costs 5 HP. */
export const PROJECTILE_DAMAGE = 5;

/** Campaign: 12 waves in 3 sectors. Goal is the win condition of the wave. */
export const WAVES = [
  { n: 1, sector: 'EMBER GATE', goal: 'CLEAR', goalText: 'Destroy every foe', comp: { crawler: 6 }, interval: 1.2 },
  { n: 2, sector: 'EMBER GATE', goal: 'COLLECT', goalText: 'Collect 10 energy shards', shards: 10, comp: { crawler: 8, dasher: 2 }, interval: 1.0 },
  { n: 3, sector: 'EMBER GATE', goal: 'SURVIVE', goalText: 'Survive 60 seconds', survive: 60, comp: { crawler: 6, dasher: 4 }, interval: 0.9 },
  { n: 4, sector: 'EMBER GATE', goal: 'PROTECT', goalText: 'Protect the conduit (HP 30)', conduits: 1, comp: { crawler: 6, dasher: 4 }, interval: 1.0 },
  { n: 5, sector: 'VOID LATTICE', goal: 'BOSS', goalText: 'Defeat RIFT GUARDIAN', boss: 'guardian', comp: { crawler: 4 }, interval: 1.4 },
  { n: 6, sector: 'VOID LATTICE', goal: 'CLEAR', goalText: 'Destroy every foe', comp: { crawler: 6, dasher: 4, splitter: 3 }, interval: 0.9 },
  { n: 7, sector: 'VOID LATTICE', goal: 'COLLECT', goalText: 'Collect 15 energy shards', shards: 15, comp: { crawler: 8, dasher: 4, splitter: 2, phantom: 2 }, interval: 0.85 },
  { n: 8, sector: 'VOID LATTICE', goal: 'SURVIVE', goalText: 'Survive 75 seconds — double spawns', survive: 75, comp: { crawler: 8, dasher: 6, splitter: 2 }, interval: 0.55 },
  { n: 9, sector: 'CORE HEART', goal: 'PROTECT', goalText: 'Protect 2 conduits (HP 30 each)', conduits: 2, comp: { crawler: 6, dasher: 4, splitter: 3, bomber: 2 }, interval: 0.8 },
  { n: 10, sector: 'CORE HEART', goal: 'BOSS', goalText: 'Defeat VOID HUNTER', boss: 'hunter', comp: { dasher: 4, phantom: 2 }, interval: 1.2 },
  { n: 11, sector: 'CORE HEART', goal: 'CLEAR', goalText: 'Destroy the elite mix', comp: { dasher: 4, splitter: 4, bomber: 3, phantom: 4 }, interval: 0.7 },
  { n: 12, sector: 'CORE HEART', goal: 'BOSS', goalText: 'Defeat CORE DESTROYER — overcharge 100%', boss: 'destroyer', comp: { crawler: 4, bomber: 2 }, interval: 1.1 },
];

/** Four upgrades, 3 levels each. Milestone points: +1 per wave, +2 per boss. */
export const UPGRADES = [
  { id: 'shield', name: 'SHIELD AMPLIFIER', desc: 'Shield arc +15% per level', costs: [1, 2, 3] },
  { id: 'capacitor', name: 'ENERGY CAPACITOR', desc: 'Energy cap +25 per level', costs: [1, 2, 3] },
  { id: 'pulse', name: 'PULSE EXPANSION', desc: 'Pulse Blast radius +40px per level', costs: [1, 2, 3] },
  { id: 'core', name: 'CORE REINFORCEMENT', desc: 'Core max HP +20, heal 20 on buy', costs: [2, 3, 4] },
];

export const WAVE_CLEAR_SCORE = 200;
export const BEST_KEY = 'riftbound-best-score-v1';
export const BEST_COMBO_KEY = 'riftbound-best-combo-v1';
export const BEST_WAVE_KEY = 'riftbound-best-wave-v1';
