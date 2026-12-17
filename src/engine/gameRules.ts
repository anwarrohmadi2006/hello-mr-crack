import type {
  ChoiceOption,
  EffectPayload,
  EndingId,
  GameState,
  StatDelta,
  StepCondition,
  TimeSlot,
} from "./types";

export const TIME_SLOTS: readonly TimeSlot[] = ["Pagi", "Siang", "Sore", "Malam"] as const;

export type SaveSlotId = "auto" | "slot1" | "slot2" | "slot3";

export interface SaveSlotRecord {
  slotId: SaveSlotId;
  label: string;
  chapterLabel: string;
  savedAt: string;
  health: number;
  dm: number;
  day: number;
  timeSlot: TimeSlot;
  journalsCount: number;
  state: GameState;
}

export const GAME_CONFIG = {
  STATE_VERSION: 1,
  SAVE_KEY: "hello_mr_crack_save_v1",
  SAVE_SLOTS_KEY: "hello_mr_crack_save_slots_v1",
  ENDINGS_KEY: "hello_mr_crack_endings_v1",
  INITIAL_HEALTH: 70,
  MIN_HEALTH: 0,
  MAX_HEALTH: 100,
  CRITICAL_HEALTH: 25,
  HOSPITAL_RESET_HEALTH: 50,
  HOSPITAL_COST_DM: 10,
  INITIAL_DM: 60,
  COLD_PENALTY_DM_THRESHOLD: 10,
  COLD_PENALTY_HEALTH: -6,
  MAP_MIN_VISITS: 3,
  MINIGAME_HOLD_SECONDS: 3.0,
  MINIGAME_TARGET_FREQ: 64,
  MINIGAME_TARGET_AMP: 42,
  MINIGAME_BASE_TOLERANCE: 9,
  MINIGAME_ILMU_BONUS_TOLERANCE: 13,
  MINIGAME_HINT_ATTEMPT: 4,
  MINIGAME_ILMU_HINT_ATTEMPT: 3,
} as const;

export function createInitialState(): GameState {
  return {
    version: GAME_CONFIG.STATE_VERSION,
    screen: "title",
    currentSceneId: "prolog",
    stepIndex: 0,
    returnPoint: null,
    health: GAME_CONFIG.INITIAL_HEALTH,
    isSick: false,
    dm: GAME_CONFIG.INITIAL_DM,
    day: 1,
    timeSlot: "Pagi",
    visi: 0,
    ilmu: 0,
    kerasKepala: 0,
    rs: 0,
    flags: {
      janjiSurat: false,
      kalungDigadai: false,
      utangKengKie: false,
      selimutWol: false,
      mamiCemas: false,
      suratJalurB: false,
      istirahatBab10: false,
      hospitalBeforeBab10: false,
    },
    kalibrasi: "belum",
    calibrationAttempts: 0,
    mapVisited: [],
    completedMinigames: [],
    observedSpots: [],
    unlockedJournals: [],
    activeEnding: null,
    activeBg: "bg01_bandara_kemayoran",
    activeFilter: "none",
    activeSprites: ["mami", "sri", "fanny", "rudy_kasual"],
    activeBgm: "piano_soft",
    backlog: [],
  };
}

export function clampHealth(v: number): number {
  return Math.max(GAME_CONFIG.MIN_HEALTH, Math.min(GAME_CONFIG.MAX_HEALTH, Math.round(v)));
}

export function clampDm(v: number): number {
  return Math.max(0, Math.round(v));
}

export function canAffordChoice(
  state: GameState,
  option: ChoiceOption
): { allowed: boolean; reason?: string } {
  const cost = option.costDm ?? 0;
  if (cost > 0 && state.dm < cost) {
    return { allowed: false, reason: "DM Kurang" };
  }
  return { allowed: true };
}

export function matchesCondition(state: GameState, cond?: StepCondition): boolean {
  if (!cond) return true;
  if (cond.flag !== undefined) {
    const val = state.flags[cond.flag];
    if (val !== (cond.equals ?? true)) return false;
  }
  if (cond.kalibrasi !== undefined && state.kalibrasi !== cond.kalibrasi) {
    return false;
  }
  return true;
}

