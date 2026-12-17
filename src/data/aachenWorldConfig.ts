import type { DistrictMinigameId } from "../engine/types";

/**
 * Declarative World & District Configuration — Aachen 1950s
 * Separates map pins, per-district lighting/color harmonization, building
 * geometry (x, scale, groundY), environmental observation spots, and
 * modular mini-game hooks cleanly from core rendering/input logic.
 */

export interface CityMapConfig {
  title: string;
  subtitle: string;
  mapImage: string;
  pointerImage: string;
  aspectRatio: number;
}

export interface BackdropConfig {
  /** Clean flat watercolor sky gradient per district (no cluttered double-house photo behind buildings!) */
  skyGradient: string;
  /** Subtle distant silhouette horizon tone */
  horizonColor: string;
  /** Shared directional sunlight overlay cast across sky, buildings & player */
  ambientLight: string;
  /** Subtle CSS filter applied to buildings & character for color/contrast harmony */
  spriteHarmonyFilter: string;
  roadColor: string;
  curbColor: string;
}

export interface LocalBuildingEvent {
  title: string;
  badge: string;
  lines: string[];
  quote?: string;
}

export interface ObservationSpot {
  id: string;
  label: string;
  x: number;
  interactRadius: number;
  note: string;
}

export interface BuildingPlacement {
  id: string;
  name: string;
  subtitle: string;
  asset: string;
  x: number;
  height: number;
  scale: number;
  groundYOffset: number;
  interactOffsetX: number;
  interactRadius: number;
  /** Optional per-building color/lighting fine-tune filter */
  lightingFilter?: string;
  /** Links to story.json mapLocations ID (loc1..loc5) */
  storyLocationId?: string;
  /** Optional modular interactive mini-game available at this building */
  minigameId?: DistrictMinigameId;
  minigameLabel?: string;
  /** Optional concise local atmospheric interaction */
  localEvent?: LocalBuildingEvent;
}

export interface DistrictConfig {
  id: string;
  name: string;
  germanSubtitle: string;
  timeOfDay: string;
  description: string;
  pin: {
    xPct: number;
    yPct: number;
  };
  area: {
    worldWidth: number;
    spawnX: number;
    groundY: number;
    playerHeight: number;
    backdrop: BackdropConfig;
  };
  buildings: BuildingPlacement[];
  observations: ObservationSpot[];
}

export interface WorldObjective {
  id: string;
  title: string;
  districtId: string;
  hint: string;
  checkType: "storyLocation" | "minigame" | "observation";
  targetId: string;
}

export const CITY_MAP_CONFIG: CityMapConfig = {
  title: "Stadt Aachen — 1950s",
  subtitle:
    "Jelajahi distrik Aachen secara bebas—pilih kegiatan, mini-game, atau lanjutkan cerita utama kapan saja.",
  mapImage: "/assets/world/map_aachen.webp?v=1",
  pointerImage: "/assets/world/pointer.webp?v=1",
  aspectRatio: 1200 / 1600,
};

export const WORLD_OBJECTIVES: WorldObjective[] = [
  {
    id: "obj_notes",
    title: "Susun Catatan Struktur di RWTH",
    districtId: "rwth",
    hint: "Perpustakaan Kampus · Mini-game Sketsa",
    checkType: "minigame",
    targetId: "aerodynamics_notes",
  },
  {
    id: "obj_flohmarkt",
    title: "Pilah Buku & Barang di Pasar Loak",
    districtId: "outskirts",
    hint: "Pinggiran Aachen · Mini-game Pasar Loak",
    checkType: "minigame",
    targetId: "flohmarkt_sort",
  },
  {
    id: "obj_katedral",
    title: "Refleksi di Katedral Aachen",
    districtId: "center_park",
    hint: "Pusat Kota · Aachener Dom",
    checkType: "storyLocation",
    targetId: "loc3",
  },
  {
    id: "obj_ppi",
    title: "Temui Rekan di Klubraum PPI",
    districtId: "ppi",
    hint: "Sekretariat Pelajar Indonesia",
    checkType: "storyLocation",
    targetId: "loc2",
  },
  {
    id: "obj_drafting",
    title: "Kerja Gambar Teknis di RWTH (+12 DM)",
    districtId: "rwth",
    hint: "Gedung Utama RWTH · Asisten Gambar",
    checkType: "minigame",
    targetId: "drafting_job",
  },
  {
    id: "obj_routine",
    title: "Jaga Stamina di Rumah Neuefeiend",
    districtId: "residential",
    hint: "Residensial #22 · Rutinitas Pemulihan",
    checkType: "minigame",
    targetId: "daily_routine",
  },
];

