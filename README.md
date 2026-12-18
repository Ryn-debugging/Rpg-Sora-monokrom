# MONOCHROME BOND: Pelindung & Lentera Adik

Game **Life-Simulation + Fantasy Adventure RPG** bergaya manga hitam-putih tentang **Raka** (pelindung garis depan) dan **Sora** (lentera support system). *Wholesome sibling story* — bisa dimainkan langsung di browser desktop maupun mobile tanpa perlu install apa pun.

## Cara Bermain
1. Buka `index.html` langsung di browser, atau jalankan lewat GitHub Pages.
2. Seluruh progres tersimpan otomatis di `localStorage` (dengan migrasi otomatis `v0 → v7`).
3. Tersedia juga fitur **Ekspor / Impor Save JSON** di menu **Peta Kota → NG+ → New Game+ & Kesulitan**.

## Fitur Lengkap
- **Kehidupan di Pondok Kayu:** Ngobrol & Pulihkan Batin (*Deep Talk*), Dapur & Surat Bekal, Tempa & Grimoire, Rajut Jimat & Dekorasi Pondok, Istirahat Malam, Usap Kepala Sora, dan 5 ekspresi wajah SVG.
- **Peta Kota & Sistem Guild:** 5 lokasi kota (*Guild Hall*, *Market*, *Blacksmith*, *Clinic*, *Library*), 5 NPC dengan potret SVG monokrom & level hubungan, **Rank Guild F–S**, serta **15 Misi** (Harian, Mingguan, Cerita).
- **Ekonomi & Kehidupan Harian:** Harga & stok pasar dinamis sesuai cuaca, 4 pekerjaan sambilan, gaji mingguan Guild, biaya perawatan pondok mingguan, dan Buku Kas Mingguan.
- **Progresi Karakter:** 3 slot *Equipment* (*Weapon*, *Armor*, *Accessory*) dengan rarity (*Umum*, *Langka*, *Istimewa*) serta **Skill Tree** Raka & Sora (8 skill dalam 4 cabang).
- **Pertarungan Dual-Turn Lanjutan:** Telegraph niat musuh, Resonansi Ikatan 100%, **5 Status Effect** (`RACUN`, `BAKAR`, `DARAH`, `STUN`, `BEKU`), **Multi-Phase Boss**, *Rare Drop*, dan **Secret Boss NG+** (*Bayangan Cermin Raka*).
- **Kalender 80 Hari & Cerita Bercabang:** 4 musim, 10 event festival/momen spesial/ulang tahun, 4 bab cerita utama dengan *story flags*, 5 side story NPC, dan **4 Ending**.
- **New Game+ & Endgame:** 3 tingkat kesulitan (*Normal*, *Sulit*, *Mimpi Buruk*), **9 Pencapaian (Achievements)**, dan *Inheritance Points* untuk membawa bonus awal ke siklus berikutnya.

## Struktur Modular
```text
index.html
css/
  manga.css             # Gaya monokrom manga, tipografi & layout responsif
js/
  audio.js              # Web Audio retro SFX
  dialogue.js           # Typewriter & ekspresi Sora
  world-data.js         # Data lokasi kota, NPC, Rank Guild, 15 quest, pasar & kerja
  npc-portraits.js      # Potret SVG monokrom 5 NPC kota
  progression-data.js   # Data Equipment & Skill Tree
  calendar-data.js      # Data 4 musim & 10 event kalender
  story-data.js         # Data 4 bab cerita, 5 side story NPC & 4 ending
  data.js               # SAVE_VERSION, defaultState, items, deep talk, dungeons
  storage.js            # Save Manager, migrasi v0->v7, sanitasi, Ekspor/Impor JSON
  core.js               # State tempur, waktu/cuaca, bond math & updateHomeUI
  calendar.js           # Mesin kalender & modal hubungan
  story.js              # Mesin cerita bercabang & ending
  endgame.js            # NG+, tingkat kesulitan & 9 pencapaian
  progression.js        # Mesin Equipment & Skill Tree
  economy.js            # Pasar dinamis, kerja sambilan & buku kas
  guild.js              # Peta kota, interaksi NPC & papan misi Guild
  home.js               # Interaksi pondok kayu
  combat-effects.js     # Status effect, Boss Fase 2 & rare drop
  combat.js             # Mesin pertarungan dual-turn
  monsters.js           # Ilustrasi SVG monokrom monster & Secret Boss
  main.js               # Export global & inisialisasi game
```
