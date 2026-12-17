import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BG_ASSETS,
  RUDY_KASUAL_EXPRESSIONS,
  RUDY_PASIEN_EXPRESSIONS,
  SPRITE_ASSETS,
  resolveRudyExpression,
  resolveSpeakerSpriteId,
} from "../engine/assetRegistry";

interface StageCanvasProps {
  bgId: string;
  sceneId: string;
  stepIndex: number;
  chapterId: string;
  filter: "none" | "sepia" | "cold";
  sprites: string[];
  activeSpeaker?: string;
  activeText?: string;
  activeDirection?: string;
  lowHealth: boolean;
}

const ArchivalNpcTag: React.FC<{
  id: string;
  name: string;
  role: string;
  accent: string;
  speaking: boolean;
}> = ({ id, name, role, speaking }) => (
  <div
    data-testid={`sprite-placeholder-${id}`}
    style={{
      marginBottom: 196,
      background: speaking
        ? "rgba(248, 244, 236, 0.94)"
        : "rgba(248, 244, 236, 0.78)",
      border: "1px solid rgba(28, 34, 41, 0.22)",
      borderRadius: 4,
      padding: "9px 15px",
      color: "#1c2229",
      boxShadow: "0 8px 20px rgba(18, 24, 34, 0.16)",
      minWidth: 170,
      textAlign: "left",
    }}
  >
    <div
      className="font-display"
      style={{ fontSize: 15.5, fontWeight: 700, color: "#1c2229" }}
    >
      {name}
    </div>
    <div
      className="font-mono"
      style={{ fontSize: 10.5, color: "#475569", marginTop: 2 }}
    >
      {role}
    </div>
  </div>
);