export function applyEffects(
  state: GameState,
  effects?: EffectPayload
): { state: GameState; deltas: StatDelta[]; newlyUnlockedJournal?: string } {
  if (!effects) return { state, deltas: [] };

  const deltas: StatDelta[] = [];
  let health = state.health;
  let dm = state.dm;
  let visi = state.visi;
  let ilmu = state.ilmu;
  let kerasKepala = state.kerasKepala;
  let rs = state.rs;
  const flags = { ...state.flags, ...(effects.flags ?? {}) };
  let unlockedJournals = state.unlockedJournals;
  let newlyUnlockedJournal: string | undefined;

  if (effects.setHealth !== undefined) {
    const prev = health;
    health = clampHealth(effects.setHealth);
    const diff = health - prev;
    if (diff !== 0) {
      deltas.push({
        label: `Health ${diff > 0 ? `+${diff}` : diff}`,
        positive: diff > 0,
      });
    }
  } else if (effects.health !== undefined && effects.health !== 0) {
    let deltaH = effects.health;
    // Review improvement: selimutWol halves cold/late-night health penalties
    if (effects.coldSensitive && deltaH < 0 && flags.selimutWol) {
      deltaH = Math.ceil(deltaH / 2);
      deltas.push({ label: "Selimut Wol melindungi!", positive: true });
    }
    health = clampHealth(health + deltaH);
    deltas.push({
      label: `Health ${deltaH > 0 ? `+${deltaH}` : deltaH}`,
      positive: deltaH > 0,
    });
  }

  if (effects.dm !== undefined && effects.dm !== 0) {
    dm = clampDm(dm + effects.dm);
    deltas.push({
      label: `${effects.dm > 0 ? `+${effects.dm}` : effects.dm} DM`,
      positive: effects.dm > 0,
    });
  }

  if (effects.visi !== undefined && effects.visi !== 0) {
    visi = Math.max(0, visi + effects.visi);
    deltas.push({
      label: `Visi ${effects.visi > 0 ? `+${effects.visi}` : effects.visi}`,
      positive: effects.visi > 0,
    });
  }

  if (effects.ilmu !== undefined && effects.ilmu !== 0) {
    ilmu += effects.ilmu;
    deltas.push({
      label: `Ilmu +${effects.ilmu}`,
      positive: true,
    });
  }

  if (effects.kerasKepala !== undefined && effects.kerasKepala !== 0) {
    kerasKepala += effects.kerasKepala;
  }

  if (effects.rs !== undefined && effects.rs !== 0) {
    rs += effects.rs;
  }

  if (effects.unlockJournal && !unlockedJournals.includes(effects.unlockJournal)) {
    unlockedJournals = [...unlockedJournals, effects.unlockJournal];
    newlyUnlockedJournal = effects.unlockJournal;
  }

  const isSick = health <= GAME_CONFIG.CRITICAL_HEALTH;

  return {
    state: {
      ...state,
      health,
      isSick,
      dm,
      visi,
      ilmu,
      kerasKepala,
      rs,
      flags,
      unlockedJournals,
    },
    deltas,
    newlyUnlockedJournal,
  };
}

export function shouldTriggerHospital(state: GameState, chapterId: string): boolean {
  if (chapterId === "bab10" || chapterId === "h1" || chapterId === "epilog") {
    return false;
  }
  return state.health <= GAME_CONFIG.CRITICAL_HEALTH;
}

/**
 * Bab 10.2 (Hospital Event 1959) should ONLY trigger if Health is at or below
 * the critical safe threshold (<= 25). If Health is above the safe limit,
 * Rudy recovers via rest and writes Sumpah Habibie without entering the hospital.
 */
export function shouldEnterBab10Hospital(state: GameState): boolean {
  return isPlayerSick(state);
}

/**
 * Strict guard for sick status & B.J. Habibie's sick-bed letter (Sumpah Habibie).
 * Never returns true when Habibie is healthy/normal (health > CRITICAL_HEALTH).
 */
