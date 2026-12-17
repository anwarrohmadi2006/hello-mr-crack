export interface SpriteAssetInfo {
  id: string;
  displayName: string;
  roleTag: string;
  src: string | null;
  expectedFile: string;
  accentColor: string;
}

export interface BgAssetInfo {
  id: string;
  label: string;
  src: string | null;
  expectedFile: string;
}

export const BG_ASSETS: Record<string, BgAssetInfo> = {
  bg01_bandara_kemayoran: { id: "bg01_bandara_kemayoran", label: "Bandara Kemayoran (1955)", src: "/assets/bg/bg01_bandara_kemayoran.webp?v=6", expectedFile: "bg01_bandara_kemayoran.png" },
  bg02_halaman_parepare: { id: "bg02_halaman_parepare", label: "Halaman Rumah Parepare", src: "/assets/bg/bg02_halaman_parepare_restyle_flat2d.webp?v=6", expectedFile: "bg02_halaman_parepare_restyle_flat2d.png" },
  bg03_jalanan_aachen: { id: "bg03_jalanan_aachen", label: "Jalanan Aachen (1955)", src: "/assets/bg/bg03_jalanan_aachen.webp?v=6", expectedFile: "bg03_jalanan_aachen.png" },
  bg04_ruang_tamu_neufeiend: { id: "bg04_ruang_tamu_neufeiend", label: "Ruang Tamu Keluarga Neuefeiend", src: "/assets/bg/bg04_ruang_tamu_neufeiend.webp?v=6", expectedFile: "bg04_ruang_tamu_neufeiend.png" },
  bg05_mensa_academia: { id: "bg05_mensa_academia", label: "Mensa Academia", src: "/assets/bg/bg05_mensa_academia.webp?v=6", expectedFile: "bg05_mensa_academia.png" },
  bg06_aula_bonn: { id: "bg06_aula_bonn", label: "Aula Mahasiswa Bonn", src: "/assets/bg/bg06_aula_bonn.webp?v=6", expectedFile: "bg06_aula_bonn.png" },
  bg07_kamar_rudy: { id: "bg07_kamar_rudy", label: "Kamar Indekos Rudy", src: "/assets/bg/bg07_kamar_rudy.webp?v=6", expectedFile: "bg07_kamar_rudy.png" },
  bg08_deutsche_bank: { id: "bg08_deutsche_bank", label: "Deutsche Bank Aachen", src: "/assets/bg/bg08_deutsche_bank.webp?v=6", expectedFile: "bg08_deutsche_bank.png" },
  bg09_ruang_kuliah: { id: "bg09_ruang_kuliah", label: "Ruang Kuliah RWTH Aachen", src: "/assets/bg/bg09_ruang_kuliah.webp?v=6", expectedFile: "bg09_ruang_kuliah.png" },
  bg10_alun_alun_gereja: { id: "bg10_alun_alun_gereja", label: "Alun-alun Menara Gereja", src: "/assets/bg/bg10_alun_alun_gereja.webp?v=6", expectedFile: "bg10_alun_alun_gereja.png" },
  bg11_perpustakaan_kampus: { id: "bg11_perpustakaan_kampus", label: "Perpustakaan Kampus", src: "/assets/bg/bg11_perpustakaan_kampus.webp?v=6", expectedFile: "bg11_perpustakaan_kampus.png" },
  bg12_klubraum_ppi: { id: "bg12_klubraum_ppi", label: "Klubraum PPI Aachen", src: "/assets/bg/bg12_klubraum_ppi.webp?v=6", expectedFile: "bg12_klubraum_ppi.png" },
  bg13_katedral_aachen: { id: "bg13_katedral_aachen", label: "Katedral Aachen (Aachener Dom)", src: "/assets/bg/bg13_katedral_aachen.webp?v=6", expectedFile: "bg13_katedral_aachen.png" },
  bg14_pasar_loak: { id: "bg14_pasar_loak", label: "Pasar Loak Aachen", src: "/assets/bg/bg14_pasar_loak.webp?v=6", expectedFile: "bg14_pasar_loak.png" },
  bg15_lab_aerodinamika: { id: "bg15_lab_aerodinamika", label: "Laboratorium Aerodinamika", src: "/assets/bg/bg15_lab_aerodinamika.webp?v=6", expectedFile: "bg15_lab_aerodinamika.png" },
  bg16_taman_aachen_musim_semi: { id: "bg16_taman_aachen_musim_semi", label: "Taman Aachen Musim Semi", src: "/assets/bg/bg16_taman_aachen_musim_semi.webp?v=6", expectedFile: "bg16_taman_aachen_musim_semi.png" },
  bg17_lorong_kampus: { id: "bg17_lorong_kampus", label: "Lorong Kampus RWTH", src: "/assets/bg/bg17_lorong_kampus.webp?v=6", expectedFile: "bg17_lorong_kampus.png" },
  bg18_dapur_bandung: { id: "bg18_dapur_bandung", label: "Dapur Rumah Bandung", src: "/assets/bg/bg18_dapur_bandung.webp?v=6", expectedFile: "bg18_dapur_bandung.png" },
  bg19_ruang_diskusi: { id: "bg19_ruang_diskusi", label: "Ruang Diskusi Mahasiswa", src: "/assets/bg/bg19_ruang_diskusi.webp?v=6", expectedFile: "bg19_ruang_diskusi.png" },
  bg20_lab_struktur: { id: "bg20_lab_struktur", label: "Laboratorium Struktur", src: "/assets/bg/bg20_lab_struktur.webp?v=6", expectedFile: "bg20_lab_struktur.png" },
  bg21_ruang_rawat_rs: { id: "bg21_ruang_rawat_rs", label: "Ruang Rawat Rumah Sakit", src: "/assets/bg/bg21_ruang_rawat_rs.webp?v=6", expectedFile: "bg21_ruang_rawat_rs.png" },
  bg22_ruangan_dingin: { id: "bg22_ruangan_dingin", label: "Ruang Sunyi Rumah Sakit", src: "/assets/bg/bg22_ruangan_dingin_21x9_flat2d_1080p.webp?v=6", expectedFile: "bg22_ruangan_dingin_21x9_flat2d_1080p.png" },
  bg23_beranda_sanatorium: { id: "bg23_beranda_sanatorium", label: "Beranda Sanatorium Pegunungan", src: "/assets/bg/bg23_beranda_sanatorium.webp?v=6", expectedFile: "bg23_beranda_sanatorium.png" },
  bg24_jalan_jakarta_1962: { id: "bg24_jalan_jakarta_1962", label: "Jalan Jakarta (1962)", src: "/assets/bg/bg24_jalan_jakarta_1962.webp?v=6", expectedFile: "bg24_jalan_jakarta_1962.png" },
  bg25_ruang_tamu_bandung: { id: "bg25_ruang_tamu_bandung", label: "Ruang Tamu Bandung", src: "/assets/bg/bg25_ruang_tamu_bandung.webp?v=6", expectedFile: "bg25_ruang_tamu_bandung.png" },
  bg26_teras_besari_malam: { id: "bg26_teras_besari_malam", label: "Teras Keluarga Besari (Malam Takbiran)", src: "/assets/bg/bg26_teras_besari_malam.webp?v=6", expectedFile: "bg26_teras_besari_malam.png" },
};

