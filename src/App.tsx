import React, { useCallback, useEffect, useRef, useState } from "react";
import rawStory from "./data/story.json";
import rawJournal from "./data/journal.json";
import { getSceneTransitionMeta } from "./data/sceneTransitions";
import {
  TransitionController,
  type ActiveTransition,
} from "./components/TransitionController";
import type { MinigameCompletionResult } from "./components/DistrictMinigames";
import type {
  ChoiceOption,
  GameState,
  JournalEntry,
  MapLocation,
  StatDelta,
  StepDef,
  StoryData,
} from "./engine/types";
import {
  GAME_CONFIG,
  advanceTimeSlot,
  applyEffects,
  canAffordChoice,
  canShowSickLetter,
  clearSavedGameState,
  createInitialState,
  evaluateEnding,
  loadGameState,
  matchesCondition,
  saveGameState,
  saveToSlot,
  shouldEnterBab10Hospital,
  shouldTriggerHospital,
  sleepToNextMorning,
} from "./engine/gameRules";
import { audioService } from "./engine/audioService";
import { BG_ASSETS } from "./engine/assetRegistry";
import { initPixiVnRuntime, syncStateToPixiVnStorage } from "./engine/pixiStage";
import { TitleScreen } from "./components/TitleScreen";
import { HudBar } from "./components/HudBar";
import { StageCanvas } from "./components/StageCanvas";
import { LetterView } from "./components/LetterView";
import { SumpahView } from "./components/SumpahView";
import { AachenMapView } from "./components/AachenMapView";
import { CrackMinigameView } from "./components/CrackMinigameView";
import { JournalModal } from "./components/JournalModal";
import { SaveLoadModal } from "./components/SaveLoadModal";
import { CreditsView, EndingView } from "./components/EndingsAndCredits";

const story = rawStory as unknown as StoryData;
const journalEntries = rawJournal as unknown as JournalEntry[];

declare global {
  interface Window {
    helloMrCrackTest?: {
      getState: () => GameState;
      patchState: (partial: Partial<GameState>) => void;
      jumpToScene: (sceneId: string, stepIndex?: number) => void;
      openEnding: () => void;
      clearSave: () => void;
    };
  }
}