export function isPlayerSick(state: GameState): boolean {
  return state.health <= GAME_CONFIG.CRITICAL_HEALTH;
}

export function canShowSickLetter(state: GameState): boolean {
  return Boolean(state.isSick) && state.health <= GAME_CONFIG.CRITICAL_HEALTH;
}

export function countMainJournals(unlockedJournals: string[]): number {
  return unlockedJournals.filter((id) => id.startsWith("j")).length;
}

export function evaluateEnding(state: GameState): EndingId {
  const mainJournalCount = countMainJournals(state.unlockedJournals);
  const kalibrasiSukses =
    state.kalibrasi === "sukses_presisi" || state.kalibrasi === "sukses_cukup";

  // 1. Mimpi yang Terlepas (collapsed health / repeated hospitalization)
  if (
    state.health < 30 ||
    state.rs >= 2 ||
    (state.isSick && state.kalibrasi === "belum")
  ) {
    return "BAD";
  }

  // 2. Langit yang Menjawab Janji (highest mastery + health + precision calibration)
  if (
    state.health >= 60 &&
    state.visi >= 6 &&
    state.ilmu >= 3 &&
    state.kalibrasi === "sukses_presisi" &&
    mainJournalCount >= 10
  ) {
    return "TRUE";
  }

  // 3. Semangat Pantang Menyerah (strong vision + successful calibration + steady health)
  if (
    state.health >= 50 &&
    state.visi >= 5 &&
    kalibrasiSukses &&
    mainJournalCount >= 7
  ) {
    return "BEST";
  }

  // 4. Lentera di Tengah Musim Dingin (balanced health & meaningful reflection)
  if (state.health >= 45 && (state.visi >= 3 || mainJournalCount >= 5)) {
    return "GOOD";
  }

  // 5. Jejak Sunyi di Perantauan (quiet survival without major milestones)
  return "NEUTRAL";
}

export function loadUnlockedEndings(): EndingId[] {
  try {
    const raw = localStorage.getItem(GAME_CONFIG.ENDINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as EndingId[]) : [];
  } catch {
    return [];
  }
}

