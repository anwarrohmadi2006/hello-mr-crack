import React from "react";
import { Play, RotateCcw, Award, FolderOpen, Volume2, VolumeX } from "lucide-react";
import type { GameState } from "../engine/types";
import { loadUnlockedEndings } from "../engine/gameRules";

interface TitleScreenProps {
  savedState: GameState | null;
  savedChapterLabel?: string;
  muted: boolean;
  onToggleMute: () => void;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenLoad: () => void;
  onCredits: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  savedState,
  savedChapterLabel,
  muted,
  onToggleMute,
  onNewGame,
  onContinue,
  onOpenLoad,
  onCredits,
}) => {
  const unlockedEndingsCount = loadUnlockedEndings().length;
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        background: "#141c2b",
      }}
    >
      {/* Full-bleed cinematic watercolor backdrop (LCP image) */}
      <img
        src="/assets/bg/bg01_bandara_kemayoran.webp?v=5"
        alt="Bandara Kemayoran 1955"
        className="stage-bg stage-bg-alive"
        fetchPriority="high"
        style={{ opacity: 0.94 }}
      />

      {/* Directional warm-ink gradient on left for crisp editorial title readability */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(95deg, rgba(16, 23, 36, 0.88) 0%, rgba(16, 23, 36, 0.68) 42%, rgba(16, 23, 36, 0.16) 76%, rgba(16, 23, 36, 0.25) 100%)",
          zIndex: 2,
        }}
      />

      {/* Rudy standing naturally on the right */}
      <div className="title-rudy-wrap">
        <img
          src="/assets/char/winter/senyum_tipis.webp?v=5"
          alt="Rudy (B.J. Habibie) — Kostum Musim Dingin Aachen"
          style={{
            height: "100%",
            width: "auto",
            objectFit: "contain",
            filter: "drop-shadow(0 20px 36px rgba(0, 0, 0, 0.45))",
          }}
        />
      </div>

      {/* Audio toggle floating top-right */}
      <button
        className="hud-float-btn"
        onClick={onToggleMute}
        style={{ position: "absolute", top: 22, right: 26, zIndex: 10 }}
        aria-label="Toggle Audio"
      >
        {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
        <span>{muted ? "Suara Mati" : "Suara"}</span>
      </button>

      {/* Left editorial title & understated indie game menu */}
      <div
        style={{
          position: "relative",
          zIndex: 6,
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 clamp(32px, 6vw, 86px)",
          maxWidth: 620,
          color: "#faf7f2",
        }}
      >
        <div
          className="font-mono"
          style={{
            fontSize: 12,
            letterSpacing: "0.24em",
            color: "#e2d6c1",
            textTransform: "uppercase",
            marginBottom: 14,
          }}
        >
          Aachen · 1955 – 1962
        </div>

        <h1
          className="font-display"
          style={{
            fontSize: "clamp(42px, 5.8vw, 68px)",
            lineHeight: 1.04,
            margin: "0 0 10px",
            color: "#faf7f2",
            textShadow: "0 6px 24px rgba(0, 0, 0, 0.4)",
          }}
        >
          Hello Mr. Crack
        </h1>

        <p
          className="font-display"
          style={{
            fontStyle: "italic",
            fontSize: "clamp(17px, 2vw, 22px)",
            color: "#e2d6c1",
            margin: "0 0 22px",
          }}
        >
          Echoes of the Sky
        </p>

        <p
          style={{
            fontSize: 15,
            lineHeight: 1.72,
            color: "rgba(241, 236, 226, 0.84)",
            margin: "0 0 34px",
            maxWidth: 460,
          }}
        >
          Sebuah kisah interaktif masa muda B.J. Habibie di RWTH Aachen—tentang
          dinginnya musim salju, lembar surat dari rumah, dan keberanian menjaga
          cita-cita di atas batas tubuh.
        </p>

        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 12,
          }}
        >
          <button
            className="title-menu-item primary"
            data-testid="btn-new-game"
            onClick={onNewGame}
          >
            <Play size={16} />
            <span>Mulai Baru</span>
          </button>

          <button
            className="title-menu-item"
            data-testid="btn-continue"
            disabled={!savedState}
            onClick={onContinue}
          >
            <RotateCcw size={15} />
            <span>
              {savedState
                ? `Lanjutkan (${savedChapterLabel ?? savedState.currentSceneId})`
                : "Lanjutkan"}
            </span>
          </button>

          <button
            className="title-menu-item"
            data-testid="btn-open-load"
            onClick={onOpenLoad}
          >
            <FolderOpen size={15} />
            <span>Muat Permainan (Slot)</span>
          </button>

          <button
            className="title-menu-item"
            data-testid="btn-credits"
            onClick={onCredits}
          >
            <Award size={15} />
            <span>Kredit &amp; Fakta Sejarah</span>
          </button>
        </nav>

        <div
          className="font-mono"
          style={{
            position: "absolute",
            bottom: 24,
            left: "clamp(32px, 6vw, 86px)",
            fontSize: 11,
            color: "rgba(226, 214, 193, 0.72)",
            letterSpacing: "0.06em",
          }}
        >
          Kelompok 5 · 2026 · Akhir Cerita Terbuka: {unlockedEndingsCount}/5
        </div>
      </div>
    </div>
  );
};
