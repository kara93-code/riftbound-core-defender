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

## UMPAN BALIK KERANGKA (perintah mas 00:07 WIB — tujuan utama percobaan ini)

Ditulis selama membangun RIFTBOUND, dari keputusan yang benar-benar diambil saat coding/QA — bukan rekonstruksi belakangan.

### (1) Bagian prompt revisi yang langsung dipahami, dikerjakan tanpa ragu

- **Judul mengkuantifikasi isi (G5):** "5 Foes, 3 Bosses, 4 Upgrades, 12 Waves, 1 Core" langsung memetakan ke daftar isi yang harus ada — tidak ada tafsir.
- **Tabel kampanye 12 wave / 3 sektor / goal per wave (§4):** tiap baris punya goal + angka (COLLECT 10/15 shard, SURVIVE 60/75 dtk, PROTECT conduit HP 30, boss per wave). Langsung jadi data WAVES.
- **Angka Perfect Deflect (§7):** +10/+25 energy, +50/+150 skor, 15°, 0,15 dtk, combo x1–x8 + aturan reset, Pulse 100 energy / 240px / 6 dtk. Semua angka ada.
- **Tabel musuh + boss (§8/§9):** HP/kecepatan/skor/damage per musuh, HP + hadiah boss, fase 66%/33%. Langsung jadi data FOES/BOSSES.
- **Upgrade (§13):** 4 upgrade, biaya per level, milestone +1/wave +2/boss. Langsung jadi data UPGRADES.
- **Screenshot-first (§3):** daftar persis apa yang harus tampak di SATU screenshot pertama — sangat bisa dieksekusi, dan jadi checklist saat membaca screenshot.
- **G9 (layar rencana + bestiary) dan G7 (WHY YOU DIED + FIX):** isinya didaftar eksplisit (ancaman berangka, goal + hadiah, counter killed/breached, kelemahan).
- **Plumbing submission (§21) + larangan konkret (§20 + perintah pembuka):** byte-identik, tanpa network, JANGAN kirim satu loop tanpa progresi, JANGAN salin entrant lain — jelas dan bisa dicek.
- **Teardown 3 pemenang (struktur, bukan isi):** jelas apa yang diambil (bentuk Watch Bill/Almanac, sistem mood berangka) dan apa yang dilarang (nama/isi/gaya).

### (2) Bagian yang ambigu / harus diputuskan sendiri (keputusan + alasan)

- **"Jangkauan" Perfect Deflect (§7: kontak <0,15 dtk setelah projectile masuk jangkauan).** Prompt tidak mendefinisikan jangkauan itu radius berapa. Keputusan: jangkauan = zona deflect di cincin perisai (SHIELD_R + radius musuh); tEnter dicatat saat musuh masuk zona itu; deflect terjadi seketika kalau perisai sudah menutupi sudutnya → kontak ≈ 0 → PERFECT kalau sudut ≤15°. Alasan: ini satu-satunya pembacaan yang membuat 0,15 dtk bisa tercapai — waktu tempuh musuh dari luar zona ke cincin saja 0,18–0,55 dtk (kecepatan 40–90 px/dtk), jadi kalau "jangkauan" diartikan lebih luas, PERFECT hampir mustahil. Efeknya: PERFECT menghargai pre-aim, bukan reaksi.
- **Boss tidak bisa dilukai (§9).** Prompt memberi HP/fase/pola boss tapi TIDAK PERNAH menyebut dari mana damage ke boss berasal — perisai tidak mencapai orbit boss (235px), tidak ada tembak-menembak pemain. Keputusan: tembakan boss yang di-deflect terbang balik dan melukai boss +25; Pulse Blast melukai boss +50 dalam radius. Alasan: itu satu-satunya sumber damage yang konsisten dengan kit perisai; tanpa ini boss tidak bisa mati dan kampanye tidak bisa dimenangkan.
- **Cara mengumpulkan shard (§4: COLLECT 10/15 shard).** Tidak ada aturan bagaimana shard dikumpulkan (disentuh? ditangkap perisai? jalan?). Keputusan: shard bermagnet ke titik perisai; tertangkap di busur perisai (+10 skor) atau sampai ke Core (terhitung, tanpa bonus). Alasan: perisai satu-satunya alat yang dikendalikan pemain; dan wave COLLECT harus bisa selesai — sim membuktikannya.
- **Konsekuensi conduit hancur (§4: PROTECT conduit HP 30).** Prompt tidak menyebut apa yang terjadi kalau conduit jatuh. Keputusan: semua conduit hilang → wave gagal → 1 credit hangus, wave diulang; credit habis → game over. Alasan: sejajar dengan sistem credit, tidak menghukum satu slip dengan game over instan.
- **Sistem lives/credits tidak didefinisikan.** Brief kontes mewajibkan lives/credits terhitung di sudut layar, tapi prompt revisi hanya punya Core HP 100 — tidak ada nyawa. Keputusan: CREDITS x3; Core hancur → 1 credit hilang, Core pulih 60%, musuh dibersihkan. Alasan: memenuhi kriteria juri yang terlihat di screenshot + memberi kesempatan kedua tanpa mengarang nyawa ekstra.
- **Akhir wave SURVIVE (§4: bertahan 60/75 dtk).** Tidak disebut nasib musuh sisa saat timer habis. Keputusan: musuh sisa larut, wave clear. Alasan: batas wave harus bersih.
- **Ruang lingkup multiplier (§7 vs §12).** §7 menulis deflect +50/+150 flat, §12 menulis multiplier x1–x8 sebagai sumber skor — tidak jelas apakah multiplier mengalikan deflect. Keputusan: deflect flat, kill yang dikali multiplier. Alasan: ditemukan saat QA — deflect x8 membuat skor meledak (20.400 dalam 8 dtk di shot boss); angka flat §7 yang dipertahankan.
- **"40px" Bomber (§8).** 40px dari apa — tepi reaktor atau pusatnya? Keputusan: 40px dari tepi reaktor (CORE_R + 40 dari pusat). Alasan: pembacaan harfiah "jarak 40px dari reaktor".
- **Pola serangan boss (§9).** Hanya deskripsi kata ("projectile berlapis", "dari berbagai arah", "multi-projectile") tanpa pola konkret. Keputusan: spread3 / radial8 / spiral, interval tembak 1,6/1,1/0,9 dtk. Alasan: satu pola terbaca per boss, berbeda satu sama lain.
- **Serangan Phantom (§8: "pola serangan khusus").** Tidak dispesifikasi. Keputusan: menembak 1 projectile tiap 5 dtk dalam jarak 320px. Alasan: memberi peluang deflect di luar boss.
- **Layar upgrade vs layar rencana (§13/§14).** Prompt menyebut keduanya tanpa memisahkan. Keputusan: digabung — kartu upgrade 1–4 ada di layar rencana sebelum tiap wave. Alasan: satu layar per wave menjaga loop tetap rapat.
- **Endless wave 13+ (§4).** Disebut terbuka setelah Wave 12, tapi juga P2 ("jangan sentuh sebelum P0/P1 stabil"). Keputusan: TIDAK diimplementasi; layar victory → Enter mengulang kampanye. Alasan: prioritas P0+P1 di bawah 3 jam; endless bukan penentu skor ronde ini.

