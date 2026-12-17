<div align="center">

# Hello Mr. Crack — Echoes of the Sky (1955–1962)

**Game Edukasi Naratif 2D · Visual Novel, Eksplorasi Kota Aachen & Mini-Game STEM Dirgantara**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Cloudflare%20Workers-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://hello-mr-crack.anwarrohmadi111.workers.dev)
[![React 19](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-18304E?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite 6](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-9%2F9%20PASS-0F6B5B?style=for-the-badge&logo=vitest&logoColor=white)](./src/tests/gameRules.test.ts)

**[Mainkan Langsung di Browser (PC & HP)](https://hello-mr-crack.anwarrohmadi111.workers.dev)** · [Fitur Utama](#-fitur-utama) · [Arsitektur](#-arsitektur-dan-struktur-proyek) · [Cara Menjalankan](#-cara-menjalankan-secara-lokal) · [Pengujian](#-pengujian-dan-quality-assurance) · [Tim Pengembang](#-tim-pengembang--kelompok-5)

</div>

---

## Tentang Proyek

**Hello Mr. Crack: Echoes of the Sky (1955–1962)** adalah game edukasi naratif 2D berbasis web yang mengangkat masa studi muda **B.J. Habibie** di **RWTH Aachen, Jerman Barat**—mulai dari keberangkatan di Bandara Kemayoran (1955), kehidupan mahasiswa perantau di tengah keterbatasan finansial (*Deutsche Mark*) dan musim dingin, solidaritas PPI Aachen, penemuan fondasi **Teori Faktor Habibie (*crack propagation*)**, hingga kepulangan ke Bandung (1962).

Proyek ini dikembangkan oleh **Kelompok 5** pada mata kuliah **Rekayasa Perangkat Lunak (RPL) 2026** dengan pendekatan estetika buku sketsa cat air & cetak biru dirgantara era 1950-an.

---

## Pratinjau Aplikasi

| Prolog Bandara Kemayoran (1955) | Peta Kota Aachen (5 Distrik Interaktif) |
| :---: | :---: |
| ![Prolog Bandara Kemayoran](./docs/screenshots/prolog.png) | ![Peta Kota Aachen](./docs/screenshots/aachen-map.png) |

<p align="center">
  <img src="./docs/screenshots/true-ending.png" alt="TRUE Ending — Langit yang Menjawab Janji" width="76%" />
  <br />
  <em>Layar Epilog 1962 menampilkan salah satu dari 5 Variasi Akhir Cerita Puitis beserta koleksi progres permanen.</em>
</p>

---

## Fitur Utama

- **Alur Cerita Bersejarah (35 Scene · 253+ Langkah Interaktif):** Mengikuti kronologi nyata 1955–1962 dari Prolog hingga Epilog dengan dialog bercabang, validasi saldo *Deutsche Mark* (`DM Kurang`), dan perubahan kostum otomatis sesuai musim & lokasi.
- **26 Latar Full HD 1080p & Transisi Halus:** Seluruh latar dioptimasi ke format WebP (`< 400 KB`) dengan *double-buffered pre-decoded dissolve* (`950 ms`) dan *preload* adegan berikutnya agar perpindahan bebas kedip.
- **Eksplorasi Peta Kota Aachen & 5 Distrik 2D:** Jelajahi kawasan RWTH Aachen, Pusat Kota & Katedral, Klubraum PPI, Pasar Loak (*Flohmarkt*), dan Rumah Neuefeiend #22 dengan 6 frame animasi jalan ternormalisasi, kamera halus, serta *proximity trigger* `[E]` / `[F]`.
- **5 Mini-Game Distrik, 2 Toko & Kalibrasi Retakan Bab 8:**
  - *Uji Terowongan Angin* (stabilisasi sayap *airfoil* secara *real-time*)
  - *Kerja Gambar Teknis* (honor `+12 DM`, `+1 Ilmu`)
  - *Pasar Loak & Tawar Harga* (negosiasi diskon `-2 DM`)
  - *Toko Roti & Pasar* (pemulihan stamina *Health*)
  - *Rutinitas Istirahat Rumah #22* (pemulihan & pergantian hari)
  - *Kalibrasi Retakan Sayap* (klimaks STEM Bab 8)
- **Siklus Hari & Waktu Khusus Aksi:** Pindah distrik, berjalan, observasi, dan belanja tidak memotong waktu (`0` waktu); slot `Pagi → Siang → Sore → Malam` hanya maju saat menyelesaikan aktivitas utama.
- **Double-Guard Status Sakit Bab 10:** Pemeriksaan berlapis (`isPlayerSick` & `canShowSickLetter`, ambang `Health ≤ 25`) memastikan pemain sehat selalu masuk ke jalur aman (`bab10_safe`) tanpa *false-trigger* Rumah Sakit/Surat Sakit.
- **Simpan & Muat Multi-Slot (`native <dialog>`):** Mendukung `Auto-Save` otomatis dan `Slot 1–3` manual di `LocalStorage` dengan validasi kompatibilitas `normalizeLoadedState()`.
- **Jurnal Blueprint (18+4 Entri) & 5 Variasi Akhir Cerita Puitis:**
  1. *Langit yang Menjawab Janji* (`TRUE`)
  2. *Semangat Pantang Menyerah* (`BEST`)
  3. *Lentera di Tengah Musim Dingin* (`GOOD`)
  4. *Jejak Sunyi di Perantauan* (`NEUTRAL`)
  5. *Mimpi yang Terlepas* (`BAD`)
- **Audio Prosedural (`Web Audio API`):** Sintesis musik latar atmosferik per bab dan efek suara tanpa membebani ukuran unduhan dengan file MP3 besar, lengkap dengan tombol mute/unmute di HUD.
- **Responsif Desktop & Mobile + Aksesibilitas:** Teruji tanpa *overflow* pada `1280×720` dan `390×844` serta mendukung `prefers-reduced-motion`.

---

## Teknologi yang Digunakan

| Lapisan | Teknologi |
| :--- | :--- |
| **Frontend & UI** | React 19, TypeScript 5, Vite 6, CSS Editorial Responsif, Native HTML `<dialog>` |
| **Kanvas & Visual Novel** | `@drincs/pixi-vn`, PixiJS, WebP Full HD 1080p |
| **Engine Domain** | Pure TypeScript (`src/engine/gameRules.ts`) |
| **Audio** | Web Audio API Prosedural (`src/engine/audioService.ts`) |
| **Penyimpanan Klien** | Browser `LocalStorage` (Multi-Slot Save & Koleksi 5 Ending) |
| **Pengujian (QA)** | Vitest (`9/9 PASS`), Playwright Chromium (Desktop & Mobile), TypeScript Strict Check |
| **Deployment Produksi** | Cloudflare Workers Static Assets (`wrangler.jsonc`) |

---

## Arsitektur dan Struktur Proyek

```text
hello-mr-crack/
├── public/assets/
│   ├── bg/                     # 26 latar Full HD 1080p WebP
│   ├── char/                   # 25+ potret karakter & NPC RGBA bersih
│   ├── walk/                   # 6 frame animasi jalan ternormalisasi (455x802)
│   └── world/                  # Peta Stadt Aachen 1950s & 6 aset gedung distrik
├── src/
│   ├── App.tsx                 # Orkestrator state, preload latar, routing & guard
│   ├── components/
│   │   ├── StageCanvas.tsx     # Panggung visual novel & dissolve 950ms pre-decoded
│   │   ├── AachenMapView.tsx   # Peta kota 5 distrik, smooth camera & proximity [E]/[F]
│   │   ├── DistrictMinigames.tsx # 5 mini-game distrik & 2 toko interaktif
│   │   ├── CrackMinigameView.tsx # Mini-game Kalibrasi Retakan Bab 8
│   │   ├── SaveLoadModal.tsx   # Modal Multi-Slot Save/Load berbasis native <dialog>
│   │   ├── JournalModal.tsx    # Katalog 18+4 Jurnal Blueprint sejarah
│   │   ├── EndingsAndCredits.tsx # Layar 5 Akhir Cerita Puitis & koleksi permanen
│   │   └── TransitionController.tsx # Transisi adaptif non-hitam & pita lokasi/jam
│   ├── data/
│   │   ├── story.json          # 35 adegan cerita (Prolog–Epilog)
│   │   ├── journal.json        # 22 entri catatan sejarah & dirgantara
│   │   ├── aachenWorldConfig.ts # Konfigurasi koordinat 5 distrik & hotspot gedung
│   │   └── sceneTransitions.ts # Konfigurasi transisi latar & pita lokasi
│   ├── engine/
│   │   ├── assetRegistry.ts    # Registrasi aset WebP 1080p & cache-busting
│   │   ├── gameRules.ts        # Fungsi domain murni (stat, guard sakit, waktu, ending, save)
│   │   ├── audioService.ts     # Sintesis BGM & SFX Web Audio API
│   │   └── pixiStage.ts        # Inisialisasi kanvas Pixi'VN & PixiJS
│   └── tests/
│       └── gameRules.test.ts   # 9 automated unit test Vitest
├── docs/screenshots/           # Dokumentasi pratinjau aplikasi
├── wrangler.jsonc              # Konfigurasi deployment Cloudflare Workers
└── package.json
```

---

## Cara Menjalankan Secara Lokal

### Prasyarat
- **Node.js** versi `18+` (disarankan `20 LTS` atau terbaru)
- **npm** versi `9+`

### Instalasi & Pengembangan

```bash
# 1. Clone repositori
git clone https://github.com/anwarrohmadi2006/hello-mr-crack.git
cd hello-mr-crack

# 2. Pasang dependensi
npm install

# 3. Jalankan server pengembangan lokal (http://localhost:5173)
npm run dev
```

### Pengujian, Build Produksi & Deployment

```bash
# Jalankan automated unit test (Vitest)
npm test

# Validasi TypeScript & build produksi (output ke dist/)
npm run build

# Pratinjau build produksi secara lokal
npm run preview

# Deploy permanen ke Cloudflare Workers Static Assets
npx wrangler deploy
```

---

## Pengujian dan Quality Assurance

Aplikasi diverifikasi dengan tiga lapisan pengujian sesuai standar Rekayasa Perangkat Lunak:

- **Black Box Testing:** `32/32` skenario fungsional (`BB-01`–`BB-32`) berstatus **PASS** pada peramban Chromium desktop (`1280×720`) & mobile (`390×844`) — mencakup input valid, *negative case*, dan *boundary value*.
- **White Box Testing & Cyclomatic Complexity:** Analisis Flowgraph McCabe (`V(G) = E − N + 2 = P + 1`) pada 7 fungsi domain inti di `src/engine/gameRules.ts` (termasuk `evaluateEnding()` dengan `N = 11, E = 14, P = 4, V(G) = 5`) dengan `18/18` jalur independen (`WB-01`–`WB-18`) berstatus **PASS**.
- **Automated Testing:** `9/9` unit test Vitest lulus (`< 2 detik`), `npx tsc --noEmit` (`0` error), serta audit Playwright (`0` *console error*, `0` *broken image*, `0` *horizontal overflow*).

---

## Tim Pengembang — Kelompok 5

Program Studi Informatika · Mata Kuliah Rekayasa Perangkat Lunak (2026)

| No | Nama Lengkap | NIM | Peran Utama |
| :-: | :--- | :---: | :--- |
| 1 | **Sandy Fredella Elvaretta** | `247411022` | Project Lead |
| 2 | **Muhammad Thoriq Yusron M** | `247411016` | Desain Sistem, Pemodelan UML & Struktur Data |
| 3 | **Ahmad Ruhayani Azis** | `247411018` | Penulis Cerita, Desain Mekanisme & Balancing |
| 4 | **Muhammad Diego Romadhona** | `247411006` | Desain Karakter 2D, Ilustrasi Cat Air & UI |
| 5 | **Anwar Rohmadi** | `247411026` | Pengembangan Kode (Frontend, Engine, Audio & Deployment) |

---

## Tautan Penting & Kontak

- **Live Game (24/7):** https://hello-mr-crack.anwarrohmadi111.workers.dev
- **Repositori GitHub:** https://github.com/anwarrohmadi2006/hello-mr-crack
- **Kontak Teknis:** `anwarrohmadi111@gmail.com`

---

<div align="center">
  <sub>Dibuat dengan ketekunan oleh <strong>Kelompok 5 RPL 2026</strong> · <em>"Cinta, ilmu, dan tubuh yang dijaga dengan bijak adalah tiga sayap yang membuat mimpi tak pernah jatuh."</em></sub>
</div>
