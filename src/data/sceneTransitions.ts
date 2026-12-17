export interface SceneTransitionMeta {
  location: string;
  timeLabel: string;
  chapterTag: string;
}

export const SCENE_TRANSITION_META: Record<string, SceneTransitionMeta> = {
  prolog: {
    location: "Bandara Kemayoran, Jakarta",
    timeLabel: "07:15 WIB · 1955",
    chapterTag: "Prolog",
  },
  bab1_1: {
    location: "Jalanan Kota Aachen, Jerman",
    timeLabel: "16:30 CET · Musim Gugur 1955",
    chapterTag: "Bab 1",
  },
  bab1_2: {
    location: "Ruang Tamu Keluarga Neuefeiend",
    timeLabel: "18:10 CET · Aachen 1955",
    chapterTag: "Bab 1",
  },
  bab1_3: {
    location: "Mensa Academia, RWTH Aachen",
    timeLabel: "12:25 CET · Aachen 1955",
    chapterTag: "Bab 1",
  },
  bab2: {
    location: "Aula Mahasiswa, Bonn",
    timeLabel: "14:00 CET · 1955",
    chapterTag: "Bab 2",
  },
  bab2_bonn: {
    location: "Aula Mahasiswa, Bonn",
    timeLabel: "15:10 CET · 1955",
    chapterTag: "Bab 2",
  },
  bab3_1: {
    location: "Kamar Indekos Rudy, Aachen",
    timeLabel: "22:45 CET · Musim Dingin 1955",
    chapterTag: "Bab 3",
  },
  bab3_2: {
    location: "Deutsche Bank, Pusat Kota Aachen",
    timeLabel: "10:20 CET · Musim Dingin 1955",
    chapterTag: "Bab 3",
  },
  bab3_2_kengkie: {
    location: "Kamar Indekos Rudy, Aachen",
    timeLabel: "19:30 CET · Musim Dingin 1955",
    chapterTag: "Bab 3",
  },
  bab4_1: {
    location: "Ruang Kuliah Mekanika, RWTH Aachen",
    timeLabel: "09:15 CET · Awal 1956",
    chapterTag: "Bab 4",
  },
  bab4_2a: {
    location: "Ruang Kuliah Mekanika, RWTH Aachen",
    timeLabel: "09:40 CET · Awal 1956",
    chapterTag: "Bab 4",
  },
  bab4_2b: {
    location: "Ruang Kuliah Mekanika, RWTH Aachen",
    timeLabel: "09:40 CET · Awal 1956",
    chapterTag: "Bab 4",
  },
  bab4_3: {
    location: "Alun-Alun Menara Gereja, Aachen",
    timeLabel: "20:05 CET · Musim Dingin 1956",
    chapterTag: "Bab 4",
  },
  bab5_intro: {
    location: "Jalanan Kota Aachen",
    timeLabel: "08:45 CET · 1956",
    chapterTag: "Bab 5",
  },
  bab5_map: {
    location: "Peta Kota Aachen (Stadt Aachen)",
    timeLabel: "10:00 CET · 1956",
    chapterTag: "Bab 5 · Eksplorasi",
  },
  bab5_loc1: {
    location: "Perpustakaan Kampus RWTH Aachen",
    timeLabel: "11:15 CET · 1956",
    chapterTag: "Bab 5",
  },
  bab5_loc2: {
    location: "Klubraum PPI Aachen",
    timeLabel: "18:30 CET · 1956",
    chapterTag: "Bab 5",
  },
  bab5_loc3: {
    location: "Katedral Aachen (Aachener Dom)",
    timeLabel: "16:50 CET · 1956",
    chapterTag: "Bab 5",
  },
  bab5_loc4: {
    location: "Pasar Loak Aachen (Flohmarkt)",
    timeLabel: "14:15 CET · 1956",
    chapterTag: "Bab 5",
  },
  bab5_loc5: {
    location: "Laboratorium Aerodinamika RWTH",
    timeLabel: "15:20 CET · 1956",
    chapterTag: "Bab 5",
  },
  bab6_1: {
    location: "Taman Kota Aachen (Stadtgarten)",
    timeLabel: "15:40 CET · Musim Semi 1956",
    chapterTag: "Bab 6",
  },
  bab6_2: {
    location: "Kamar Indekos Rudy, Aachen",
    timeLabel: "21:15 CET · 1956",
    chapterTag: "Bab 6",
  },
  bab6_3: {
    location: "Lorong Kampus RWTH Aachen",
    timeLabel: "13:10 CET · 1956",
    chapterTag: "Bab 6",
  },
  bab7_1: {
    location: "Kamar Indekos Rudy, Aachen",
    timeLabel: "23:20 CET · 1956",
    chapterTag: "Bab 7",
  },
  bab7_2: {
    location: "Dapur Rumah Keluarga, Bandung",
    timeLabel: "06:30 WIB · 1956",
    chapterTag: "Bab 7",
  },
  bab8_1: {
    location: "Ruang Diskusi Mahasiswa RWTH",
    timeLabel: "14:30 CET · 1957",
    chapterTag: "Bab 8",
  },
  bab8_2: {
    location: "Laboratorium Struktur Pesawat",
    timeLabel: "16:05 CET · 1958",
    chapterTag: "Bab 8",
  },
  bab9_1: {
    location: "Klubraum PPI Aachen",
    timeLabel: "19:00 CET · 1958",
    chapterTag: "Bab 9",
  },
  bab9_2: {
    location: "Klubraum PPI Aachen",
    timeLabel: "20:45 CET · 1959",
    chapterTag: "Bab 9",
  },
  bab10_1: {
    location: "Kamar Indekos Rudy, Aachen",
    timeLabel: "01:40 CET · 1959",
    chapterTag: "Bab 10",
  },
  bab10_2: {
    location: "Ruang Rawat Rumah Sakit Aachen",
    timeLabel: "03:15 CET · 1959",
    chapterTag: "Bab 10 · Darurat",
  },
  bab10_3: {
    location: "Beranda Sanatorium Pegunungan",
    timeLabel: "08:30 CET · 1959",
    chapterTag: "Bab 10",
  },
  bab10_safe: {
    location: "Kamar Indekos Rudy, Aachen",
    timeLabel: "21:30 CET · 1959",
    chapterTag: "Bab 10",
  },
  h1_hospital: {
    location: "Ruang Rawat Rumah Sakit Aachen",
    timeLabel: "04:10 CET · Perawatan Darurat",
    chapterTag: "Kesehatan Kritis",
  },
  epilog_1: {
    location: "Jalanan Jakarta",
    timeLabel: "10:15 WIB · 1962",
    chapterTag: "Epilog",
  },
  epilog_2: {
    location: "Teras Keluarga Besari, Bandung",
    timeLabel: "19:45 WIB · Malam Takbiran 1962",
    chapterTag: "Epilog",
  },
};

export function getSceneTransitionMeta(
  sceneId: string,
  fallbackTitle?: string,
  fallbackEra?: string
): SceneTransitionMeta {
  if (SCENE_TRANSITION_META[sceneId]) {
    return SCENE_TRANSITION_META[sceneId];
  }
  return {
    location: fallbackTitle ?? "Kota Aachen",
    timeLabel: fallbackEra ?? "1955 – 1962",
    chapterTag: "Hello Mr. Crack",
  };
}
