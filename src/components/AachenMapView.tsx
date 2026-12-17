import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  DoorOpen,
  Eye,
  Gamepad2,
  Map as MapIcon,
  Sparkles,
  X,
} from "lucide-react";
import type {
  DistrictMinigameId,
  GameState,
  MapLocation,
} from "../engine/types";
import { GAME_CONFIG } from "../engine/gameRules";
import { WALK_FRAMES } from "../engine/assetRegistry";
import {
  AACHEN_DISTRICTS,
  CITY_MAP_CONFIG,
  WORLD_OBJECTIVES,
  type BuildingPlacement,
  type DistrictConfig,
  type LocalBuildingEvent,
  type ObservationSpot,
} from "../data/aachenWorldConfig";
import {
  TransitionController,
  type ActiveTransition,
} from "./TransitionController";
import {
  DistrictMinigames,
  type MinigameCompletionResult,
} from "./DistrictMinigames";

interface AachenMapViewProps {
  gameState: GameState;
  locations: MapLocation[];
  visited: string[];
  onVisitLocation: (loc: MapLocation) => void;
  onProceedSpring: () => void;
  onContinueMainStory: () => void;
  onCompleteMinigame: (result: MinigameCompletionResult) => void;
  onObserveSpot: (spotId: string) => void;
}

type WorldViewMode = "city_map" | "district";

interface DustPuff {
  id: number;
  x: number;
  dir: number;
}

