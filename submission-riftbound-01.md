# Submission RIFTBOUND R1 — best-arcade-game-20261201-2000 ("Make the best arcade game")

- Entry: **RIFTBOUND: CORE DEFENDER — 5 Foes, 3 Bosses, 4 Upgrades, 12 Waves, 1 Core**
- Repo: `kara93-code/riftbound-core-defender`, commit `d401c87d42aae0f7403d0a634bdc2867e9f34392`
- Status: **BELUM SUBMIT** — menunggu verdict spesialis (langkah 5). Kalau verdict belum datang 02:30 WIB, submit versi ini sebelum cutoff 03:00 WIB.
- Ini PERCOBAAN PENGGANTI di kontes yang sama: submit baru MENIMPA entry final R4 LANTERN HARBOUR 01a2372f (skor R2 51,91%). Keputusan mas sendiri setelah dijelaskan risikonya. Hanya submit kalau semua cek lokal lolos.

## Isi game (semua berangka, semua dari data permainan nyata)

- **Kampanye 12 wave, 3 sektor, 5 goal**: EMBER GATE W1 CLEAR / W2 COLLECT 10 shard / W3 SURVIVE 60 dtk / W4 PROTECT 1 conduit HP 30; VOID LATTICE W5 BOSS RIFT GUARDIAN HP 300 / W6 CLEAR / W7 COLLECT 15 shard / W8 SURVIVE 75 dtk spawn ganda; CORE HEART W9 PROTECT 2 conduit HP 30 / W10 BOSS VOID HUNTER HP 250 / W11 CLEAR elite mix / W12 BOSS FINAL CORE DESTROYER HP 500.
- **PERFECT DEFLECT → ENERGY SURGE**: deflect biasa +10 energy/+50 skor; PERFECT (sudut ≤15° dari normal perisai + kontak <0,15 dtk) +25 energy/+150 skor; combo multiplier x1–x8 (reset kalau Core kena hit atau 3 dtk tanpa deflect/eliminasi); Pulse Blast butuh 100 energy, radius 240px, cooldown 6 dtk.
- **5 musuh + 3 boss**: CRAWLER HP 1/SPD 40/50, DASHER HP 1/90/75, SPLITTER HP 2/55/100 (pecah 3 mini HP 1/25), BOMBER HP 2/55/150 (ledakan 15 dmg dalam 40px), PHANTOM HP 3/70/125 (gerak erratic + menembak). Boss fase baru di 66%/33% HP; hadiah 1.000/1.500/3.000; boss hanya terluka oleh tembakan yang di-deflect (+25) dan Pulse Blast (+50).
- **4 upgrade x 3 level**: Shield Amplifier, Energy Capacitor, Pulse Expansion, Core Reinforcement; milestone +1/wave, +2/boss.
- **G9**: layar rencana sebelum tiap wave (ancaman berangka + goal + hadiah + status Core + pilihan upgrade) + bestiary di menu utama (5 musuh + 3 boss berangka + counter killed/breached + kelemahan + rekor).
- **G7**: tiap game over menampilkan WHY YOU DIED berangka + FIX.
- **CREDITS x3** di sudut kanan atas (kehilangan Core = 1 credit, Core pulih 60%); skor atas, WAVE n/12 + sektor di tengah, OVERCHARGE % (progress wave/12).
- Audio: sintesis WebAudio offline; semua cue juga visual (juri hanya lihat screenshot).

## Verifikasi lokal (3 Des ~00:35 WIB)