export const StageCanvas: React.FC<StageCanvasProps> = ({
  bgId,
  sceneId,
  stepIndex,
  chapterId,
  filter,
  sprites,
  activeSpeaker,
  activeText,
  activeDirection,
  lowHealth,
}) => {
  const [brokenBg, setBrokenBg] = useState<Record<string, boolean>>({});
  const [brokenSprites, setBrokenSprites] = useState<Record<string, boolean>>({});

  // 1. Double-buffered, pre-decoded 950ms cinematic dissolve (zero 1-frame flash!)
  const [displayedBgId, setDisplayedBgId] = useState<string>(bgId);
  const [incomingBgId, setIncomingBgId] = useState<string | null>(null);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (bgId === displayedBgId) return;
    let cancelled = false;
    const targetSrc = BG_ASSETS[bgId]?.src;

    const startDissolve = () => {
      if (cancelled) return;
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
      setIncomingBgId(bgId);
      transitionTimerRef.current = window.setTimeout(() => {
        setDisplayedBgId(bgId);
        setIncomingBgId(null);
        transitionTimerRef.current = null;
      }, 960);
    };

    if (targetSrc) {
      const preloader = new Image();
      preloader.src = targetSrc;
      if (typeof preloader.decode === "function") {
        preloader.decode().then(startDissolve).catch(startDissolve);
      } else {
        preloader.onload = startDissolve;
        preloader.onerror = startDissolve;
      }
    } else {
      startDissolve();
    }

    return () => {
      cancelled = true;
    };
  }, [bgId, displayedBgId]);

  // 2. Random Blinking (every 3–6s, 130ms blink using tutup_mata.webp!)
  const [isBlinking, setIsBlinking] = useState(false);
  useEffect(() => {
    let blinkTimeout = 0;
    let openTimeout = 0;
    const scheduleBlink = () => {
      const delay = 3000 + Math.random() * 3200;
      blinkTimeout = window.setTimeout(() => {
        setIsBlinking(true);
        openTimeout = window.setTimeout(() => {
          setIsBlinking(false);
          scheduleBlink();
        }, 130);
      }, delay);
    };
    scheduleBlink();
    return () => {
      window.clearTimeout(blinkTimeout);
      window.clearTimeout(openTimeout);
    };
  }, []);

  // 3. 2.5D Mouse Parallax (subtle ±5px bg, opposite ±10px portraits)
  const [mouseNorm, setMouseNorm] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      setMouseNorm({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // 4. Decaying Screen Shake on dramatic beats (Dieter wall slam, coughing blood, hospital alert)
  const [shakeKey, setShakeKey] = useState(0);
  useEffect(() => {
    const lower = `${activeText ?? ""} ${activeDirection ?? ""}`.toLowerCase();
    const isDramaticBeat =
      (sceneId === "bab4_2a" && stepIndex === 0) ||
      (sceneId === "bab10_1" && stepIndex === 0) ||
      (sceneId === "bab10_2" && stepIndex === 0) ||
      (sceneId === "h1_hospital" && stepIndex === 0) ||
      lower.includes("menghantamkan") ||
      lower.includes("batuk darah") ||
      lower.includes("sombong!");
    if (isDramaticBeat) {
      setShakeKey((k) => k + 1);
    }
  }, [sceneId, stepIndex, activeText, activeDirection]);

  // 5. Slow Dramatic Dolly-In on emotional scenes
  const isDramaticDolly =
    filter === "sepia" ||
    sceneId === "bab7_2" ||
    sceneId === "bab10_2" ||
    sceneId === "epilog_2";

  const bgInfo = BG_ASSETS[displayedBgId] ?? {
    id: displayedBgId,
    label: displayedBgId,
    src: null,
    expectedFile: `${displayedBgId}.webp`,
  };
  const incomingBgInfo = incomingBgId ? BG_ASSETS[incomingBgId] : null;

  const speakingSpriteId = resolveSpeakerSpriteId(activeSpeaker, sprites);

  const { leftId, rightId } = useMemo(() => {
    const isRudy = (id: string) =>
      id === "rudy_kasual" || id === "rudy_pasien" || id === "rudy_kecil";

    const rudyInScene = sprites.find(isRudy) ?? null;
    const npcs = sprites.filter((id) => !isRudy(id));

    let right: string | null = null;
    if (speakingSpriteId && !isRudy(speakingSpriteId)) {
      right = speakingSpriteId;
    } else if (npcs.length > 0) {
      right = npcs[0];
    }

    if (!rudyInScene && npcs.length >= 2) {
      return { leftId: npcs[0], rightId: npcs[1] };
    }

    return { leftId: rudyInScene, rightId: right };
  }, [sprites, speakingSpriteId]);

  // Strictly outdoor-only atmospheric particles
  const particleMode: "snow" | "blossom" | "motes" | "none" =
    bgId === "bg10_alun_alun_gereja" && (chapterId === "bab3" || chapterId === "bab4")
      ? "snow"
      : bgId === "bg16_taman_aachen_musim_semi"
        ? "blossom"
        : bgId === "bg01_bandara_kemayoran" ||
            bgId === "bg02_halaman_parepare" ||
            bgId === "bg24_jalan_jakarta_1962" ||
            bgId === "bg26_teras_besari_malam"
          ? "motes"
          : "none";

  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: (i * 21 + 5) % 100,
        delay: (i * 0.48) % 6,
        duration: 6 + (i % 5) * 1.4,
        size: particleMode === "snow" ? 4 + (i % 4) * 2 : 6 + (i % 4) * 2,
      })),
    [particleMode]
  );

  const renderPortrait = (spId: string, side: "left" | "right") => {
    const info = SPRITE_ASSETS[spId] ?? {
      id: spId,
      displayName: spId,
      roleTag: "Karakter",
      src: null,
      expectedFile: `char/npc/${spId}.webp`,
      accentColor: "#1c2229",
    };

    const isSpeaking =
      speakingSpriteId === spId ||
      (!speakingSpriteId && ((side === "left" && !rightId) || (side === "right" && !leftId)));

    let imgSrc = info.src;
    if (spId === "rudy_kasual" || spId === "rudy_pasien") {
      imgSrc = resolveRudyExpression(
        spId,
        isSpeaking ? activeText : "",
        isSpeaking ? activeDirection : "",
        chapterId,
        bgId
      );
      // Apply natural random blink when Rudy is wearing kasual or pasien outfit
      if (isBlinking && imgSrc && !imgSrc.includes("/winter/")) {
        imgSrc =
          spId === "rudy_pasien"
            ? RUDY_PASIEN_EXPRESSIONS.tutup_mata
            : RUDY_KASUAL_EXPRESSIONS.tutup_mata;
      }
    }

    const isRight = side === "right";
    const popKey = isSpeaking ? `${sceneId}-${stepIndex}-${spId}` : spId;

    return (
      <div
        key={`${side}-${spId}`}
        className={`portrait-slot portrait-${side} portrait-enter-smooth ${isSpeaking ? "speaking" : "listening"}`}
      >
        <div
          key={popKey}
          className={`${side === "left" ? "portrait-breathe-left" : "portrait-breathe-right"} ${
            isSpeaking && activeSpeaker ? "portrait-pop" : ""
          }`}
        >
          {imgSrc && !brokenSprites[spId] ? (
            <div className="portrait-bust-crop">
              <img
                src={imgSrc}
                alt={info.displayName}
                className={`portrait-bust-img ${isRight ? "facing-left" : "facing-right"}`}
                onError={() =>
                  setBrokenSprites((prev) => ({ ...prev, [spId]: true }))
                }
              />
            </div>
          ) : (
            <ArchivalNpcTag
              id={spId}
              name={info.displayName}
              role={info.roleTag}
              accent={info.accentColor}
              speaking={isSpeaking}
            />
          )}
        </div>
      </div>
    );
  };

  const bgFilterClass =
    filter === "sepia"
      ? "filter-sepia"
      : filter === "cold"
        ? "filter-cold"
        : "";

  return (
    <div
      key={shakeKey > 0 ? `shake-${shakeKey}` : "stage-static"}
      className={`stage-layer ${shakeKey > 0 ? "stage-shake" : ""}`}
      data-testid="stage-layer"
    >
      {/* 2.5D Mouse Parallax Background Wrapper */}
      <div
        style={{
          position: "absolute",
          inset: -12,
          transform: `translate3d(${mouseNorm.x * -5}px, ${mouseNorm.y * -3}px, 0)`,
          transition: "transform 180ms ease-out",
        }}
      >
        {/* Base solid background (held steady until incoming dissolves completely) */}
        {bgInfo.src && !brokenBg[displayedBgId] ? (
          <img
            key={`base-${displayedBgId}`}
            src={bgInfo.src}
            alt={bgInfo.label}
            fetchPriority="high"
            decoding="async"
            className={`stage-bg ${
              isDramaticDolly ? "stage-dolly" : "stage-bg-alive"
            } ${bgFilterClass}`}
            onError={() =>
              setBrokenBg((prev) => ({ ...prev, [displayedBgId]: true }))
            }
          />
        ) : (
          <div
            data-testid="bg-placeholder"
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "linear-gradient(145deg, #1d2738 0%, #131b28 100%)",
              color: "#f1ece2",
            }}
          >
            <div className="font-display" style={{ fontSize: 22 }}>
              {bgInfo.label}
            </div>
          </div>
        )}

        {/* Incoming pre-decoded background dissolving smoothly on top (950ms) */}
        {incomingBgInfo?.src && incomingBgId && !brokenBg[incomingBgId] && (
          <img
            key={`in-${incomingBgId}`}
            src={incomingBgInfo.src}
            alt=""
            className={`stage-bg bg-crossfade-in ${bgFilterClass}`}
            onError={() =>
              setBrokenBg((prev) => ({ ...prev, [incomingBgId]: true }))
            }
          />
        )}
      </div>

      {particleMode !== "none" && (
        <div className="atmosphere-layer" aria-hidden="true">
          {particles.map((pt) => (
            <span
              key={pt.id}
              className={`atmo-particle atmo-${particleMode}`}
              style={{
                left: `${pt.left}%`,
                width: pt.size,
                height: pt.size,
                animationDelay: `${pt.delay}s`,
                animationDuration: `${pt.duration}s`,
              }}
            />
          ))}
        </div>
      )}

      {(filter === "sepia" || filter === "cold") && (
        <>
          <div className="letterbox-top" />
          <div className="letterbox-bottom" />
        </>
      )}

      <div className={`stage-vignette ${lowHealth ? "low-health" : ""}`} />

      {/* 2.5D Mouse Parallax Portraits Wrapper (opposite direction ±10px) */}
      <div
        className="portraits-stage"
        style={{
          transform: `translate3d(${mouseNorm.x * 10}px, ${mouseNorm.y * 4}px, 0)`,
          transition: "transform 180ms ease-out",
        }}
      >
        {leftId && renderPortrait(leftId, "left")}
        {rightId && renderPortrait(rightId, "right")}
      </div>
    </div>
  );
};