export const AachenMapView: React.FC<AachenMapViewProps> = ({
  gameState,
  locations,
  visited,
  onVisitLocation,
  onProceedSpring,
  onContinueMainStory,
  onCompleteMinigame,
  onObserveSpot,
}) => {
  const [viewMode, setViewMode] = useState<WorldViewMode>("city_map");
  const [activeDistrictId, setActiveDistrictId] = useState<string>(
    AACHEN_DISTRICTS[0].id
  );
  const [hoveredDistrictId, setHoveredDistrictId] = useState<string | null>(
    AACHEN_DISTRICTS[0].id
  );
  const [transition, setTransition] = useState<ActiveTransition | null>(null);
  const [toastNote, setToastNote] = useState<string | null>(null);

  // District exploration state
  const [playerX, setPlayerX] = useState(300);
  const [cameraX, setCameraX] = useState(0);
  const [facingRight, setFacingRight] = useState(true);
  const [isWalking, setIsWalking] = useState(false);
  // Frame 3 (frame_04.webp) is the upright passing/standing pose for crisp idle!
  const [walkFrame, setWalkFrame] = useState(3);
  const [dustPuffs, setDustPuffs] = useState<DustPuff[]>([]);
  const [activeLocalEvent, setActiveLocalEvent] =
    useState<LocalBuildingEvent | null>(null);
  const [activeMinigameId, setActiveMinigameId] =
    useState<DistrictMinigameId | null>(null);
  const [activeObservation, setActiveObservation] =
    useState<ObservationSpot | null>(null);
  const [localVisitedIds, setLocalVisitedIds] = useState<string[]>([]);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportW, setViewportW] = useState(1280);

  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });
  const playerXRef = useRef(300);
  const cameraXRef = useRef(0);
  const frameAccumRef = useRef(0);
  const dustIdRef = useRef(0);
  const lastStepDustRef = useRef(0);

  const locationById = useMemo(() => {
    const map = new Map<string, MapLocation>();
    for (const loc of locations) {
      map.set(loc.id, loc);
    }
    return map;
  }, [locations]);

  const activeDistrict: DistrictConfig = useMemo(
    () =>
      AACHEN_DISTRICTS.find((d) => d.id === activeDistrictId) ??
      AACHEN_DISTRICTS[0],
    [activeDistrictId]
  );

  const previewDistrict: DistrictConfig = useMemo(
    () =>
      AACHEN_DISTRICTS.find((d) => d.id === hoveredDistrictId) ??
      activeDistrict,
    [hoveredDistrictId, activeDistrict]
  );

  const totalActivitiesDone =
    visited.length + gameState.completedMinigames.length;
  const canProceedSpring =
    visited.length >= GAME_CONFIG.MAP_MIN_VISITS ||
    totalActivitiesDone >= GAME_CONFIG.MAP_MIN_VISITS;

  // Track viewport width for accurate camera clamping
  useEffect(() => {
    const updateSize = () => {
      if (viewportRef.current) {
        setViewportW(viewportRef.current.clientWidth || window.innerWidth);
      } else {
        setViewportW(window.innerWidth);
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [viewMode]);

  const flashToast = useCallback((msg: string) => {
    setToastNote(msg);
    window.setTimeout(() => {
      setToastNote((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  // Adaptive non-black transition helper (warm parchment wipe / focus veil)
  const runAdaptiveTransition = useCallback(
    (meta: ActiveTransition, onMidpoint: () => void) => {
      keysRef.current.left = false;
      keysRef.current.right = false;
      setIsWalking(false);
      setTransition(meta);
      window.setTimeout(() => {
        onMidpoint();
        window.setTimeout(() => {
          setTransition(null);
        }, 180);
      }, 220);
    },
    []
  );

  const enterDistrict = useCallback(
    (district: DistrictConfig) => {
      runAdaptiveTransition(
        {
          style: "wipe",
          tag: "DISTRIK AACHEN",
          location: district.name,
          timeLabel: district.timeOfDay,
        },
        () => {
          setActiveDistrictId(district.id);
          setHoveredDistrictId(district.id);
          setActiveLocalEvent(null);
          setActiveMinigameId(null);
          setActiveObservation(null);
          const startX = district.area.spawnX;
          const maxCam = Math.max(0, district.area.worldWidth - viewportW);
          const startCam = Math.max(
            0,
            Math.min(maxCam, startX - viewportW * 0.42)
          );
          playerXRef.current = startX;
          cameraXRef.current = startCam;
          setPlayerX(startX);
          setCameraX(startCam);
          setFacingRight(true);
          setWalkFrame(0);
          setViewMode("district");
        }
      );
    },
    [runAdaptiveTransition, viewportW]
  );

  const returnToCityMap = useCallback(() => {
    runAdaptiveTransition(
      {
        style: "wipe",
        tag: "PETA KOTA",
        location: "Stadt Aachen — 1950s",
        timeLabel: "Eksplorasi Terbuka",
      },
      () => {
        setActiveLocalEvent(null);
        setActiveMinigameId(null);
        setActiveObservation(null);
        setViewMode("city_map");
      }
    );
  }, [runAdaptiveTransition]);

  // Proximity detection: nearest building & nearest observation spot
  const nearbyBuilding: BuildingPlacement | null = useMemo(() => {
    if (viewMode !== "district") return null;
    let closest: BuildingPlacement | null = null;
    let bestDist = Infinity;
    for (const b of activeDistrict.buildings) {
      const doorX = b.x + b.interactOffsetX;
      const dist = Math.abs(playerX - doorX);
      if (dist <= b.interactRadius && dist < bestDist) {
        bestDist = dist;
        closest = b;
      }
    }
    return closest;
  }, [viewMode, activeDistrict, playerX]);

  const nearbyObservation: ObservationSpot | null = useMemo(() => {
    if (viewMode !== "district" || nearbyBuilding) return null;
    for (const obs of activeDistrict.observations) {
      if (Math.abs(playerX - obs.x) <= obs.interactRadius) {
        return obs;
      }
    }
    return null;
  }, [viewMode, activeDistrict, playerX, nearbyBuilding]);

  const openBuildingMinigame = useCallback(
    (bldg: BuildingPlacement) => {
      if (!bldg.minigameId) return;
      keysRef.current.left = false;
      keysRef.current.right = false;
      setIsWalking(false);
      runAdaptiveTransition(
        {
          style: "focus",
          tag: "AKTIVITAS INTERAKTIF",
          location: bldg.name,
          timeLabel: activeDistrict.timeOfDay,
        },
        () => {
          setActiveMinigameId(bldg.minigameId ?? null);
        }
      );
    },
    [activeDistrict.timeOfDay, runAdaptiveTransition]
  );

  const triggerBuildingInteraction = useCallback(
    (bldg: BuildingPlacement, preferMinigame = false) => {
      keysRef.current.left = false;
      keysRef.current.right = false;
      setIsWalking(false);

      if (preferMinigame && bldg.minigameId) {
        openBuildingMinigame(bldg);
        return;
      }

      if (bldg.minigameId && !bldg.storyLocationId) {
        openBuildingMinigame(bldg);
        return;
      }

      if (bldg.storyLocationId) {
        const storyLoc = locationById.get(bldg.storyLocationId);
        if (storyLoc) {
          onVisitLocation(storyLoc);
          return;
        }
      }

      if (bldg.localEvent) {
        setActiveLocalEvent(bldg.localEvent);
        setLocalVisitedIds((prev) =>
          prev.includes(bldg.id) ? prev : [...prev, bldg.id]
        );
      }
    },
    [locationById, onVisitLocation, openBuildingMinigame]
  );

  const triggerObservation = useCallback(
    (obs: ObservationSpot) => {
      keysRef.current.left = false;
      keysRef.current.right = false;
      setIsWalking(false);
      setActiveObservation(obs);
      onObserveSpot(obs.id);
    },
    [onObserveSpot]
  );

  const inputLocked =
    viewMode !== "district" ||
    transition !== null ||
    activeLocalEvent !== null ||
    activeMinigameId !== null ||
    activeObservation !== null;

  // Keyboard controls (A/D, Arrows, E/Enter, F for minigame, Esc/M)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== "district") return;

      if (activeLocalEvent || activeObservation) {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setActiveLocalEvent(null);
          setActiveObservation(null);
        }
        return;
      }

      if (activeMinigameId) {
        if (e.key === "Escape") {
          e.preventDefault();
          setActiveMinigameId(null);
        }
        return;
      }

      if (transition) return;

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      } else if (e.key === "e" || e.key === "E" || e.key === "Enter") {
        if (nearbyBuilding) {
          e.preventDefault();
          triggerBuildingInteraction(nearbyBuilding, false);
        } else if (nearbyObservation) {
          e.preventDefault();
          triggerObservation(nearbyObservation);
        }
      } else if (e.key === "f" || e.key === "F") {
        if (nearbyBuilding?.minigameId) {
          e.preventDefault();
          triggerBuildingInteraction(nearbyBuilding, true);
        }
      } else if (e.key === "Escape" || e.key === "m" || e.key === "M") {
        e.preventDefault();
        returnToCityMap();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    };

    const onBlur = () => {
      keysRef.current.left = false;
      keysRef.current.right = false;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, [
    viewMode,
    activeLocalEvent,
    activeObservation,
    activeMinigameId,
    transition,
    nearbyBuilding,
    nearbyObservation,
    triggerBuildingInteraction,
    triggerObservation,
    returnToCityMap,
  ]);

  // Smooth rAF movement, walk sprite animation & damped camera follow
  useEffect(() => {
    if (viewMode !== "district") return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const moveDir = inputLocked
        ? 0
        : (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);

      const minX = 96;
      const maxX = activeDistrict.area.worldWidth - 96;

      if (moveDir !== 0) {
        const speed = 260;
        const nextX = Math.max(
          minX,
          Math.min(maxX, playerXRef.current + moveDir * speed * dt)
        );
        playerXRef.current = nextX;
        setPlayerX(nextX);
        setFacingRight(moveDir > 0);
        setIsWalking(true);

        frameAccumRef.current += dt;
        if (frameAccumRef.current >= 0.115) {
          frameAccumRef.current = 0;
          setWalkFrame((f) => (f + 1) % 6);
        }

        if (now - lastStepDustRef.current > 240) {
          lastStepDustRef.current = now;
          const id = ++dustIdRef.current;
          setDustPuffs((prev) => [
            ...prev.slice(-4),
            { id, x: nextX - moveDir * 16, dir: moveDir },
          ]);
          window.setTimeout(() => {
            setDustPuffs((prev) => prev.filter((p) => p.id !== id));
          }, 520);
        }
      } else {
        setIsWalking(false);
        setWalkFrame(3);
      }

      const maxCam = Math.max(0, activeDistrict.area.worldWidth - viewportW);
      const targetCam = Math.max(
        0,
        Math.min(maxCam, playerXRef.current - viewportW * 0.45)
      );
      const nextCam =
        cameraXRef.current +
        (targetCam - cameraXRef.current) * Math.min(1, dt * 7.5);
      if (Math.abs(nextCam - cameraXRef.current) > 0.25) {
        cameraXRef.current = nextCam;
        setCameraX(nextCam);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, inputLocked, activeDistrict, viewportW]);

  const getDistrictProgress = useCallback(
    (district: DistrictConfig) => {
      const storyBuildings = district.buildings.filter((b) => b.storyLocationId);
      const visitedStory = storyBuildings.filter(
        (b) => b.storyLocationId && visited.includes(b.storyLocationId)
      );
      const minigameDone = district.buildings.filter(
        (b) =>
          b.minigameId && gameState.completedMinigames.includes(b.minigameId)
      ).length;
      return {
        storyTotal: storyBuildings.length,
        storyDone: visitedStory.length,
        minigameDone,
        allStoryDone:
          storyBuildings.length > 0 &&
          visitedStory.length === storyBuildings.length,
      };
    },
    [visited, gameState.completedMinigames]
  );

  // =========================================================================
  // VIEW 1: OPEN CITY MAP HUB (STADT AACHEN - 1950s)
  // =========================================================================
  if (viewMode === "city_map") {
    return (
      <div className="city-map-shell" ref={viewportRef}>
        <TransitionController transition={transition} />

        <header className="city-map-header">
          <div className="city-map-title-group">
            <span className="city-map-eyebrow font-mono">
              <Compass size={13} />
              EKSPLORASI TERBUKA · AACHEN 1955–1962
            </span>
            <h1 className="city-map-heading">{CITY_MAP_CONFIG.title}</h1>
          </div>

          <div className="city-map-progress-wrap">
            <div className="city-map-progress-pill font-mono">
              <span>
                Hari <strong>{gameState.day}</strong> · {gameState.timeSlot}
              </span>
              <span className="city-map-progress-sub">
                (Pindah distrik bebas waktu · Aktivitas {totalActivitiesDone}/
                {WORLD_OBJECTIVES.length})
              </span>
            </div>

            <button
              type="button"
              className="city-map-story-btn"
              data-testid="btn-continue-story"
              onClick={onContinueMainStory}
            >
              <BookOpen size={14} />
              <span>Cerita Utama</span>
            </button>

            {canProceedSpring && (
              <button
                type="button"
                className="city-map-spring-btn"
                data-testid="btn-proceed-spring"
                onClick={onProceedSpring}
              >
                <span>Musim Semi</span>
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </header>

        <div className="city-map-body">
          {/* Interactive Illustrated City Map */}
          <div className="city-map-board-wrap">
            <div
              className="city-map-board"
              style={{ aspectRatio: `${CITY_MAP_CONFIG.aspectRatio}` }}
            >
              <img
                src={CITY_MAP_CONFIG.mapImage}
                alt="Peta Kota Aachen 1950-an"
                className="city-map-img"
                fetchPriority="high"
                draggable={false}
              />

              {AACHEN_DISTRICTS.map((district) => {
                const prog = getDistrictProgress(district);
                const isSelected = previewDistrict.id === district.id;

                return (
                  <button
                    key={district.id}
                    type="button"
                    data-testid={`district-pin-${district.id}`}
                    className={`city-map-pin ${isSelected ? "is-active" : ""} ${
                      prog.allStoryDone ? "is-complete" : ""
                    }`}
                    style={{
                      left: `${district.pin.xPct}%`,
                      top: `${district.pin.yPct}%`,
                    }}
                    onMouseEnter={() => setHoveredDistrictId(district.id)}
                    onFocus={() => setHoveredDistrictId(district.id)}
                    onClick={() => enterDistrict(district)}
                    aria-label={`Masuk distrik ${district.name}`}
                  >
                    <span className="city-map-pin-pulse" aria-hidden="true" />
                    <img
                      src={CITY_MAP_CONFIG.pointerImage}
                      alt=""
                      className="city-map-pin-img"
                      draggable={false}
                    />
                    <span className="city-map-pin-label">
                      <span className="city-map-pin-name">{district.name}</span>
                      {prog.storyTotal > 0 ? (
                        <span
                          className={`city-map-pin-badge ${
                            prog.allStoryDone ? "done" : ""
                          }`}
                        >
                          {prog.allStoryDone ? (
                            <CheckCircle2 size={11} />
                          ) : (
                            `${prog.storyDone}/${prog.storyTotal}`
                          )}
                        </span>
                      ) : (
                        <span className="city-map-pin-badge info">
                          {prog.minigameDone > 0 ? "✓" : "Istirahat"}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Editorial Inspector + Flexible Objectives */}
          <aside className="city-map-sidebar">
            <div className="city-map-card">
              <div className="city-map-card-eyebrow font-mono">
                DISTRIK · {previewDistrict.timeOfDay.toUpperCase()}
              </div>
              <h2 className="city-map-card-title">{previewDistrict.name}</h2>
              <div className="city-map-card-sub">
                {previewDistrict.germanSubtitle}
              </div>
              <p className="city-map-card-desc">{previewDistrict.description}</p>

              <div className="city-map-bldg-list">
                {previewDistrict.buildings.map((b) => {
                  const isStoryDone = b.storyLocationId
                    ? visited.includes(b.storyLocationId)
                    : localVisitedIds.includes(b.id);
                  const isMgDone = b.minigameId
                    ? gameState.completedMinigames.includes(b.minigameId)
                    : false;
                  const isDone = isStoryDone || isMgDone;

                  return (
                    <div
                      key={b.id}
                      className={`city-map-bldg-item ${isDone ? "done" : ""}`}
                    >
                      <span className="city-map-bldg-dot">
                        {isDone ? (
                          <CheckCircle2 size={14} />
                        ) : b.minigameId ? (
                          <Gamepad2 size={14} />
                        ) : (
                          <DoorOpen size={14} />
                        )}
                      </span>
                      <div className="city-map-bldg-text">
                        <div className="city-map-bldg-name">{b.name}</div>
                        <div className="city-map-bldg-sub">{b.subtitle}</div>
                      </div>
                      <span className="city-map-bldg-tag font-mono">
                        {isDone
                          ? "Selesai"
                          : b.minigameId
                            ? "Mini-game"
                            : "Cerita"}
                      </span>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                className="city-map-enter-btn"
                data-testid={`btn-enter-${previewDistrict.id}`}
                onClick={() => enterDistrict(previewDistrict)}
              >
                <DoorOpen size={16} />
                <span>Masuk ke {previewDistrict.name}</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Flexible Objectives / Daily Clues (Non-Linear Guidance) */}
            <div className="city-map-list-panel">
              <div className="city-map-list-title font-mono">
                TUJUAN & KEGIATAN FLEKSIBEL (URUTAN BEBAS)
              </div>
              <div className="city-map-list-items">
                {WORLD_OBJECTIVES.map((obj) => {
                  const done =
                    obj.checkType === "storyLocation"
                      ? visited.includes(obj.targetId)
                      : obj.checkType === "minigame"
                        ? gameState.completedMinigames.includes(obj.targetId)
                        : gameState.observedSpots.includes(obj.targetId);
                  const targetDistrict = AACHEN_DISTRICTS.find(
                    (d) => d.id === obj.districtId
                  );

                  return (
                    <button
                      key={obj.id}
                      type="button"
                      className={`city-map-list-btn ${done ? "is-done" : ""}`}
                      onMouseEnter={() => setHoveredDistrictId(obj.districtId)}
                      onClick={() => targetDistrict && enterDistrict(targetDistrict)}
                    >
                      <span className="city-map-obj-left">
                        <span className="city-map-list-btn-name">
                          {obj.title}
                        </span>
                        <span className="city-map-obj-hint">{obj.hint}</span>
                      </span>
                      <span
                        className={`city-map-list-btn-status font-mono ${
                          done ? "done" : ""
                        }`}
                      >
                        {done ? "✓" : "→"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VIEW 2: DISTRICT SIDE-SCROLLING EXPLORATION + MINI-GAMES (CLEAN FLAT SKY)
  // =========================================================================
  const { area, buildings, observations } = activeDistrict;

  return (
    <div
      className="district-viewport"
      ref={viewportRef}
      style={{ background: area.backdrop.skyGradient }}
    >
      <TransitionController transition={transition} />

      {/* Top Navigation & Area Pill */}
      <div className="district-top-bar">
        <button
          type="button"
          className="district-back-btn"
          data-testid="btn-back-city-map"
          onClick={returnToCityMap}
        >
          <MapIcon size={15} />
          <span>Kembali ke Peta Kota</span>
        </button>

        <div className="district-area-pill">
          <span className="district-area-name">{activeDistrict.name}</span>
          <span className="district-area-sub font-mono">
            Hari {gameState.day} · {gameState.timeSlot}
          </span>
        </div>

        {canProceedSpring && (
          <button
            type="button"
            className="city-map-spring-btn"
            data-testid="btn-proceed-spring"
            onClick={onProceedSpring}
          >
            <span>Musim Semi</span>
            <ArrowRight size={15} />
          </button>
        )}
      </div>

      {/* Subtle Toast Note */}
      {toastNote && (
        <div className="district-arrival-banner" role="status">
          <Sparkles size={14} />
          <span>{toastNote}</span>
        </div>
      )}

      {/* LAYER 1: CLEAN FLAT WATERCOLOR SKY & SOFT DISTANT HORIZON BAND */}
      <div
        className="district-flat-horizon"
        style={{
          bottom: area.groundY,
          background: `linear-gradient(180deg, transparent 0%, ${area.backdrop.horizonColor}55 100%)`,
        }}
        aria-hidden="true"
      />

      {/* LAYER 2 & 3: MAIN WORLD PLANE (ROAD + BUILDINGS + OBSERVATIONS + HABIBIE) */}
      <div
        className="district-world-layer"
        style={{
          width: area.worldWidth,
          transform: `translate3d(${-cameraX}px, 0, 0)`,
        }}
      >
        {/* Ground Plane */}
        <div
          className="district-ground-strip"
          style={{
            height: area.groundY,
            background: `linear-gradient(180deg, ${area.backdrop.curbColor} 0px, ${area.backdrop.curbColor} 10px, ${area.backdrop.roadColor} 12px, #5c544b 100%)`,
          }}
          aria-hidden="true"
        />

        {/* Environmental Observation Spots */}
        {observations.map((obs) => {
          const isNearObs = nearbyObservation?.id === obs.id;
          const isObserved = gameState.observedSpots.includes(obs.id);
          return (
            <button
              key={obs.id}
              type="button"
              className={`district-obs-marker ${isNearObs ? "is-near" : ""} ${
                isObserved ? "is-done" : ""
              }`}
              style={{ left: obs.x, bottom: area.groundY + 18 }}
              onClick={() => triggerObservation(obs)}
              aria-label={`Amati ${obs.label}`}
            >
              <Eye size={14} />
              <span>{obs.label}</span>
              {isNearObs && <span className="district-key-cap font-mono">E</span>}
            </button>
          );
        })}

        {/* Architectural Buildings (Lighting-Harmonized) */}
        {buildings.map((bldg) => {
          const isStoryDone = bldg.storyLocationId
            ? visited.includes(bldg.storyLocationId)
            : localVisitedIds.includes(bldg.id);
          const isMgDone = bldg.minigameId
            ? gameState.completedMinigames.includes(bldg.minigameId)
            : false;
          const isNear = nearbyBuilding?.id === bldg.id;
          const renderedH = Math.round(bldg.height * bldg.scale);

          return (
            <div
              key={bldg.id}
              data-testid={`bldg-${bldg.storyLocationId ?? bldg.id}`}
              className={`district-building ${isNear ? "is-near" : ""}`}
              style={{
                left: bldg.x,
                bottom: area.groundY + bldg.groundYOffset,
              }}
            >
              {/* Floating Proximity Action Prompt right above doorway */}
              {isNear && !activeLocalEvent && !activeMinigameId && (
                <div
                  className="district-prompt-stack"
                  style={{ left: `calc(50% + ${bldg.interactOffsetX}px)` }}
                >
                  <button
                    type="button"
                    className="district-interact-prompt-inline"
                    onClick={() => triggerBuildingInteraction(bldg, false)}
                  >
                    <span className="district-key-cap font-mono">E</span>
                    <span>
                      {bldg.storyLocationId
                        ? isStoryDone
                          ? `Kunjungi Lagi · ${bldg.name}`
                          : `Masuk · ${bldg.name}`
                        : bldg.minigameLabel ?? `Masuk · ${bldg.name}`}
                    </span>
                  </button>

                  {bldg.minigameId && bldg.storyLocationId && (
                    <button
                      type="button"
                      className="district-minigame-prompt-inline"
                      data-testid={`btn-minigame-${bldg.minigameId}`}
                      onClick={() => triggerBuildingInteraction(bldg, true)}
                    >
                      <span className="district-key-cap font-mono">F</span>
                      <Gamepad2 size={13} />
                      <span>
                        {bldg.minigameLabel ?? "Mini-game"}
                        {isMgDone ? " ✓" : ""}
                      </span>
                    </button>
                  )}
                </div>
              )}

              {/* Building Sprite with shared lighting harmony filter */}
              <button
                type="button"
                className="district-building-hit"
                onClick={() => {
                  if (isNear) {
                    triggerBuildingInteraction(bldg, false);
                  } else {
                    const doorX = bldg.x + bldg.interactOffsetX;
                    setFacingRight(doorX >= playerXRef.current);
                    flashToast(
                      `Dekati pintu ${bldg.name} lalu tekan [E] atau klik lagi`
                    );
                  }
                }}
                aria-label={`${bldg.name} — ${bldg.subtitle}`}
              >
                <div className="district-building-shadow" aria-hidden="true" />
                <img
                  src={bldg.asset}
                  alt={bldg.name}
                  className="district-building-img"
                  style={{
                    height: renderedH,
                    filter: bldg.lightingFilter ?? area.backdrop.spriteHarmonyFilter,
                  }}
                  draggable={false}
                />
              </button>

              <div
                className={`district-building-plaque ${isNear ? "is-near" : ""}`}
              >
                <span className="district-plaque-name">{bldg.name}</span>
                {(isStoryDone || isMgDone) && (
                  <CheckCircle2 size={13} className="district-plaque-check" />
                )}
              </div>
            </div>
          );
        })}

        {/* Footstep Dust Puffs */}
        {dustPuffs.map((puff) => (
          <div
            key={puff.id}
            className="footstep-dust-puff"
            style={{ left: puff.x, bottom: area.groundY - 22 }}
            aria-hidden="true"
          />
        ))}

        {/* Habibie Walking Sprite (Lighting-Harmonized) */}
        <div
          className="district-player"
          style={{
            left: playerX,
            bottom: area.groundY - 24,
            height: area.playerHeight,
          }}
        >
          <div className="district-player-shadow" aria-hidden="true" />
          <img
            src={WALK_FRAMES.kasual[walkFrame] ?? WALK_FRAMES.kasual[3]}
            alt="Rudy Habibie berjalan di kawasan Aachen"
            className={`district-player-sprite ${isWalking ? "is-walking" : ""}`}
            style={{
              height: area.playerHeight,
              width: "auto",
              objectFit: "contain",
              filter: area.backdrop.spriteHarmonyFilter,
              transform: `${facingRight ? "scaleX(1)" : "scaleX(-1)"} translateY(${
                isWalking && (walkFrame === 1 || walkFrame === 4) ? "-2px" : "0px"
              })`,
            }}
            draggable={false}
          />
        </div>
      </div>

      {/* Shared Directional Sunlight Overlay (Unifies Backdrop + Buildings + Habibie) */}
      <div
        className="district-ambient-light"
        style={{ background: area.backdrop.ambientLight }}
        aria-hidden="true"
      />

      {/* BOTTOM ON-SCREEN CONTROLS */}
      <div className="district-controls-bar">
        <div className="district-walk-pad">
          <button
            type="button"
            className="district-pad-btn"
            aria-label="Jalan ke Kiri"
            onPointerDown={() => {
              if (!inputLocked) keysRef.current.left = true;
            }}
            onPointerUp={() => {
              keysRef.current.left = false;
            }}
            onPointerLeave={() => {
              keysRef.current.left = false;
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            className="district-pad-btn"
            aria-label="Jalan ke Kanan"
            onPointerDown={() => {
              if (!inputLocked) keysRef.current.right = true;
            }}
            onPointerUp={() => {
              keysRef.current.right = false;
            }}
            onPointerLeave={() => {
              keysRef.current.right = false;
            }}
          >
            <ArrowRight size={18} />
          </button>
          <span className="district-controls-hint font-mono">
            A/D Jalan · E Masuk · F Mini-game · Esc Peta
          </span>
        </div>

        <div className="district-action-group">
          {nearbyBuilding?.minigameId &&
            nearbyBuilding.storyLocationId &&
            !activeMinigameId && (
              <button
                type="button"
                className="district-action-btn secondary"
                onClick={() => triggerBuildingInteraction(nearbyBuilding, true)}
              >
                <Gamepad2 size={15} />
                <span>{nearbyBuilding.minigameLabel ?? "Mini-game"}</span>
                <span className="district-key-cap font-mono">F</span>
              </button>
            )}

          {nearbyBuilding && !activeLocalEvent && !activeMinigameId && (
            <button
              type="button"
              className="district-action-btn"
              data-testid="btn-interact-spot"
              onClick={() => triggerBuildingInteraction(nearbyBuilding, false)}
            >
              <DoorOpen size={16} />
              <span>
                {nearbyBuilding.storyLocationId
                  ? `Masuk ${nearbyBuilding.name}`
                  : nearbyBuilding.minigameLabel ?? nearbyBuilding.name}
              </span>
              <span className="district-key-cap font-mono">E</span>
            </button>
          )}

          {nearbyObservation && !activeObservation && (
            <button
              type="button"
              className="district-action-btn"
              onClick={() => triggerObservation(nearbyObservation)}
            >
              <Eye size={15} />
              <span>Amati {nearbyObservation.label}</span>
              <span className="district-key-cap font-mono">E</span>
            </button>
          )}
        </div>
      </div>

      {/* IN-PLACE OBSERVATION CARD (Short Environmental Storytelling) */}
      {activeObservation && (
        <div
          className="district-obs-card"
          role="dialog"
          aria-label={activeObservation.label}
        >
          <div className="district-obs-card-head">
            <span className="font-mono">
              <Eye size={13} /> OBSERVASI · {activeObservation.label}
            </span>
            <button
              type="button"
              className="district-event-close"
              onClick={() => setActiveObservation(null)}
              aria-label="Tutup observasi"
            >
              <X size={16} />
            </button>
          </div>
          <p className="district-obs-card-text">{activeObservation.note}</p>
        </div>
      )}

      {/* LOCAL BUILDING EVENT MODAL */}
      {activeLocalEvent && (
        <div
          className="district-event-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeLocalEvent.title}
        >
          <div className="district-event-card">
            <div className="district-event-header">
              <div>
                <div className="district-event-badge font-mono">
                  {activeLocalEvent.badge}
                </div>
                <h3 className="district-event-title">{activeLocalEvent.title}</h3>
              </div>
              <button
                type="button"
                className="district-event-close"
                onClick={() => setActiveLocalEvent(null)}
                aria-label="Tutup dialog lokasi"
              >
                <X size={18} />
              </button>
            </div>
            <div className="district-event-body">
              {activeLocalEvent.lines.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
              {activeLocalEvent.quote && (
                <blockquote className="district-event-quote">
                  {activeLocalEvent.quote}
                </blockquote>
              )}
            </div>
            <div className="district-event-footer">
              <button
                type="button"
                className="district-event-ok"
                onClick={() => setActiveLocalEvent(null)}
              >
                Lanjutkan Eksplorasi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODULAR DISTRICT MINI-GAME MODAL */}
      {activeMinigameId && (
        <DistrictMinigames
          minigameId={activeMinigameId}
          currentDm={gameState.dm}
          currentHealth={gameState.health}
          hasSelimutWol={gameState.flags.selimutWol}
          onClose={() => setActiveMinigameId(null)}
          onComplete={(result) => {
            setActiveMinigameId(null);
            onCompleteMinigame(result);
            flashToast(result.summary);
          }}
        />
      )}
    </div>
  );
};