export function recordUnlockedEnding(endingId: EndingId): EndingId[] {
  const current = loadUnlockedEndings();
  if (current.includes(endingId)) return current;
  const next = [...current, endingId];
  try {
    localStorage.setItem(GAME_CONFIG.ENDINGS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function getCrackMinigameParams(ilmu: number) {
  const hasIlmuBonus = ilmu >= 2;
  return {
    targetFreq: GAME_CONFIG.MINIGAME_TARGET_FREQ,
    targetAmp: GAME_CONFIG.MINIGAME_TARGET_AMP,
    tolerance: hasIlmuBonus
      ? GAME_CONFIG.MINIGAME_ILMU_BONUS_TOLERANCE
      : GAME_CONFIG.MINIGAME_BASE_TOLERANCE,
    hintStartAttempt: hasIlmuBonus
      ? GAME_CONFIG.MINIGAME_ILMU_HINT_ATTEMPT
      : GAME_CONFIG.MINIGAME_HINT_ATTEMPT,
    holdSeconds: GAME_CONFIG.MINIGAME_HOLD_SECONDS,
    hasIlmuBonus,
  };
}

export function saveGameState(state: GameState): void {
  try {
    localStorage.setItem(GAME_CONFIG.SAVE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function advanceTimeSlot(state: GameState, steps = 1): GameState {
  const currIdx = TIME_SLOTS.indexOf(state.timeSlot ?? "Pagi");
  const total = Math.max(0, currIdx) + steps;
  const nextDay = (state.day ?? 1) + Math.floor(total / TIME_SLOTS.length);
  const nextSlot = TIME_SLOTS[total % TIME_SLOTS.length];
  return {
    ...state,
    day: nextDay,
    timeSlot: nextSlot,
  };
}

export function sleepToNextMorning(state: GameState): GameState {
  return {
    ...state,
    day: (state.day ?? 1) + 1,
    timeSlot: "Pagi",
  };
}

export function normalizeLoadedState(parsed: GameState): GameState {
  return {
    ...parsed,
    isSick: parsed.health <= GAME_CONFIG.CRITICAL_HEALTH,
    day: typeof parsed.day === "number" && parsed.day >= 1 ? parsed.day : 1,
    timeSlot: TIME_SLOTS.includes(parsed.timeSlot) ? parsed.timeSlot : "Pagi",
    completedMinigames: Array.isArray(parsed.completedMinigames)
      ? parsed.completedMinigames
      : [],
    observedSpots: Array.isArray(parsed.observedSpots)
      ? parsed.observedSpots
      : [],
  };
}

export function loadGameState(): GameState | null {
  try {
    const raw = localStorage.getItem(GAME_CONFIG.SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    if (!parsed || parsed.version !== GAME_CONFIG.STATE_VERSION) return null;
    return normalizeLoadedState(parsed);
  } catch {
    return null;
  }
}

export function listSaveSlots(): Record<SaveSlotId, SaveSlotRecord | null> {
  const empty: Record<SaveSlotId, SaveSlotRecord | null> = {
    auto: null,
    slot1: null,
    slot2: null,
    slot3: null,
  };
  try {
    const raw = localStorage.getItem(GAME_CONFIG.SAVE_SLOTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<
        Record<SaveSlotId, SaveSlotRecord | null>
      >;
      for (const id of ["auto", "slot1", "slot2", "slot3"] as SaveSlotId[]) {
        const rec = parsed[id];
        if (rec && rec.state && rec.state.version === GAME_CONFIG.STATE_VERSION) {
          empty[id] = { ...rec, state: normalizeLoadedState(rec.state) };
        }
      }
    }
    // Backfill auto slot from legacy single auto-save if needed
    if (!empty.auto) {
      const legacy = loadGameState();
      if (legacy) {
        empty.auto = {
          slotId: "auto",
          label: "Auto-Save",
          chapterLabel: legacy.currentSceneId,
          savedAt: "Tersimpan otomatis",
          health: legacy.health,
          dm: legacy.dm,
          day: legacy.day,
          timeSlot: legacy.timeSlot,
          journalsCount: countMainJournals(legacy.unlockedJournals),
          state: legacy,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return empty;
}

export function saveToSlot(
  slotId: SaveSlotId,
  state: GameState,
  chapterLabel: string
): Record<SaveSlotId, SaveSlotRecord | null> {
  const slots = listSaveSlots();
  const labelMap: Record<SaveSlotId, string> = {
    auto: "Auto-Save",
    slot1: "Slot 1",
    slot2: "Slot 2",
    slot3: "Slot 3",
  };
  const nowStr = new Date().toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
  slots[slotId] = {
    slotId,
    label: labelMap[slotId],
    chapterLabel,
    savedAt: nowStr,
    health: state.health,
    dm: state.dm,
    day: state.day,
    timeSlot: state.timeSlot,
    journalsCount: countMainJournals(state.unlockedJournals),
    state,
  };
  try {
    localStorage.setItem(GAME_CONFIG.SAVE_SLOTS_KEY, JSON.stringify(slots));
    if (slotId === "auto") {
      saveGameState(state);
    }
  } catch {
    // ignore quota errors
  }
  return slots;
}

export function loadFromSlot(slotId: SaveSlotId): GameState | null {
  const slots = listSaveSlots();
  return slots[slotId]?.state ?? null;
}

export function deleteSaveSlot(
  slotId: SaveSlotId
): Record<SaveSlotId, SaveSlotRecord | null> {
  const slots = listSaveSlots();
  slots[slotId] = null;
  try {
    localStorage.setItem(GAME_CONFIG.SAVE_SLOTS_KEY, JSON.stringify(slots));
    if (slotId === "auto") {
      clearSavedGameState();
    }
  } catch {
    // ignore
  }
  return slots;
}

export function clearSavedGameState(): void {
  try {
    localStorage.removeItem(GAME_CONFIG.SAVE_KEY);
  } catch {
    // ignore
  }
}