export const App: React.FC = () => {
  const [state, setState] = useState<GameState>(() => createInitialState());
  const [savedSnapshot, setSavedSnapshot] = useState<GameState | null>(() =>
    loadGameState()
  );
  const [deltas, setDeltas] = useState<StatDelta[]>([]);
  const [journalPulse, setJournalPulse] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [showBacklog, setShowBacklog] = useState(false);
  const [showPause, setShowPause] = useState(false);
  const [saveLoadMode, setSaveLoadMode] = useState<"save" | "load" | null>(null);
  const [titleCardSceneId, setTitleCardSceneId] = useState<string | null>(null);
  const [sceneTransition, setSceneTransition] =
    useState<ActiveTransition | null>(null);
  const loadingTimerRef = useRef<number | null>(null);
  const [pendingReaction, setPendingReaction] = useState<{
    kind: "dialogue" | "narration" | "action";
    speaker?: string;
    direction?: string;
    text: string;
    nextSceneOverride?: string;
  } | null>(null);
  const [typedLen, setTypedLen] = useState(0);
  const [muted, setMuted] = useState(false);

  const pixiHostRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Initialize Pixi'VN runtime on mount
  useEffect(() => {
    if (pixiHostRef.current) {
      initPixiVnRuntime(pixiHostRef.current);
    }
  }, []);

  // Auto-save & sync to Pixi'VN storage whenever gameplay state updates
  useEffect(() => {
    syncStateToPixiVnStorage(state);
    if (state.screen !== "title" && state.screen !== "credits") {
      saveGameState(state);
      const chLabel = story.scenes[state.currentSceneId]?.chapterLabel ?? "Aachen";
      saveToSlot("auto", state, chLabel);
      setSavedSnapshot(state);
    }
  }, [state]);

  // Play BGM for active scene + silently preload next scene's Full HD background
  useEffect(() => {
    if (state.screen !== "title") {
      audioService.playBgm(state.activeBgm);
    }
    const nextId = story.scenes[state.currentSceneId]?.next;
    if (nextId && story.scenes[nextId]) {
      const nextBg = BG_ASSETS[story.scenes[nextId].bg]?.src;
      if (nextBg) {
        const pre = new Image();
        pre.src = nextBg;
      }
    }
  }, [state.activeBgm, state.screen, state.currentSceneId]);

  const flashDeltas = useCallback((items: StatDelta[]) => {
    if (!items.length) return;
    setDeltas(items);
    window.setTimeout(() => setDeltas([]), 2400);
  }, []);

  const triggerJournalPulse = useCallback(() => {
    audioService.playSfx("journal");
    setJournalPulse(true);
    window.setTimeout(() => setJournalPulse(false), 1800);
  }, []);

  const showSceneLoading = useCallback(
    (sceneId: string, fallbackTitle?: string, fallbackEra?: string) => {
      if (loadingTimerRef.current) {
        window.clearTimeout(loadingTimerRef.current);
      }
      const meta = getSceneTransitionMeta(sceneId, fallbackTitle, fallbackEra);
      setSceneTransition({
        style: "ribbon",
        tag: meta.chapterTag,
        location: meta.location,
        timeLabel: meta.timeLabel,
      });
      loadingTimerRef.current = window.setTimeout(() => {
        setSceneTransition(null);
        loadingTimerRef.current = null;
      }, 2400);
    },
    []
  );

  const dismissSceneLoading = useCallback(() => {
    if (loadingTimerRef.current) {
      window.clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
    setSceneTransition(null);
  }, []);

  const enterScene = useCallback(
    (
      prev: GameState,
      sceneId: string,
      stepIndex = 0,
      _showCardIfEnabled = false
    ): GameState => {
      const scene = story.scenes[sceneId];
      if (!scene) return prev;
      if (stepIndex === 0) {
        showSceneLoading(sceneId, scene.title, scene.era);
      }
      setTitleCardSceneId(null);
      return {
        ...prev,
        screen: "story",
        currentSceneId: sceneId,
        stepIndex,
        activeBg: scene.bg,
        activeFilter: "none",
        activeSprites: scene.sprites ?? ["rudy_kasual"],
        activeBgm: scene.bgm ?? prev.activeBgm,
      };
    },
    [showSceneLoading]
  );

  // Process non-interactive system steps automatically
  const currentScene = story.scenes[state.currentSceneId];
  const currentStep: StepDef | undefined = currentScene?.steps[state.stepIndex];

  const advanceStep = useCallback(
    (fromState: GameState, nextSceneOverride?: string) => {
      const scene = story.scenes[fromState.currentSceneId];
      if (!scene) return;

      if (nextSceneOverride) {
        const resolvedOverride =
          nextSceneOverride === "bab10_2" && !shouldEnterBab10Hospital(fromState)
            ? "bab10_safe"
            : nextSceneOverride;
        setState((s) => enterScene({ ...s, ...fromState }, resolvedOverride, 0));
        return;
      }

      const nextIdx = fromState.stepIndex + 1;
      if (nextIdx < scene.steps.length) {
        setState({ ...fromState, stepIndex: nextIdx });
        return;
      }

      if (scene.next === "bab5_map") {
        showSceneLoading("bab5_map");
        setState({ ...fromState, screen: "map" });
        return;
      }

      if (scene.next && story.scenes[scene.next]) {
        const resolvedNext =
          scene.next === "bab10_2" && !shouldEnterBab10Hospital(fromState)
            ? "bab10_safe"
            : scene.next;
        setState(enterScene(fromState, resolvedNext, 0));
        return;
      }

      if (scene.next === "epilog_4") {
        setState({ ...fromState, screen: "credits" });
      }
    },
    [enterScene, showSceneLoading]
  );

  // Fast Skip handler for rapid testing: skips straight to next choice/interaction or next scene
  const handleQuickSkip = useCallback(() => {
    if (sceneTransition) {
      dismissSceneLoading();
    }
    if (titleCardSceneId) {
      setTitleCardSceneId(null);
      return;
    }
    if (pendingReaction) {
      const override = pendingReaction.nextSceneOverride;
      setPendingReaction(null);
      advanceStep(stateRef.current, override);
      return;
    }

    const curr = stateRef.current;
    if (curr.screen === "map") {
      setState(enterScene(curr, "bab6_1", 0));
      return;
    }
    if (curr.screen !== "story") return;

    const scene = story.scenes[curr.currentSceneId];
    if (!scene) return;

    let simState: GameState = { ...curr };
    let idx = curr.stepIndex;

    // If currently sitting on a choice/letterChoice, don't auto-pick; let tester choose
    const startStep = scene.steps[idx];
    if (startStep && (startStep.type === "choice" || startStep.type === "letterChoice")) {
      return;
    }

    while (idx < scene.steps.length) {
      const st = scene.steps[idx];
      if (!matchesCondition(simState, st.condition)) {
        idx += 1;
        continue;
      }
      if (
        st.type === "choice" ||
        st.type === "letterChoice" ||
        st.type === "openMap" ||
        st.type === "minigameCrack" ||
        st.type === "sumpahHabibie" ||
        st.type === "evaluateEnding" ||
        st.type === "returnToMap" ||
        st.type === "returnFromHospital"
      ) {
        setState({ ...simState, stepIndex: idx });
        return;
      }
      if (st.type === "sceneChange") {
        simState = {
          ...simState,
          activeBg: st.bg ?? simState.activeBg,
          activeFilter: st.filter ?? simState.activeFilter,
          activeSprites: st.sprites ?? simState.activeSprites,
        };
      } else if (st.type === "unlockJournal" && st.journalId) {
        simState = applyEffects(simState, { unlockJournal: st.journalId }).state;
      } else if (st.type === "applyEffects") {
        simState = applyEffects(simState, st.effects).state;
      } else if (st.type === "checkHealth") {
        if (shouldTriggerHospital(simState, scene.chapterId)) {
          setState(
            enterScene(
              {
                ...simState,
                returnPoint: { sceneId: simState.currentSceneId, stepIndex: idx + 1 },
              },
              "h1_hospital",
              0,
              false
            )
          );
          return;
        }
      }
      idx += 1;
    }

    // Reached end of scene -> advance to next scene
    advanceStep({ ...simState, stepIndex: scene.steps.length - 1 });
  }, [
    sceneTransition,
    dismissSceneLoading,
    titleCardSceneId,
    pendingReaction,
    advanceStep,
    enterScene,
  ]);

  // Auto-resolve system steps (sceneChange, unlockJournal, checkHealth, etc.)
  useEffect(() => {
    if (state.screen !== "story" || titleCardSceneId || pendingReaction) return;
    if (!currentScene || !currentStep) return;

    // Skip conditional steps whose condition isn't met
    if (!matchesCondition(state, currentStep.condition)) {
      advanceStep(state);
      return;
    }

    if (currentStep.type === "sceneChange") {
      const updated: GameState = {
        ...state,
        activeBg: currentStep.bg ?? state.activeBg,
        activeFilter: currentStep.filter ?? state.activeFilter,
        activeSprites: currentStep.sprites ?? state.activeSprites,
      };
      advanceStep(updated);
      return;
    }

    if (currentStep.type === "unlockJournal" && currentStep.journalId) {
      const res = applyEffects(state, { unlockJournal: currentStep.journalId });
      if (res.newlyUnlockedJournal) {
        triggerJournalPulse();
        const entry = journalEntries.find((j) => j.id === res.newlyUnlockedJournal);
        if (entry) {
          flashDeltas([{ label: `Jurnal Terbuka: ${entry.title}`, positive: true }]);
        }
      }
      advanceStep(res.state);
      return;
    }

    if (currentStep.type === "applyEffects") {
      const res = applyEffects(state, currentStep.effects);
      flashDeltas(res.deltas);
      if (res.newlyUnlockedJournal) triggerJournalPulse();
      advanceStep(res.state);
      return;
    }

    if (currentStep.type === "coldPenaltyCheck") {
      if (state.dm < GAME_CONFIG.COLD_PENALTY_DM_THRESHOLD) {
        const res = applyEffects(state, {
          health: GAME_CONFIG.COLD_PENALTY_HEALTH,
          coldSensitive: true,
        });
        flashDeltas([
          { label: "Dingin Tanpa Pemanas!", positive: false },
          ...res.deltas,
        ]);
        advanceStep(res.state);
      } else {
        advanceStep(state);
      }
      return;
    }

    if (currentStep.type === "checkHealth") {
      if (shouldTriggerHospital(state, currentScene.chapterId)) {
        audioService.playSfx("warning");
        const returnPoint = {
          sceneId: state.currentSceneId,
          stepIndex: state.stepIndex + 1,
        };
        setState(
          enterScene(
            { ...state, returnPoint },
            "h1_hospital",
            0,
            false
          )
        );
      } else {
        advanceStep(state);
      }
      return;
    }

    if (currentStep.type === "returnFromHospital") {
      const rp = state.returnPoint;
      if (rp && story.scenes[rp.sceneId]) {
        const targetScene = story.scenes[rp.sceneId];
        if (rp.stepIndex < targetScene.steps.length) {
          setState(
            enterScene({ ...state, returnPoint: null }, rp.sceneId, rp.stepIndex, false)
          );
        } else if (targetScene.next === "bab5_map") {
          setState({ ...state, returnPoint: null, screen: "map" });
        } else if (targetScene.next && story.scenes[targetScene.next]) {
          setState(enterScene({ ...state, returnPoint: null }, targetScene.next, 0));
        }
      } else {
        setState(enterScene({ ...state, returnPoint: null }, "bab1_3", 0, false));
      }
      return;
    }

    if (currentStep.type === "openMap") {
      setState((s) => ({ ...s, screen: "map" }));
      return;
    }

    if (currentStep.type === "returnToMap" && currentStep.locationId) {
      const locId = currentStep.locationId;
      setState((s) => {
        const nextTime = advanceTimeSlot(s, 1);
        return {
          ...nextTime,
          screen: "map",
          mapVisited: nextTime.mapVisited.includes(locId)
            ? nextTime.mapVisited
            : [...nextTime.mapVisited, locId],
        };
      });
      return;
    }

    if (currentStep.type === "minigameCrack") {
      setState((s) => ({ ...s, screen: "minigame" }));
      return;
    }

    if (currentStep.type === "sumpahHabibie") {
      // Strict guard: B.J. Habibie's sick-bed letter ONLY triggers when actually sick
      if (canShowSickLetter(state)) {
        setState((s) => ({ ...s, screen: "sumpah" }));
      } else {
        advanceStep(state);
      }
      return;
    }

    if (currentStep.type === "evaluateEnding") {
      const endingId = evaluateEnding(state);
      setState((s) => ({
        ...s,
        activeEnding: endingId,
        screen: "ending",
      }));
    }
  }, [
    state,
    currentScene,
    currentStep,
    titleCardSceneId,
    pendingReaction,
    advanceStep,
    enterScene,
    flashDeltas,
    triggerJournalPulse,
  ]);

  // Expressive human-paced typewriter with natural punctuation pauses (., ?, !, —, ,)
  const activeDisplayText = pendingReaction
    ? pendingReaction.text
    : currentStep?.type === "line"
      ? currentStep.text ?? ""
      : "";

  useEffect(() => {
    setTypedLen(0);
    if (!activeDisplayText) return;
    let cancelled = false;
    let timerId = 0;
    let idx = 0;

    const stepChar = () => {
      if (cancelled) return;
      idx = Math.min(activeDisplayText.length, idx + 1);
      setTypedLen(idx);
      if (idx >= activeDisplayText.length) return;

      const ch = activeDisplayText[idx - 1];
      const delay =
        ch === "." || ch === "?" || ch === "!" || ch === "—"
          ? 210
          : ch === "," || ch === ";" || ch === ":"
            ? 110
            : 22;
      timerId = window.setTimeout(stepChar, delay);
    };

    timerId = window.setTimeout(stepChar, 22);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [activeDisplayText, state.currentSceneId, state.stepIndex, pendingReaction]);

  // Expose QA Testing Seam (for automated Playwright verification of Tabel 4.1)
  useEffect(() => {
    window.helloMrCrackTest = {
      getState: () => stateRef.current,
      patchState: (partial) =>
        setState((s) => ({
          ...s,
          ...partial,
          flags: partial.flags ? { ...s.flags, ...partial.flags } : s.flags,
        })),
      jumpToScene: (sceneId, stepIndex = 0) => {
        setPendingReaction(null);
        setTitleCardSceneId(null);
        setState((s) => enterScene(s, sceneId, stepIndex, false));
      },
      openEnding: () => {
        setState((s) => ({
          ...s,
          activeEnding: evaluateEnding(s),
          screen: "ending",
        }));
      },
      clearSave: () => {
        clearSavedGameState();
        setSavedSnapshot(null);
      },
    };
    return () => {
      delete window.helloMrCrackTest;
    };
  }, [enterScene]);

  const handleDialogueClick = () => {
    if (!activeDisplayText) return;
    if (typedLen < activeDisplayText.length) {
      setTypedLen(activeDisplayText.length);
      return;
    }
    audioService.playSfx("click");

    if (pendingReaction) {
      const override = pendingReaction.nextSceneOverride;
      const item = {
        id: `${Date.now()}-r`,
        chapterLabel: currentScene?.chapterLabel ?? "",
        speaker: pendingReaction.speaker,
        text: pendingReaction.text,
        kind: pendingReaction.kind,
      };
      setPendingReaction(null);
      advanceStep({ ...state, backlog: [...state.backlog, item] }, override);
      return;
    }

    if (currentStep?.type === "line" && currentStep.text) {
      const item = {
        id: `${state.currentSceneId}-${state.stepIndex}`,
        chapterLabel: currentScene?.chapterLabel ?? "",
        speaker: currentStep.speaker,
        text: currentStep.text,
        kind: currentStep.kind ?? "narration",
      };
      advanceStep({ ...state, backlog: [...state.backlog, item] });
    }
  };

  const handleChooseOption = (option: ChoiceOption) => {
    const check = canAffordChoice(state, option);
    if (!check.allowed) return;
    audioService.playSfx("choice");

    const res = applyEffects(state, option.effects);
    flashDeltas(res.deltas);
    if (res.newlyUnlockedJournal) triggerJournalPulse();

    const backlogEntry = {
      id: `${state.currentSceneId}-${state.stepIndex}-${option.id}`,
      chapterLabel: currentScene?.chapterLabel ?? "",
      speaker: "Pilihan Pemain",
      text: option.label,
      kind: "choice" as const,
    };

    const nextState: GameState = {
      ...res.state,
      backlog: [...res.state.backlog, backlogEntry],
    };

    if (option.reaction) {
      setState(nextState);
      setPendingReaction({
        kind: option.reaction.kind ?? (option.reaction.speaker ? "dialogue" : "narration"),
        speaker: option.reaction.speaker,
        direction: option.reaction.direction,
        text: option.reaction.text,
        nextSceneOverride: option.nextScene,
      });
    } else {
      advanceStep(nextState, option.nextScene);
    }
  };

  const handleStartNewGame = () => {
    audioService.playSfx("choice");
    const fresh = createInitialState();
    setPendingReaction(null);
    setShowJournal(false);
    setShowBacklog(false);
    setShowPause(false);
    setTitleCardSceneId(null);
    // Start properly at Prolog (Bandara Kemayoran 1955) per Use Case & Sequence flow
    setState(enterScene(fresh, "prolog", 0, false));
  };

  const handleContinueGame = () => {
    if (!savedSnapshot) return;
    audioService.playSfx("choice");
    setPendingReaction(null);
    setTitleCardSceneId(null);
    setState(savedSnapshot);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    audioService.setMuted(next);
  };

  // Keyboard shortcuts: Space/Enter advance dialogue, 1-6 pick choice, J Journal, Esc Pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (state.screen !== "story") return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }

      if (e.key === "Escape") {
        e.preventDefault();
        if (showJournal) setShowJournal(false);
        else if (showBacklog) setShowBacklog(false);
        else setShowPause((p) => !p);
        return;
      }

      if (e.key === "j" || e.key === "J") {
        if (!showPause && !showBacklog && !titleCardSceneId) {
          e.preventDefault();
          setShowJournal((j) => !j);
        }
        return;
      }

      if (showJournal || showBacklog || showPause) return;

      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (titleCardSceneId) {
          audioService.playSfx("click");
          setTitleCardSceneId(null);
          return;
        }
        if (currentStep?.type === "banner" || currentStep?.type === "tutorial" || currentStep?.type === "letter") {
          audioService.playSfx("click");
          advanceStep(state);
          return;
        }
        if (pendingReaction || currentStep?.type === "line") {
          handleDialogueClick();
        }
        return;
      }

      // Number keys 1..6 for dialogue/letter choices
      if (!titleCardSceneId && !pendingReaction && (currentStep?.type === "choice" || currentStep?.type === "letterChoice")) {
        const num = Number(e.key);
        if (num >= 1 && num <= 6 && currentStep.options && currentStep.options[num - 1]) {
          e.preventDefault();
          handleChooseOption(currentStep.options[num - 1]);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const savedChapterLabel = savedSnapshot
    ? story.scenes[savedSnapshot.currentSceneId]?.chapterLabel
    : undefined;

  return (
    <main className="game-shell">
      {/* Pixi'VN WebGL Host */}
      <div ref={pixiHostRef} className="pixi-host" />

      {/* TITLE SCREEN */}
      {state.screen === "title" && (
        <TitleScreen
          savedState={savedSnapshot}
          savedChapterLabel={savedChapterLabel}
          muted={muted}
          onToggleMute={handleToggleMute}
          onNewGame={handleStartNewGame}
          onContinue={handleContinueGame}
          onOpenLoad={() => setSaveLoadMode("load")}
          onCredits={() => setState((s) => ({ ...s, screen: "credits" }))}
        />
      )}

      {/* PERMANENT HUD (active during story, map, minigame) */}
      {(state.screen === "story" ||
        state.screen === "map" ||
        state.screen === "minigame") && (
        <HudBar
          state={state}
          chapterLabel={currentScene?.chapterLabel ?? "Aachen"}
          deltas={deltas}
          journalPulse={journalPulse}
          muted={muted}
          onOpenJournal={() => setShowJournal(true)}
          onOpenBacklog={() => setShowBacklog(true)}
          onOpenPause={() => setShowPause(true)}
          onToggleMute={handleToggleMute}
          onSkip={handleQuickSkip}
          showSkip={state.screen === "story" || state.screen === "map"}
          onOpenMap={() => {
            showSceneLoading("bab5_map");
            setState((s) => ({ ...s, screen: "map" }));
          }}
          showMapBtn={
            state.screen === "story" &&
            ["bab5", "bab6", "bab7", "bab8", "bab9", "bab10"].includes(
              currentScene?.chapterId ?? ""
            )
          }
        />
      )}

      {/* ADAPTIVE NON-BLOCKING EDITORIAL LOCATION/TIME RIBBON */}
      <TransitionController
        transition={sceneTransition}
        onDismiss={dismissSceneLoading}
      />

      {/* STORY SCREEN */}
      {state.screen === "story" && currentScene && (
        <>
          <StageCanvas
            bgId={state.activeBg}
            sceneId={state.currentSceneId}
            stepIndex={state.stepIndex}
            chapterId={currentScene.chapterId}
            filter={state.activeFilter}
            sprites={state.activeSprites}
            activeSpeaker={
              pendingReaction?.speaker ??
              (currentStep?.type === "line" ? currentStep.speaker : undefined)
            }
            activeText={activeDisplayText}
            activeDirection={
              pendingReaction?.direction ??
              (currentStep?.type === "line" ? currentStep.direction : undefined)
            }
            lowHealth={state.health <= 35}
          />

          {/* Banner ("HELLO MR. CRACK") */}
          {!titleCardSceneId && currentStep?.type === "banner" && (
            <div
              className="chapter-card-overlay"
              data-testid="title-banner"
              onClick={() => advanceStep(state)}
            >
              <h1 className="font-display" style={{ fontSize: 54, margin: "0 0 10px" }}>
                {currentStep.title}
              </h1>
              <p
                className="font-display"
                style={{ fontSize: 20, fontStyle: "italic", color: "#fde68a", margin: "0 0 28px" }}
              >
                {currentStep.subtitle}
              </p>
              <button className="btn-secondary">Lanjut ke Bab 1</button>
            </div>
          )}

          {/* Tutorial Pop-up */}
          {!titleCardSceneId && currentStep?.type === "tutorial" && (
            <div className="modal-backdrop" data-testid="tutorial-modal">
              <div className="paper-modal" style={{ maxWidth: 560 }}>
                <div className="font-mono" style={{ fontSize: 11, color: "#92400e", marginBottom: 6 }}>
                  TUTORIAL · BERTAHAN HIDUP DI AACHEN
                </div>
                <h3 className="font-display" style={{ margin: "0 0 12px", fontSize: 22 }}>
                  {currentStep.title}
                </h3>
                <p style={{ fontSize: 15, lineHeight: 1.65, color: "#334155", margin: "0 0 20px" }}>
                  {currentStep.body}
                </p>
                <div style={{ display: "flex", justifyContent: "flex-end" }}>
                  <button
                    className="btn-primary"
                    data-testid="btn-tutorial-ok"
                    onClick={() => advanceStep(state)}
                  >
                    Mengerti, Lanjutkan
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Airmail Letter Views (Bab 6.2 & Bab 7.1) */}
          {!titleCardSceneId && currentStep?.type === "letter" && (
            <LetterView
              from={currentStep.from ?? ""}
              to={currentStep.to ?? ""}
              date={currentStep.date ?? ""}
              body={currentStep.body}
              state={state}
              onContinue={() => advanceStep(state)}
            />
          )}

          {!titleCardSceneId && currentStep?.type === "letterChoice" && (
            <LetterView
              from={currentStep.from ?? ""}
              to={currentStep.to ?? ""}
              date={currentStep.date ?? ""}
              prompt={currentStep.prompt}
              options={currentStep.options}
              state={state}
              onChoose={handleChooseOption}
            />
          )}

          {/* Dialogue & Choices Dock */}
          {!titleCardSceneId &&
            (pendingReaction ||
              currentStep?.type === "line" ||
              currentStep?.type === "choice") && (
              <div className="dialogue-dock">
                {!pendingReaction &&
                  currentStep?.type === "choice" &&
                  currentStep.options && (
                    <div className="choices-panel" data-testid="choices-panel">
                      {currentStep.prompt && (
                        <div className="choice-prompt">{currentStep.prompt}</div>
                      )}
                      {currentStep.options.map((opt) => {
                        const check = canAffordChoice(state, opt);
                        return (
                          <button
                            key={opt.id}
                            className="choice-btn"
                            disabled={!check.allowed}
                            data-testid={`choice-${opt.id}`}
                            onClick={() => handleChooseOption(opt)}
                          >
                            <span>{opt.label}</span>
                            {!check.allowed && (
                              <span className="choice-badge-disabled">
                                {check.reason}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                {(pendingReaction || currentStep?.type === "line") && (
                  <div
                    className="dialogue-card"
                    data-testid="dialogue-card"
                    onClick={handleDialogueClick}
                  >
                    {(pendingReaction?.speaker ?? currentStep?.speaker) && (
                      <div className="speaker-stamp" data-testid="speaker-name">
                        {pendingReaction?.speaker ?? currentStep?.speaker}
                      </div>
                    )}
                    <p
                      className={`dialogue-text ${
                        (pendingReaction?.kind ?? currentStep?.kind) !== "dialogue"
                          ? "narration"
                          : ""
                      }`}
                    >
                      {(pendingReaction?.direction ?? currentStep?.direction) && (
                        <span className="dialogue-direction">
                          ({pendingReaction?.direction ?? currentStep?.direction})
                        </span>
                      )}
                      <span
                        className={
                          activeDisplayText.includes("!") &&
                          (state.currentSceneId === "bab4_1" ||
                            state.currentSceneId === "bab4_2a")
                            ? "text-shake"
                            : undefined
                        }
                      >
                        {activeDisplayText.slice(0, typedLen)}
                      </span>
                    </p>
                    <div className="dialogue-footer">
                      <span>
                        {typedLen < activeDisplayText.length ? "..." : "[Spasi] ▸"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
        </>
      )}

      {/* OPEN-WORLD AACHEN CITY MAP & DISTRICTS */}
      {state.screen === "map" && (
        <AachenMapView
          gameState={state}
          locations={story.mapLocations}
          visited={state.mapVisited}
          onVisitLocation={(loc: MapLocation) => {
            audioService.playSfx("choice");
            setState((s) => enterScene(s, loc.sceneId, 0, false));
          }}
          onProceedSpring={() => {
            audioService.playSfx("success");
            setState((s) => enterScene(s, "bab6_1", 0, false));
          }}
          onContinueMainStory={() => {
            audioService.playSfx("choice");
            const targetId =
              state.currentSceneId && story.scenes[state.currentSceneId]
                ? state.currentSceneId
                : "prolog";
            setState((s) => enterScene(s, targetId, s.stepIndex ?? 0, false));
          }}
          onCompleteMinigame={(result: MinigameCompletionResult) => {
            audioService.playSfx("success");
            const res = applyEffects(stateRef.current, result.effects);
            flashDeltas(res.deltas);
            let nextState = res.state;
            // Time ONLY advances on deliberate activities/rest — NEVER on moving/exploring!
            if (result.sleepsToNextDay) {
              nextState = sleepToNextMorning(nextState);
            } else if (result.advancesTime) {
              nextState = advanceTimeSlot(nextState, 1);
            }
            setState({
              ...nextState,
              completedMinigames: nextState.completedMinigames.includes(
                result.minigameId
              )
                ? nextState.completedMinigames
                : [...nextState.completedMinigames, result.minigameId],
            });
          }}
          onObserveSpot={(spotId: string) => {
            audioService.playSfx("click");
            setState((s) => ({
              ...s,
              observedSpots: s.observedSpots.includes(spotId)
                ? s.observedSpots
                : [...s.observedSpots, spotId],
            }));
          }}
        />
      )}

      {/* BAB 8 CRACK CALIBRATION MINIGAME */}
      {state.screen === "minigame" && (
        <CrackMinigameView
          ilmu={state.ilmu}
          onComplete={({ status, attempts }) => {
            audioService.playSfx("success");
            const bonusVisi = status === "sukses_presisi" ? 1 : 0;
            const res = applyEffects(
              {
                ...state,
                screen: "story",
                kalibrasi: status,
                calibrationAttempts: attempts,
              },
              bonusVisi ? { visi: bonusVisi } : undefined
            );
            flashDeltas([
              {
                label:
                  status === "sukses_presisi"
                    ? "Kalibrasi Presisi!"
                    : "Kalibrasi Cukup!",
                positive: true,
              },
              ...res.deltas,
            ]);
            advanceStep(res.state);
          }}
        />
      )}

      {/* BAB 10.2 SUMPAH HABIBIE (Strictly guarded: ONLY renders when isSick && health <= 25) */}
      {state.screen === "sumpah" && canShowSickLetter(state) && (
        <SumpahView
          onComplete={() => {
            audioService.playSfx("choice");
            advanceStep({ ...state, screen: "story" });
          }}
        />
      )}

      {/* EPILOG ENDING */}
      {state.screen === "ending" && state.activeEnding && (
        <EndingView
          ending={story.endings[state.activeEnding]}
          state={state}
          onGoCredits={() => setState((s) => ({ ...s, screen: "credits" }))}
        />
      )}

      {/* CREDITS & HISTORICAL FACTS */}
      {state.screen === "credits" && (
        <CreditsView
          credits={story.credits}
          onRestart={handleStartNewGame}
          onHome={() => setState((s) => ({ ...s, screen: "title" }))}
        />
      )}

      {/* BLUEPRINT JOURNAL MODAL */}
      {showJournal && (
        <JournalModal
          entries={journalEntries}
          unlockedIds={state.unlockedJournals}
          onClose={() => setShowJournal(false)}
        />
      )}

      {/* BACKLOG MODAL */}
      {showBacklog && (
        <div
          className="modal-backdrop"
          data-testid="backlog-modal"
          onClick={() => setShowBacklog(false)}
        >
          <div className="paper-modal" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <h3 className="font-display" style={{ margin: 0, fontSize: 22 }}>
                Riwayat Dialog ({state.backlog.length})
              </h3>
              <button className="hud-btn" onClick={() => setShowBacklog(false)}>
                Tutup
              </button>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {state.backlog.length === 0 && (
                <p style={{ color: "#64748b" }}>Belum ada riwayat dialog.</p>
              )}
              {state.backlog.slice(-40).map((b) => (
                <div
                  key={b.id}
                  style={{
                    borderBottom: "1px dashed rgba(30,41,59,0.18)",
                    paddingBottom: 8,
                  }}
                >
                  <div className="font-mono" style={{ fontSize: 10, color: "#64748b" }}>
                    {b.chapterLabel} {b.speaker ? `· ${b.speaker}` : ""}
                  </div>
                  <div
                    style={{
                      fontSize: 14,
                      fontStyle: b.kind === "narration" ? "italic" : "normal",
                    }}
                  >
                    {b.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PAUSE MENU MODAL */}
      {showPause && (
        <div
          className="modal-backdrop"
          data-testid="pause-modal"
          onClick={() => setShowPause(false)}
        >
          <div
            className="paper-modal"
            style={{ maxWidth: 420 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display" style={{ margin: "0 0 14px", fontSize: 24 }}>
              Menu Jeda
            </h3>
            <p className="font-mono" style={{ fontSize: 12, color: "#64748b", margin: "0 0 18px" }}>
              Progres tersimpan otomatis di browser.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button className="btn-primary" onClick={() => setShowPause(false)}>
                Lanjutkan Bermain
              </button>
              <button
                className="btn-secondary"
                data-testid="btn-pause-save"
                onClick={() => {
                  setShowPause(false);
                  setSaveLoadMode("save");
                }}
              >
                Simpan Permainan (Save Slot)
              </button>
              <button
                className="btn-secondary"
                data-testid="btn-pause-load"
                onClick={() => {
                  setShowPause(false);
                  setSaveLoadMode("load");
                }}
              >
                Muat Permainan (Load Slot)
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowPause(false);
                  handleStartNewGame();
                }}
              >
                Mulai Ulang dari Prolog
              </button>
              <button
                className="btn-secondary"
                onClick={() => {
                  setShowPause(false);
                  setState((s) => ({ ...s, screen: "title" }));
                }}
              >
                Kembali ke Layar Judul
              </button>
            </div>
          </div>
        </div>
      )}
      {/* SAVE / LOAD MULTI-SLOT MODAL */}
      {saveLoadMode && (
        <SaveLoadModal
          mode={saveLoadMode}
          currentState={state}
          currentChapterLabel={currentScene?.chapterLabel ?? "Aachen"}
          onLoadState={(loaded) => {
            audioService.playSfx("choice");
            setPendingReaction(null);
            setTitleCardSceneId(null);
            setShowPause(false);
            setState(loaded);
          }}
          onClose={() => setSaveLoadMode(null)}
        />
      )}
    </main>
  );
};
export default App;