export const RUDY_KASUAL_EXPRESSIONS = {
  netral: "/assets/char/kasual/netral.webp?v=5",
  senyum_tipis: "/assets/char/kasual/senyum_tipis.webp?v=5",
  senyum_merem: "/assets/char/kasual/senyum_merem.webp?v=5",
  serius: "/assets/char/kasual/serius.webp?v=5",
  kaget: "/assets/char/kasual/kaget.webp?v=5",
  tutup_mata: "/assets/char/kasual/tutup_mata.webp?v=5",
} as const;

export const RUDY_WINTER_EXPRESSIONS = {
  netral: "/assets/char/winter/netral.webp?v=5",
  senyum_tipis: "/assets/char/winter/senyum_tipis.webp?v=5",
  kaget: "/assets/char/winter/kaget.webp?v=5",
} as const;

export const RUDY_PASIEN_EXPRESSIONS = {
  netral: "/assets/char/pasien/netral.webp?v=5",
  senyum_tipis: "/assets/char/pasien/senyum_tipis.webp?v=5",
  tutup_mata: "/assets/char/pasien/tutup_mata.webp?v=5",
} as const;

export const WALK_FRAMES = {
  kasual: [
    "/assets/walk/kasual/frame_01.webp?v=6",
    "/assets/walk/kasual/frame_02.webp?v=6",
    "/assets/walk/kasual/frame_03.webp?v=6",
    "/assets/walk/kasual/frame_04.webp?v=6",
    "/assets/walk/kasual/frame_05.webp?v=6",
    "/assets/walk/kasual/frame_06.webp?v=6",
  ],
  winter: [
    "/assets/walk/winter/frame_01.webp?v=5",
    "/assets/walk/winter/frame_02.webp?v=5",
    "/assets/walk/winter/frame_03.webp?v=5",
    "/assets/walk/winter/frame_04.webp?v=5",
    "/assets/walk/winter/frame_05.webp?v=5",
    "/assets/walk/winter/frame_06.webp?v=5",
  ],
};

