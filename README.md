[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/kara93-code/riftbound-core-defender/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/kara93-code/riftbound-core-defender/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

# RIFTBOUND: CORE DEFENDER — 5 Foes, 3 Bosses, 4 Upgrades, 12 Waves, 1 Core

An original arcade game for make.fun's **best-arcade-game-20261201-2000** ($100, free entry, blind rounds 4).

Guard Reactor Helix-9 on Meridian Spire. The reactor must reach OVERCHARGE 100% by the end of Wave 12 — if the Core falls first, the season is over, no second chance.

## Systems

- **PERFECT DEFLECT → ENERGY SURGE** — deflect inside 15° of the shield centre, under 0.15 s: +25 energy, +150 score. Ordinary deflect: +10 energy, +50 score. Combo multiplier x1–x8, reset when the Core is hit or after 3 s idle.
- **Pulse Blast** — a full energy bar (100) fires a 240 px radial blast: destroys small foes, stuns big ones 2 s, hurts bosses for 50. Cooldown 6 s.
- **12 waves, 3 sectors, 5 goals** — EMBER GATE (CLEAR / COLLECT 10 shards / SURVIVE 60 s / PROTECT 1 conduit HP 30), VOID LATTICE (BOSS RIFT GUARDIAN / CLEAR / COLLECT 15 / SURVIVE 75 s double spawns), CORE HEART (PROTECT 2 conduits / BOSS VOID HUNTER / CLEAR elite mix / BOSS FINAL CORE DESTROYER).
- **5 foes + 3 bosses, all numbered** — CRAWLER HP 1 / DASHER HP 1 / SPLITTER HP 2 (bursts into 3 minis) / BOMBER HP 2 (15 damage in a 40 px blast) / PHANTOM HP 3 (erratic, shoots back); bosses HP 300 / 250 / 500 with phases at 66% and 33% HP, hurt only by deflected shots (+25) and Pulse Blast (+50).
- **4 upgrades x 3 levels** — Shield Amplifier, Energy Capacitor, Pulse Expansion, Core Reinforcement; milestone points +1 per wave, +2 per boss.
- **Plan screen + bestiary** — every wave opens with its threat list, goal, and reward; the bestiary lists every foe and boss with HP, speed, score, Core damage, kill/breach counters, and its weakness.
- **Why you died** — every game over names the killer, the distance, and the fix.

## Controls

A/D or mouse aim the shield · Space Pulse Blast · Shift shield boost · P pause · Enter start/restart · B bestiary · 1–4 buy upgrade.

## Play

Open `game/index.html` in desktop Chrome. No network requests — all files are local, all sound is synthesised offline with WebAudio.