export const AACHEN_DISTRICTS: DistrictConfig[] = [
  {
    id: "rwth",
    name: "Kawasan RWTH Aachen",
    germanSubtitle: "Perpustakaan & Lab. Aerodinamika",
    timeOfDay: "09:30 CET · Pagi Cerah",
    description:
      "Kompleks teknik RWTH Aachen. Susun catatan struktur sayap di perpustakaan atau kunjungi terowongan angin Herr Lenz.",
    pin: { xPct: 26, yPct: 33 },
    area: {
      worldWidth: 2240,
      spawnX: 310,
      groundY: 112,
      playerHeight: 152,
      backdrop: {
        skyGradient:
          "linear-gradient(180deg, #c8d7e4 0%, #dde6ec 42%, #efe8d8 78%, #e4d8c2 100%)",
        horizonColor: "#c9bea9",
        ambientLight:
          "linear-gradient(115deg, rgba(255, 246, 224, 0.16) 0%, transparent 55%, rgba(28, 38, 56, 0.08) 100%)",
        spriteHarmonyFilter: "saturate(0.95) contrast(0.98)",
        roadColor: "#7e7569",
        curbColor: "#b9afa0",
      },
    },
    buildings: [
      {
        id: "rwth_library",
        name: "Perpustakaan Kampus",
        subtitle: "Frau Hartmann · Catatan & Sketsa Teknis",
        asset: "/assets/world/bldg_perpuskampus.webp?v=1",
        x: 680,
        height: 465,
        scale: 1,
        groundYOffset: -6,
        interactOffsetX: 0,
        interactRadius: 125,
        lightingFilter: "saturate(0.9) brightness(0.98) sepia(0.07)",
        storyLocationId: "loc1",
        minigameId: "aerodynamics_notes",
        minigameLabel: "Susun Sketsa Teknis",
      },
      {
        id: "rwth_aerolab",
        name: "Gedung Utama & Lab. Aerodinamika",
        subtitle: "Terowongan Angin · Herr Lenz",
        asset: "/assets/world/bldg_kampus.webp?v=1",
        x: 1620,
        height: 460,
        scale: 1,
        groundYOffset: -6,
        interactOffsetX: 0,
        interactRadius: 125,
        lightingFilter: "saturate(0.93) brightness(0.98) sepia(0.06)",
        storyLocationId: "loc5",
        minigameId: "drafting_job",
        minigameLabel: "Kerja Gambar Teknis (+12 DM)",
      },
    ],
    observations: [
      {
        id: "obs_rwth_board",
        label: "Papan Pengumuman RWTH",
        x: 1160,
        interactRadius: 85,
        note: "Tertempel jadwal kuliah Konstruksi Pesawat Prof. Berger dan pengumuman ujian Vorexamen semester ini.",
      },
    ],
  },
  {
    id: "center_park",
    name: "Pusat Kota & Katedral",
    germanSubtitle: "Aachener Dom · Bäckerei & Markt",
    timeOfDay: "15:40 CET · Sore Hangat",
    description:
      "Jantung kota tua Aachen tempat menara Katedral menjulang di dekat aroma roti gandum hangat Bäckerei.",
    pin: { xPct: 59, yPct: 54 },
    area: {
      worldWidth: 2120,
      spawnX: 300,
      groundY: 112,
      playerHeight: 152,
      backdrop: {
        skyGradient:
          "linear-gradient(180deg, #d7c7b2 0%, #eadac2 44%, #f4e6ce 78%, #e5d5bc 100%)",
        horizonColor: "#c8b79e",
        ambientLight:
          "linear-gradient(120deg, rgba(255, 232, 188, 0.18) 0%, transparent 58%, rgba(34, 28, 24, 0.09) 100%)",
        spriteHarmonyFilter: "saturate(0.95) contrast(0.98) sepia(0.04)",
        roadColor: "#7d7468",
        curbColor: "#b8ad9d",
      },
    },
    buildings: [
      {
        id: "center_cathedral",
        name: "Katedral Aachen (Aachener Dom)",
        subtitle: "Refleksi di Bawah Menara",
        asset: "/assets/world/bldg_katedral.webp?v=1",
        x: 680,
        height: 555,
        scale: 1,
        groundYOffset: -6,
        interactOffsetX: -55,
        interactRadius: 135,
        lightingFilter: "saturate(0.92) brightness(0.98) sepia(0.09)",
        storyLocationId: "loc3",
      },
      {
        id: "center_bakery",
        name: "Bäckerei & Markt",
        subtitle: "Toko Roti Tradisional Aachen",
        asset: "/assets/world/bldg_toko_roti.webp?v=1",
        x: 1460,
        height: 410,
        scale: 1,
        groundYOffset: -10,
        interactOffsetX: 48,
        interactRadius: 115,
        lightingFilter: "saturate(0.94) contrast(0.98)",
        minigameId: "bakery_shop",
        minigameLabel: "Beli Roti & Sup Hangat",
      },
    ],
    observations: [
      {
        id: "obs_center_bench",
        label: "Bangku Alun-Alun",
        x: 1090,
        interactRadius: 85,
        note: "Dari bangku kayu ini, lonceng Katedral Aachen terdengar jernih menandai pergantian sore.",
      },
    ],
  },
  {
    id: "ppi",
    name: "Klubraum PPI Aachen",
    germanSubtitle: "Sekretariat Pelajar Indonesia",
    timeOfDay: "18:15 CET · Senja",
    description:
      "Ruang berkumpul pelajar Indonesia di Aachen tempat solidaritas, nasi goreng patungan, dan gagasan kebangsaan tumbuh.",
    pin: { xPct: 33, yPct: 67 },
    area: {
      worldWidth: 1520,
      spawnX: 280,
      groundY: 112,
      playerHeight: 152,
      backdrop: {
        skyGradient:
          "linear-gradient(180deg, #b8c2cf 0%, #d8cfc3 46%, #ebd9c4 78%, #d9c8b4 100%)",
        horizonColor: "#bfb29f",
        ambientLight:
          "linear-gradient(115deg, rgba(255, 224, 176, 0.15) 0%, transparent 56%, rgba(28, 34, 48, 0.1) 100%)",
        spriteHarmonyFilter: "saturate(0.94) contrast(0.98)",
        roadColor: "#7e7569",
        curbColor: "#b6ac9c",
      },
    },
    buildings: [
      {
        id: "ppi_clubhouse",
        name: "Klubraum PPI Aachen",
        subtitle: "Solidaritas & Nasi Goreng",
        asset: "/assets/world/bldg_rumah.webp?v=1",
        x: 820,
        height: 415,
        scale: 1,
        groundYOffset: -6,
        interactOffsetX: 0,
        interactRadius: 120,
        lightingFilter: "saturate(0.92) brightness(0.98) sepia(0.06)",
        storyLocationId: "loc2",
      },
    ],
    observations: [
      {
        id: "obs_ppi_notice",
        label: "Papan Jadwal PPI",
        x: 500,
        interactRadius: 85,
        note: "Tercatat agenda diskusi mingguan 'Pembangunan Teknologi Indonesia' dan daftar piket dapur bersama.",
      },
    ],
  },
  {
    id: "outskirts",
    name: "Pinggiran — Toko Loak",
    germanSubtitle: "Trödel & Antik (Flohmarkt)",
    timeOfDay: "14:15 CET · Siang Teduh",
    description:
      "Jalanan batu di tepi kota Aachen dengan kios barang antik tempat buku bekas teknik dan selimut wol bisa dipilah.",
    pin: { xPct: 84, yPct: 30 },
    area: {
      worldWidth: 1580,
      spawnX: 280,
      groundY: 112,
      playerHeight: 152,
      backdrop: {
        skyGradient:
          "linear-gradient(180deg, #ccd7cc 0%, #e1e6d8 44%, #f0ead8 78%, #dfd6c2 100%)",
        horizonColor: "#c0b9a4",
        ambientLight:
          "linear-gradient(115deg, rgba(255, 244, 218, 0.14) 0%, transparent 56%, rgba(36, 32, 24, 0.08) 100%)",
        spriteHarmonyFilter: "saturate(0.94) contrast(0.98)",
        roadColor: "#857c70",
        curbColor: "#bbb09e",
      },
    },
    buildings: [
      {
        id: "outskirts_flohmarkt",
        name: "Trödel & Antik — Pasar Loak",
        subtitle: "Pilah Buku Bekas, Selimut Wol & Petunjuk",
        asset: "/assets/world/bldg_toko_loak.webp?v=1",
        x: 840,
        height: 425,
        scale: 1,
        groundYOffset: -10,
        interactOffsetX: 0,
        interactRadius: 125,
        lightingFilter: "saturate(0.92) brightness(0.97) sepia(0.08)",
        storyLocationId: "loc4",
        minigameId: "flohmarkt_sort",
        minigameLabel: "Pilah Barang Antik",
      },
    ],
    observations: [
      {
        id: "obs_outskirts_cart",
        label: "Gerobak Kayu Tua",
        x: 470,
        interactRadius: 85,
        note: "Tumpukan buku teknik berbahasa Jerman yang diikat tali rami menunggu pembeli yang teliti.",
      },
    ],
  },
  {
    id: "residential",
    name: "Kawasan Rumah Tinggal",
    germanSubtitle: "Indekos Keluarga Neuefeiend #22",
    timeOfDay: "20:00 CET · Malam Tenang",
    description:
      "Rumah indekos Rudy bersama keluarga Neuefeiend. Jalankan rutinitas pemulihan untuk menjaga stamina tetap di atas batas aman.",
    pin: { xPct: 64, yPct: 85 },
    area: {
      worldWidth: 1520,
      spawnX: 280,
      groundY: 112,
      playerHeight: 152,
      backdrop: {
        skyGradient:
          "linear-gradient(180deg, #98a8bc 0%, #c6c7cd 42%, #e4d6c4 78%, #d4c4b0 100%)",
        horizonColor: "#b4a898",
        ambientLight:
          "linear-gradient(115deg, rgba(255, 232, 192, 0.14) 0%, transparent 56%, rgba(28, 34, 48, 0.12) 100%)",
        spriteHarmonyFilter: "saturate(0.94) contrast(0.98)",
        roadColor: "#7e7569",
        curbColor: "#b4aa9a",
      },
    },
    buildings: [
      {
        id: "residential_home",
        name: "Rumah Keluarga Neuefeiend #22",
        subtitle: "Rutinitas Harian & Pemulihan Stamina",
        asset: "/assets/world/bldg_rumah.webp?v=1",
        x: 820,
        height: 415,
        scale: 1,
        groundYOffset: -6,
        interactOffsetX: 0,
        interactRadius: 120,
        lightingFilter: "saturate(0.92) brightness(0.98) sepia(0.06)",
        minigameId: "daily_routine",
        minigameLabel: "Rutinitas & Istirahat",
      },
    ],
    observations: [
      {
        id: "obs_home_mailbox",
        label: "Kotak Surat #22",
        x: 500,
        interactRadius: 85,
        note: "Surat dari Mami di Bandung biasanya tiba di kotak ini setiap awal bulan—penghangat paling ampuh di Aachen.",
      },
    ],
  },
];

export function findDistrictByStoryLocation(
  locationId: string
): DistrictConfig | undefined {
  return AACHEN_DISTRICTS.find((d) =>
    d.buildings.some((b) => b.storyLocationId === locationId)
  );
}