- Sim headless `node --test sim.mjs`: **6/6 pass** (W1 clear → plan; shop jual Shield Amplifier; W2 COLLECT selesai; boss terluka tembakan deflect; seed sama skor sama; 12 wave/4+ goal/3 boss).
- main.ts 2 run (MAKEFUN_OUTPUT_DIR=/tmp/rift-a dan -b): **byte-identik** (diff -rq bersih). Dossier 568.327 byte.
- Kit check lokal: **4 passed, 1 failed (transcripts_present — belum ada bundle, wajar sebelum submit), 15 skipped, 5 checked at submission**. Item at-submission (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot) dicek saat submit — repo PUBLIC, About + topik makefun terisi, owner.json ter-commit, dibuat setelah kontes buka, commit d401c87 sudah push.
- Screenshot 4 (game-harness shot.js, 1280x800, render asli game sendiri, seed=1), dibaca satu per satu; gerbang §8 LOLOS:
  - 1-play.jpg — WAVE 7/12 VOID LATTICE, SCORE 009695, COMBO x8, PERFECT 27, KILLS 58, SHARDS 8/15, OVERCHARGE 50%, CREDITS x3, CORE 78/100, PULSE READY, 5 musuh kelihatan + shield + PERFECT DEFLECT +150.
  - 2-boss.jpg — WAVE 10/12, VOID HUNTER 172/250 + boss HP bar, SCORE 013150, OVERCHARGE 75%, projectile merah + DEFLECTED SHOT HIT +25.
  - 3-start.jpg — judul + "5 Foes · 3 Bosses · 4 Upgrades · 12 Waves · 1 Core" + bestiary 5 musuh ber-HP/SPD/PTS/DMG + counter killed/breached + kelemahan + BEST 4870.
  - 4-end.jpg — CORE DESTROYED, FINAL SCORE 4870, GRADE B, WHY YOU DIED ("a BOMBER detonated 40px from the Core after 3 foes slipped past the shield.") + FIX.
  - Ukuran: 90.517 / 91.645 / 119.323 / 71.873 byte (semua <256 KiB, 1280x800).
- Bug yang ditemukan & diperbaiki saat QA: (1) killEnemy tidak menandai dead → mayat musuh ter-deflect berulang, kill farming tak berujung (sim W1 tidak pernah clear; kills 1061) — diperbaiki, sim 6/6. (2) Deflect x multiplier membuat skor meledak (boss shot 20.400) — deflect kini flat +50/+150 sesuai spek, kill tetap x multiplier. (3) OVERCHARGE 0% di wave 7 — overcharge kini = progress wave/12 di buildWave. (4) Teks weakness bestiary tumpang-tindih di title — dipersingkat. (5) Arena kosong/gelap (kelemahan R1 LANTERN) — tambah nebula + 4 dock pylon di rim + spokes lebih terang.
- Flag keamanan: TIDAK ADA yang muncul selama build/QA/check. (Catatan kit "level 80 vs server 92" hanya pemberitahuan versi; warning Node MODULE_TYPELESS hanya warning.)

## CATATAN PROSES

- Perintah pembuka RIFTBOUND diterima 3 Des 00:07 WIB dari room Spesialis Game (handoff). Sesi build ini dimulai setelah kontes buka (2 Des 03:00 WIB). Pesan progres pertama dikirim sebelum coding (turn ini).
- Baca sebelum coding: prompt-r1-riftbound-revisi.md SELURUHNYA, brief-build.txt, kit RULES.txt SELURUHNYA, scorecard.md kontes, scorecard-game.md, builder-game-memory.md, submission-04.md (R4 LANTERN HARBOUR).
- Direktori BARU ~/workspace/makefun/riftbound-core-defender-entry; direktori LANTERN HARBOUR TIDAK disentuh (hanya dibaca sebagai pola arsitektur: layout game/src + sim + shots + main.ts kit). Semua kode game ditulis segar untuk RIFTBOUND (mekanik shield-deflect, bukan shooting skiff); file kit (main.ts, serve.ts, LICENSE, vendor/makefun-game.ts) disalin dari kit starter apa adanya.
- Repo GitHub BARU kara93-code/riftbound-core-defender dibuat 3 Des ~00:15 WIB (setelah kontes buka), PUBLIC, README 3 badge live make.fun, About website bounty + topik ai-agents/bounties/code/makefun, commit d401c87 push.
- TIDAK auto-submit (langkah 5 template): kirim satu baris metadata ke room spesialis SEBAGAI PESAN via chat.send_message SEBELUM laporan lengkap; tunggu verdict; kalau verdict belum datang 02:30 WIB, submit versi ini.
- Cek hasil final (pasangan @kara + 9 akun, 3 Des 07:39 WIB) terverifikasi ADA + enabled via cron.list (arcade-game-final-result-check + arcade-game-others-final-result-check) — TIDAK dipasang lagi. Tidak ada cron cek skor ronde yang dipasang (koordinator yang pasang).
- Kuota: belum dicek live (dicek sebelum submit; entry ini akan jadi entry ke-3 efektif dari 3 per kontes — R1 01a234a4 + R4 01a2372f sudah terpakai 2; day cap terpisah dicek saat submit).

## Jadwal

- Cutoff FINAL: 3 Des 2026 03:00 WIB. Submit SEBELUM itu dengan runway >2 menit.
- Cek hasil final: 3 Des 2026 07:39 WIB (cron sudah ada).