export const SPRITE_ASSETS: Record<string, SpriteAssetInfo> = {
  rudy_kasual: { id: "rudy_kasual", displayName: "Rudy (B.J. Habibie)", roleTag: "Mahasiswa RWTH Aachen", src: RUDY_KASUAL_EXPRESSIONS.netral, expectedFile: "char/kasual/netral.webp", accentColor: "#1E3A5F" },
  rudy_pasien: { id: "rudy_pasien", displayName: "Rudy (Pasien RS)", roleTag: "Pemulihan 1959", src: RUDY_PASIEN_EXPRESSIONS.netral, expectedFile: "char/pasien/netral.webp", accentColor: "#475569" },
  mami: { id: "mami", displayName: "Mami (R.A. Tuti Marini)", roleTag: "Ibunda Rudy", src: "/assets/char/npc/mami.webp?v=7", expectedFile: "char/npc/mami.webp", accentColor: "#7C2D12" },
  keng_kie: { id: "keng_kie", displayName: "Liem Keng Kie", roleTag: "Sahabat di Aachen", src: "/assets/char/npc/keng_kie.webp?v=7", expectedFile: "char/npc/keng_kie.webp", accentColor: "#1D4ED8" },
  frau_neuefeiend: { id: "frau_neuefeiend", displayName: "Frau Neuefeiend", roleTag: "Induk Semang Aachen", src: "/assets/char/npc/frau_neuefeiend.webp?v=7", expectedFile: "char/npc/frau_neuefeiend.webp", accentColor: "#9A3412" },
  prof_berger: { id: "prof_berger", displayName: "Prof. Berger", roleTag: "Dosen Struktur Pesawat", src: "/assets/char/npc/prof_berger.webp?v=7", expectedFile: "char/npc/prof_berger.webp", accentColor: "#334155" },
  dr_aumann: { id: "dr_aumann", displayName: "Dr. Aumann", roleTag: "Dokter Rumah Sakit Aachen", src: "/assets/char/npc/dr_aumann.webp?v=7", expectedFile: "char/npc/dr_aumann.webp", accentColor: "#0F766E" },

  // All 20 newly uploaded NPC illustrations (100% complete!)
  sri: { id: "sri", displayName: "Sri", roleTag: "Adik Rudy", src: "/assets/char/npc/sri.webp?v=7", expectedFile: "char/npc/sri.webp", accentColor: "#9D174D" },
  fanny: { id: "fanny", displayName: "Fanny", roleTag: "Adik Rudy", src: "/assets/char/npc/fanny.webp?v=7", expectedFile: "char/npc/fanny.webp", accentColor: "#B45309" },
  papi: { id: "papi", displayName: "Papi", roleTag: "Kenangan Parepare", src: "/assets/char/npc/papi.webp?v=7", expectedFile: "char/npc/papi.webp", accentColor: "#78350F" },
  rudy_kecil: { id: "rudy_kecil", displayName: "Rudy Kecil", roleTag: "Kenangan Parepare", src: "/assets/char/npc/rudy_kecil.webp?v=7", expectedFile: "char/npc/rudy_kecil.webp", accentColor: "#1E3A5F" },
  herr_neuefeiend: { id: "herr_neuefeiend", displayName: "Herr Neuefeiend", roleTag: "Tuan Rumah Aachen", src: "/assets/char/npc/herr_neuefeiend.webp?v=7", expectedFile: "char/npc/herr_neuefeiend.webp", accentColor: "#57534E" },
  soekarno: { id: "soekarno", displayName: "Bung Karno", roleTag: "Presiden RI · Bonn 1955", src: "/assets/char/npc/soekarno.webp?v=7", expectedFile: "char/npc/soekarno.webp", accentColor: "#991B1B" },
  herr_vogel: { id: "herr_vogel", displayName: "Herr Vogel", roleTag: "Petugas Deutsche Bank", src: "/assets/char/npc/herr_vogel.webp?v=7", expectedFile: "char/npc/herr_vogel.webp", accentColor: "#3F3F46" },
  dieter: { id: "dieter", displayName: "Dieter", roleTag: "Mahasiswa RWTH Aachen", src: "/assets/char/npc/dieter.webp?v=7", expectedFile: "char/npc/dieter.webp", accentColor: "#4B5563" },
  frau_hartmann: { id: "frau_hartmann", displayName: "Frau Hartmann", roleTag: "Penjaga Perpustakaan", src: "/assets/char/npc/frau_hartmann.webp?v=7", expectedFile: "char/npc/frau_hartmann.webp", accentColor: "#6B21A8" },
  bayek: { id: "bayek", displayName: "Bayek", roleTag: "Anggota PPI Aachen", src: "/assets/char/npc/bayek.webp?v=7", expectedFile: "char/npc/bayek.webp", accentColor: "#047857" },
  sjafaril: { id: "sjafaril", displayName: "Sjafaril", roleTag: "Anggota PPI Aachen", src: "/assets/char/npc/sjafaril.webp?v=7", expectedFile: "char/npc/sjafaril.webp", accentColor: "#0369A1" },
  supangkat: { id: "supangkat", displayName: "Supangkat", roleTag: "Sekretaris PPI Aachen", src: "/assets/char/npc/supangkat.webp?v=7", expectedFile: "char/npc/supangkat.webp", accentColor: "#4338CA" },
  pedagang: { id: "pedagang", displayName: "Pedagang Tua", roleTag: "Pasar Loak Aachen", src: "/assets/char/npc/pedagang.webp?v=7", expectedFile: "char/npc/pedagang.webp", accentColor: "#92400E" },
  herr_lenz: { id: "herr_lenz", displayName: "Herr Lenz", roleTag: "Asisten Lab Aerodinamika", src: "/assets/char/npc/herr_lenz.webp?v=7", expectedFile: "char/npc/herr_lenz.webp", accentColor: "#1E40AF" },
  arief: { id: "arief", displayName: "Arief", roleTag: "Mahasiswa Indonesia", src: "/assets/char/npc/arief.webp?v=7", expectedFile: "char/npc/arief.webp", accentColor: "#0F766E" },
  ilona: { id: "ilona", displayName: "Ilona", roleTag: "Kenalan di Aachen", src: "/assets/char/npc/ilona.webp?v=7", expectedFile: "char/npc/ilona.webp", accentColor: "#BE185D" },
  wardiman: { id: "wardiman", displayName: "Wardiman", roleTag: "Panitia Seminar Pembangunan", src: "/assets/char/npc/wardiman.webp?v=7", expectedFile: "char/npc/wardiman.webp", accentColor: "#1D4ED8" },
  perawat: { id: "perawat", displayName: "Perawat", roleTag: "Rumah Sakit Aachen", src: "/assets/char/npc/perawat.webp?v=7", expectedFile: "char/npc/perawat.webp", accentColor: "#0E7490" },
  ainun: { id: "ainun", displayName: "Ainun", roleTag: "Dokter Muda · Bandung 1962", src: "/assets/char/npc/ainun.webp?v=8", expectedFile: "char/npc/ainun.webp", accentColor: "#9D174D" },
  mahasiswa_indonesia: { id: "mahasiswa_indonesia", displayName: "Mahasiswa Indonesia", roleTag: "RWTH Aachen", src: "/assets/char/npc/mahasiswa_indonesia.webp?v=7", expectedFile: "char/npc/mahasiswa_indonesia.webp", accentColor: "#1E3A5F" },
};

