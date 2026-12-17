export type CalibrationStatus = "belum" | "sukses_presisi" | "sukses_cukup";
export type EndingId = "TRUE" | "BEST" | "GOOD" | "NEUTRAL" | "BAD";
export type TimeSlot = "Pagi" | "Siang" | "Sore" | "Malam";
export type DistrictMinigameId =
  | "aerodynamics_notes"
  | "flohmarkt_sort"
  | "daily_routine"
  | "bakery_shop"
  | "drafting_job";
export type ScreenMode =
  | "title"
  | "story"
  | "map"
  | "minigame"
  | "sumpah"
  | "ending"
  | "credits";

export interface GameFlags {
  janjiSurat: boolean;
  kalungDigadai: boolean;
  utangKengKie: boolean;
  selimutWol: boolean;
  mamiCemas: boolean;
  suratJalurB: boolean;
  istirahatBab10: boolean;
  hospitalBeforeBab10: boolean;
}

export interface BacklogItem {
  id: string;
  chapterLabel: string;
  speaker?: string;
  text: string;
  kind: "dialogue" | "narration" | "action" | "choice";
}

export interface GameState {
  version: number;
  screen: ScreenMode;
  currentSceneId: string;
  stepIndex: number;
  returnPoint: { sceneId: string; stepIndex: number } | null;

  health: number;
  isSick: boolean;
  dm: number;
  day: number;
  timeSlot: TimeSlot;
  visi: number;
  ilmu: number;
  kerasKepala: number;
  rs: number;

  flags: GameFlags;
  kalibrasi: CalibrationStatus;
  calibrationAttempts: number;
  mapVisited: string[];
  completedMinigames: string[];
  observedSpots: string[];
  unlockedJournals: string[];
  activeEnding: EndingId | null;

  activeBg: string;
  activeFilter: "none" | "sepia" | "cold";
  activeSprites: string[];
  activeBgm: string;
  backlog: BacklogItem[];
}

export interface EffectPayload {
  health?: number;
  setHealth?: number;
  dm?: number;
  visi?: number;
  ilmu?: number;
  kerasKepala?: number;
  rs?: number;
  coldSensitive?: boolean;
  unlockJournal?: string;
  flags?: Partial<GameFlags>;
}

export interface StepCondition {
  flag?: keyof GameFlags;
  equals?: boolean;
  kalibrasi?: CalibrationStatus;
}

export interface ChoiceOption {
  id: string;
  label: string;
  costDm?: number;
  effects?: EffectPayload;
  nextScene?: string;
  reaction?: {
    kind?: "dialogue" | "narration" | "action";
    speaker?: string;
    direction?: string;
    text: string;
  };
}

export interface StepDef {
  type:
    | "line"
    | "choice"
    | "sceneChange"
    | "unlockJournal"
    | "banner"
    | "tutorial"
    | "checkHealth"
    | "coldPenaltyCheck"
    | "applyEffects"
    | "openMap"
    | "returnToMap"
    | "letter"
    | "letterChoice"
    | "minigameCrack"
    | "sumpahHabibie"
    | "returnFromHospital"
    | "evaluateEnding";
  kind?: "dialogue" | "narration" | "action";
  speaker?: string;
  direction?: string;
  text?: string;
  prompt?: string;
  options?: ChoiceOption[];
  bg?: string;
  filter?: "none" | "sepia" | "cold";
  sprites?: string[];
  journalId?: string;
  title?: string;
  subtitle?: string;
  body?: string;
  from?: string;
  to?: string;
  date?: string;
  locationId?: string;
  effects?: EffectPayload;
  condition?: StepCondition;
}

export interface SceneDef {
  id: string;
  chapterId: string;
  chapterLabel: string;
  title: string;
  era: string;
  showTitleCard: boolean;
  bg: string;
  bgm?: string;
  sfx?: string;
  sprites?: string[];
  steps: StepDef[];
  next: string | null;
}

export interface JournalEntry {
  id: string;
  number: number | null;
  title: string;
  chapter: string;
  body: string;
  isBonus: boolean;
}

export interface MapLocation {
  id: string;
  sceneId: string;
  name: string;
  subtitle: string;
  x: number;
  y: number;
}

export interface EndingDef {
  id: EndingId;
  title: string;
  tagline: string;
  bg: string;
  sprites: string[];
  lines: StepDef[];
}

export interface StoryData {
  meta: {
    title: string;
    subtitle: string;
    team: string;
  };
  scenes: Record<string, SceneDef>;
  endings: Record<EndingId, EndingDef>;
  mapLocations: MapLocation[];
  credits: {
    historicalFacts: string[];
    dramatizationNote: string;
    teamMembers: { name: string; nim: string; role: string }[];
  };
}

export interface StatDelta {
  label: string;
  positive: boolean;
}