### (3) Yang KURANG dari kerangka (dibutuhkan saat membangun, tidak ada di prompt)

- **Sumber damage ke boss.** Celah terbesar: game yang dibangun persis sesuai spek bisa jadi tidak bisa dimenangkan. Kerangka butuh satu baris: "boss hanya terluka oleh X".
- **Aturan kumpul shard dan konsekuensi conduit jatuh.** Dua goal (COLLECT, PROTECT) tidak punya aturan penyelesaian yang lengkap.
- **Definisi lives/credits.** Kriteria juri menuntutnya di screenshot; kerangka harus mendefinisikan sistemnya, bukan menyerahkannya ke builder.
- **Definisi "jangkauan" untuk timing PERFECT.** Angka 0,15 dtk tanpa radius acuan tidak bisa diuji.
- **Ruang lingkup multiplier.** Satu baris — sumber skor mana yang dikali, mana yang flat — menghindarkan inflasi skor yang baru ketahuan saat QA.
- **Pacing spawn.** §10 menyebut spawn interval sebagai properti wave tapi tanpa angka/acuan (berapa musuh bersamaan di layar, interval per wave). Builder memilih sendiri 0,55–1,4 dtk + jumlah komposisi.
- **Mekanisme staging screenshot.** Prompt menuntut 4 momen spesifik (wave tengah, Perfect, boss, akhir) tapi tidak menyebut caranya — builder harus menemukan sendiri pola `?shot=` + autopilot + seed tetap, dan bahwa staged scene harus render asli dari kode game. Kerangka sebaiknya menamai pola itu (atau minimal menyatakan staged scene yang sah).
- **Urutan potong di dalam P1.** P0/P1/P2 ada, tapi di dalam P1 tidak ada urutan kalau waktu habis (mis. bestiary vs layar rencana vs upgrade — mana yang dipotong dulu). Builder memutuskan sendiri saat kepepet waktu.
- **Definisi "stabil" untuk gerbang P2.** "Jangan sentuh P2 sebelum P0/P1 stabil" tanpa ukuran stabil — builder memakai patokan sendiri (sim 6/6 + 4 screenshot lolos §8).
- **Format contoh WHY YOU DIED.** Konsepnya ada, tapi tidak ada satu contoh kalimat — builder mengarang pola kalimatnya dari teardown Physics.
- **Anggaran performa game.** Skill/scorecard punya target runtime lokal ≤30 dtk untuk wall 60 dtk, tapi prompt revisi tidak menyebutnya — padahal game yang lambat di grader bisa gagal grade-run.

## Jadwal

- Cutoff FINAL: 3 Des 2026 03:00 WIB. Submit SEBELUM itu dengan runway >2 menit.
- Cek hasil final: 3 Des 2026 07:39 WIB (cron sudah ada).