export function resolveRudyExpression(
  spriteId: string,
  text?: string,
  direction?: string,
  chapterId?: string,
  bgId?: string
): string {
  const combined = `${direction ?? ""} ${text ?? ""}`.toLowerCase();
  if (spriteId === "rudy_pasien") {
    if (combined.includes("senyum") || combined.includes("lemah")) {
      return RUDY_PASIEN_EXPRESSIONS.senyum_tipis;
    }
    if (combined.includes("lirih") || combined.includes("tidur") || combined.includes("menutup")) {
      return RUDY_PASIEN_EXPRESSIONS.tutup_mata;
    }
    return RUDY_PASIEN_EXPRESSIONS.netral;
  }

  // Winter coat in winter chapters (Bab 3 & Bab 4) or Prolog airport ("jaket tiga lapis"),
  // EXCEPT when Rudy is indoors in his bedroom (bg07_kamar_rudy) where he wears casual sweater!
  const isBedroom = bgId === "bg07_kamar_rudy";
  const isWinterScene =
    !isBedroom &&
    (chapterId === "bab3" ||
      chapterId === "bab4" ||
      (chapterId === "prolog" && bgId === "bg01_bandara_kemayoran"));

  if (isWinterScene) {
    if (combined.includes("kaget") || combined.includes("terengah") || combined.includes("salah!")) {
      return RUDY_WINTER_EXPRESSIONS.kaget;
    }
    if (combined.includes("senyum") || combined.includes("paham") || combined.includes("diterima")) {
      return RUDY_WINTER_EXPRESSIONS.senyum_tipis;
    }
    return RUDY_WINTER_EXPRESSIONS.netral;
  }

  if (combined.includes("tersenyum lebar") || combined.includes("tertawa")) {
    return RUDY_KASUAL_EXPRESSIONS.senyum_merem;
  }
  if (combined.includes("senyum") || combined.includes("paham") || combined.includes("diterima")) {
    return RUDY_KASUAL_EXPRESSIONS.senyum_tipis;
  }
  if (combined.includes("kaget") || combined.includes("terengah") || combined.includes("salah!")) {
    return RUDY_KASUAL_EXPRESSIONS.kaget;
  }
  if (combined.includes("menunduk") || combined.includes("dalam hati") || combined.includes("rindu")) {
    return RUDY_KASUAL_EXPRESSIONS.tutup_mata;
  }
  if (combined.includes("tegas") || combined.includes("struktur") || combined.includes("bangsa") || combined.includes("retakan")) {
    return RUDY_KASUAL_EXPRESSIONS.serius;
  }
  return RUDY_KASUAL_EXPRESSIONS.netral;
}

