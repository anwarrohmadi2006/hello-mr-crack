# Daftar Kebutuhan Aset untuk Ilustrator Tim (Hello Mr. Crack)

File ini merangkum status aset di `public/assets/` terhadap 100% isi `Naskah Hello MrCrack.docx`.  
Semua aset cukup disimpan sebagai **PNG transparan (atau latar putih polos)** lalu dikonversi ke `.webp` di `public/assets/` dan didaftarkan di `src/engine/assetRegistry.ts`.

---

## 1. Background (Latar) — 26/26 Utama Sudah Lengkap!
Seluruh 26 latar utama (`bg01` s.d. `bg26`) sudah tersedia dan terpasang di semua 34 adegan.  
**Opsional (jika ingin lebih kaya):**
- `bg27_panorama_aachen.webp` — 1 gambar jalanan Aachen memanjang (mis. 3840×1080) khusus Bab 5 Side-Scrolling (saat ini memakai `bg03_jalanan_aachen` yang di-mirror mulus).
- `bg28_kredit_sepia.webp` — ilustrasi foto sepia Habibie muda khusus Layar Kredit (Scene E.4).

---

## 2. Karakter NPC yang Belum Ada Gambarnya (Urut Berdasarkan Prioritas Kemunculan)

### Prioritas Tinggi (Sering Muncul / Momen Emosional Utama)
1. **`bayek.webp`** — Muncul **4×** (Bab 5 Klubraum PPI, Bab 8.1, Bab 9.1, Bab 10.2 RS)
2. **`dieter.webp`** — Muncul **3×** (Bab 4.1, 4.2A, 4.2B — konflik papan tulis)
3. **`sri.webp`** — Muncul **3×** (Prolog, Bab 7.2 Interlude Bandung, Epilog 1)
4. **`ilona.webp`** — Muncul **2×** (Bab 6.1 Taman Musim Semi, Bab 10.2 RS)
5. **`ainun.webp`** — Muncul **1× + Ending A & C** (Epilog 2 Malam Takbiran)

### Prioritas Menengah (Muncul 2×)
6. **`fanny.webp`** — Muncul **2×** (Prolog, Epilog 1)
7. **`sjafaril.webp`** — Muncul **2×** (Bab 5 Klubraum PPI, Bab 9.1)
8. **`supangkat.webp`** — Muncul **2×** (Bab 5 Klubraum PPI, Bab 9.2)

### Prioritas Rendah (Muncul 1× — Cameo)
9. **`soekarno.webp`** — Bab 2 Pidato di Bonn
10. **`papi.webp`** — Prolog Kilas Balik Parepare
11. **`rudy_kecil.webp`** — Prolog Kilas Balik Parepare
12. **`herr_neuefeiend.webp`** — Bab 1.2 Rumah Neuefeiend
13. **`herr_vogel.webp`** — Bab 3.2 Deutsche Bank
14. **`frau_hartmann.webp`** — Bab 5 Perpustakaan Kampus
15. **`pedagang.webp`** — Bab 5 Pasar Loak
16. **`herr_lenz.webp`** — Bab 5 Lab Aerodinamika
17. **`arief.webp`** — Bab 6.1 Taman Musim Semi
18. **`wardiman.webp`** — Bab 9.2 Panitia Seminar
19. **`perawat.webp`** — Bab 10.2 Ruang Sunyi RS

---

## 3. Karakter yang Sudah Lengkap & Terpasang (7 Set)
- `rudy_kasual` (6 ekspresi: netral, senyum_tipis, senyum_merem, serius, kaget, tutup_mata)
- `rudy_pasien` (3 ekspresi: netral, senyum_tipis, tutup_mata)
- `mami`, `keng_kie`, `frau_neuefeiend`, `prof_berger`, `dr_aumann`
- Animasi jalan 6 frame: `walk/kasual` & `walk/winter`
