import React from "react";
import {
  BookMarked,
  Coins,
  Compass,
  FastForward,
  Heart,
  History,
  Menu,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { GameState, StatDelta } from "../engine/types";
import { countMainJournals, GAME_CONFIG } from "../engine/gameRules";

interface HudBarProps {
  state: GameState;
  chapterLabel: string;
  deltas: StatDelta[];
  journalPulse: boolean;
  muted: boolean;
  onOpenJournal: () => void;
  onOpenBacklog: () => void;
  onOpenPause: () => void;
  onToggleMute: () => void;
  onSkip?: () => void;
  showSkip?: boolean;
  onOpenMap?: () => void;
  showMapBtn?: boolean;
}

export const HudBar: React.FC<HudBarProps> = ({
  state,
  chapterLabel,
  deltas,
  journalPulse,
  muted,
  onOpenJournal,
  onOpenBacklog,
  onOpenPause,
  onToggleMute,
  onSkip,
  showSkip,
  onOpenMap,
  showMapBtn,
}) => {
  const mainJournalCount = countMainJournals(state.unlockedJournals);
  const healthColor =
    state.health <= GAME_CONFIG.CRITICAL_HEALTH
      ? "#b91c1c"
      : state.health <= 45
        ? "#b45309"
        : "#15803d";

  return (
    <>
      {/* Full-bleed floating HUD — zero SaaS top navbar */}
      <header className="hud-floating" data-testid="hud-bar">
        <div className="hud-cluster-left">
          <span className="hud-chapter-tag" data-testid="hud-chapter">
            {chapterLabel}
          </span>

          <div className="hud-stat-chip" title="Health Rudy (Kritis jika ≤ 25)">
            <Heart size={14} color={healthColor} fill={healthColor} />
            <div className="health-track-dark">
              <div
                className="health-fill"
                style={{ width: `${state.health}%`, backgroundColor: healthColor }}
              />
              <div className="health-critical-mark" title="Batas Kritis (25)" />
            </div>
            <span
              className="font-mono"
              data-testid="hud-health"
              style={{ fontSize: 11.5, fontWeight: 700, color: healthColor }}
            >
              {state.health}/100
            </span>
          </div>

          <span className="hud-stat-chip" data-testid="hud-dm" title="Saldo Deutsche Mark">
            <Coins size={13} color="#78350f" />
            <span>{state.dm} DM</span>
          </span>
        </div>

        <div className="hud-cluster-right">
          {showMapBtn && onOpenMap && (
            <button
              className="hud-float-btn"
              data-testid="btn-open-map"
              onClick={onOpenMap}
              title="Buka Peta Kota Aachen (Eksplorasi Bebas)"
            >
              <Compass size={14} color="#1e3a5f" />
              <span>Peta Kota</span>
            </button>
          )}

          <button
            className={`hud-float-btn ${journalPulse ? "pulse" : ""}`}
            data-testid="btn-journal"
            onClick={onOpenJournal}
          >
            <BookMarked size={14} color="#1e3a5f" />
            <span>Jurnal {mainJournalCount}/18</span>
          </button>

          <button className="hud-float-btn" data-testid="btn-backlog" onClick={onOpenBacklog}>
            <History size={14} />
            <span>Riwayat</span>
          </button>

          {showSkip && onSkip && (
            <button
              className="hud-float-btn hud-skip-btn"
              data-testid="btn-skip"
              onClick={onSkip}
              title="Skip cepat ke pilihan / adegan berikutnya"
            >
              <FastForward size={14} />
              <span>Skip</span>
            </button>
          )}

          <button className="hud-float-btn" onClick={onToggleMute} aria-label="Toggle Audio">
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>

          <button
            className="hud-float-btn"
            data-testid="btn-pause"
            aria-label="Menu Jeda"
            onClick={onOpenPause}
          >
            <Menu size={14} />
          </button>
        </div>
      </header>

      {deltas.length > 0 && (
        <div className="delta-stack" data-testid="stat-deltas">
          {deltas.map((d, i) => (
            <div key={`${d.label}-${i}`} className={`delta-badge ${d.positive ? "pos" : "neg"}`}>
              {d.label}
            </div>
          ))}
        </div>
      )}
    </>
  );
};