export function resolveSpeakerSpriteId(speaker?: string, activeSprites: string[] = []): string | null {
  if (!speaker) return null;
  const s = speaker.toLowerCase();
  if (s.includes("rudy kecil")) return "rudy_kecil";
  if (s.includes("rudy")) {
    return activeSprites.includes("rudy_pasien") ? "rudy_pasien" : "rudy_kasual";
  }
  if (s.includes("mami")) return "mami";
  if (s.includes("keng kie")) return "keng_kie";
  if (s.includes("frau neuefeiend")) return "frau_neuefeiend";
  if (s.includes("herr neuefeiend")) return "herr_neuefeiend";
  if (s.includes("prof. berger")) return "prof_berger";
  if (s.includes("dr. aumann")) return "dr_aumann";
  if (s.includes("sri")) return "sri";
  if (s.includes("fanny")) return "fanny";
  if (s.includes("papi")) return "papi";
  if (s.includes("bung karno") || s.includes("soekarno")) return "soekarno";
  if (s.includes("vogel")) return "herr_vogel";
  if (s.includes("dieter")) return "dieter";
  if (s.includes("hartmann")) return "frau_hartmann";
  if (s.includes("bayek")) return "bayek";
  if (s.includes("sjafaril")) return "sjafaril";
  if (s.includes("supangkat")) return "supangkat";
  if (s.includes("pedagang")) return "pedagang";
  if (s.includes("lenz")) return "herr_lenz";
  if (s.includes("arief")) return "arief";
  if (s.includes("ilona")) return "ilona";
  if (s.includes("wardiman")) return "wardiman";
  if (s.includes("perawat")) return "perawat";
  if (s.includes("ainun")) return "ainun";
  if (s.includes("mahasiswa indonesia")) return "mahasiswa_indonesia";
  return null;
}
