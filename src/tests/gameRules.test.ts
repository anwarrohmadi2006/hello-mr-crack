import { describe, expect, it } from "vitest";
import {
  GAME_CONFIG,
  advanceTimeSlot,
  applyEffects,
  canAffordChoice,
  canShowSickLetter,
  createInitialState,
  evaluateEnding,
  getCrackMinigameParams,
  isPlayerSick,
  shouldEnterBab10Hospital,
  shouldTriggerHospital,
  sleepToNextMorning,
} from "../engine/gameRules";

describe("Hello Mr. Crack — Domain Rules Seam", () => {
  it("initializes with Health 70, DM 60, and 0 journals", () => {
    const s = createInitialState();
    expect(s.health).toBe(70);
    expect(s.dm).toBe(60);
    expect(s.unlockedJournals).toHaveLength(0);
    expect(s.kalibrasi).toBe("belum");
  });

  it("disables paid choices with 'DM Kurang' when DM is insufficient", () => {
    const s = { ...createInitialState(), dm: 2 };
    expect(canAffordChoice(s, { id: "mensa", label: "Mensa", costDm: 3 })).toEqual({
      allowed: false,
      reason: "DM Kurang",
    });
    expect(canAffordChoice(s, { id: "roti", label: "Roti", costDm: 1 })).toEqual({
      allowed: true,
    });
  });

  it("clamps Health to 0..100 and DM to >= 0", () => {
    const s = createInitialState();
    const high = applyEffects(s, { health: 999, dm: -500 });
    expect(high.state.health).toBe(100);
    expect(high.state.dm).toBe(0);
  });

  it("applies selimutWol protection to halve cold/fatigue health penalties", () => {
    const s = {
      ...createInitialState(),
      health: 60,
      flags: { ...createInitialState().flags, selimutWol: true },
    };
    const res = applyEffects(s, { health: -15, coldSensitive: true });
    expect(res.state.health).toBe(53); // -15 halved -> -7
  });

  it("triggers Hospital Event H-1 when Health <= 25 before Bab 10", () => {
    const s = { ...createInitialState(), health: GAME_CONFIG.CRITICAL_HEALTH };
    expect(shouldTriggerHospital(s, "bab3")).toBe(true);
    expect(shouldTriggerHospital(s, "bab10")).toBe(false);
    expect(shouldTriggerHospital(s, "h1")).toBe(false);
    expect(shouldTriggerHospital({ ...s, health: 26 }, "bab3")).toBe(false);
  });

  it("only enters Bab 10 hospital scene & shows sick letter when Health <= 25 and cleanly resets on recovery", () => {
    const safeState = { ...createInitialState(), health: 26, isSick: false };
    const criticalState = applyEffects(createInitialState(), { setHealth: 25 }).state;
    expect(shouldEnterBab10Hospital(safeState)).toBe(false);
    expect(canShowSickLetter(safeState)).toBe(false);
    expect(isPlayerSick(criticalState)).toBe(true);
    expect(canShowSickLetter(criticalState)).toBe(true);
    expect(shouldEnterBab10Hospital(criticalState)).toBe(true);

    // Recovery resets isSick cleanly so sick letter never stays active
    const recovered = applyEffects(criticalState, { health: 20 }).state;
    expect(recovered.health).toBe(45);
    expect(recovered.isSick).toBe(false);
    expect(canShowSickLetter(recovered)).toBe(false);
  });

  it("grants ilmu >= 2 bonus in Crack Analysis Calibration minigame", () => {
    const base = getCrackMinigameParams(0);
    const boosted = getCrackMinigameParams(2);
    expect(base.hintStartAttempt).toBe(4);
    expect(boosted.hintStartAttempt).toBe(3);
    expect(boosted.tolerance).toBeGreaterThan(base.tolerance);
  });

  it("evaluates all 5 Poetic Endings (TRUE, BEST, GOOD, NEUTRAL, BAD) cleanly", () => {
    const j10 = Array.from({ length: 10 }, (_, i) => `j${String(i + 1).padStart(2, "0")}`);
    const j7 = j10.slice(0, 7);
    const j5 = j10.slice(0, 5);

    const endTrue = {
      ...createInitialState(),
      health: 68,
      visi: 6,
      ilmu: 3,
      kalibrasi: "sukses_presisi" as const,
      unlockedJournals: j10,
    };
    expect(evaluateEnding(endTrue)).toBe("TRUE");

    const endBest = {
      ...createInitialState(),
      health: 55,
      visi: 5,
      ilmu: 1,
      kalibrasi: "sukses_cukup" as const,
      unlockedJournals: j7,
    };
    expect(evaluateEnding(endBest)).toBe("BEST");

    const endGood = {
      ...createInitialState(),
      health: 50,
      visi: 3,
      kalibrasi: "belum" as const,
      unlockedJournals: j5,
    };
    expect(evaluateEnding(endGood)).toBe("GOOD");

    const endNeutral = {
      ...createInitialState(),
      health: 40,
      visi: 1,
      rs: 0,
      unlockedJournals: ["j01", "j02"],
    };
    expect(evaluateEnding(endNeutral)).toBe("NEUTRAL");

    const endBad = {
      ...createInitialState(),
      health: 22,
      isSick: true,
      visi: 2,
      rs: 2,
      unlockedJournals: ["j01"],
    };
    expect(evaluateEnding(endBad)).toBe("BAD");
  });

  it("advances Day & TimeSlot cleanly on actions and sleep without affecting exploration", () => {
    const s1 = createInitialState();
    expect(s1.day).toBe(1);
    expect(s1.timeSlot).toBe("Pagi");

    const s2 = advanceTimeSlot(s1, 1);
    expect(s2.day).toBe(1);
    expect(s2.timeSlot).toBe("Siang");

    const s3 = advanceTimeSlot(s2, 3); // Siang -> Sore -> Malam -> Day 2 Pagi
    expect(s3.day).toBe(2);
    expect(s3.timeSlot).toBe("Pagi");

    const s4 = sleepToNextMorning(s3);
    expect(s4.day).toBe(3);
    expect(s4.timeSlot).toBe("Pagi");
  });
});
