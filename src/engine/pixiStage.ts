import { Game, storage } from "@drincs/pixi-vn";
import type { GameState } from "./types";

let initialized = false;

/**
 * Initializes the @drincs/pixi-vn runtime & storage bridge on a mounted canvas host.
 * Falls back gracefully if WebGL is unavailable in headless environments.
 */
export async function initPixiVnRuntime(container: HTMLElement): Promise<boolean> {
  if (initialized) return true;
  try {
    await Game.init(container, {
      width: 1280,
      height: 720,
      backgroundColor: "#FAF7F2",
      resizeTo: container,
    });
    if (import.meta.env.DEV) {
      try {
        Game.testing?.enable?.();
      } catch {
        // optional in dev
      }
    }
    initialized = true;
    return true;
  } catch (err) {
    console.warn("[Pixi'VN] Canvas WebGL fallback active:", err);
    return false;
  }
}

/**
 * Mirrors GameState into Pixi'VN storage so Pixi'VN devtools / Game.testing
 * always reflect live game variables (health, dm, visi, ilmu, rs, flags).
 */
export function syncStateToPixiVnStorage(state: GameState): void {
  try {
    storage.set("health", state.health);
    storage.set("dm", state.dm);
    storage.set("visi", state.visi);
    storage.set("ilmu", state.ilmu);
    storage.set("rs", state.rs);
    storage.set("kalibrasi", state.kalibrasi);
    storage.set("currentSceneId", state.currentSceneId);
    storage.set("unlockedJournals", state.unlockedJournals);
    storage.set("mapVisited", state.mapVisited);
  } catch {
    // storage may not be initialized in unit test environment
  }
}
