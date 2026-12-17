import React from "react";
import { Award, RotateCcw, Home } from "lucide-react";
import type { EndingDef, GameState, StoryData } from "../engine/types";
import { countMainJournals, recordUnlockedEnding } from "../engine/gameRules";
import { BG_ASSETS } from "../engine/assetRegistry";

interface EndingViewProps {
  ending: EndingDef;
  state: GameState;
  onGoCredits: () => void;
}

export const EndingView: React.FC<EndingViewProps> = ({
  ending,
  state,
  onGoCredits,
}) => {
  const bg = BG_ASSETS[ending.bg]?.src;
  const mainJournals = countMainJournals(state.unlockedJournals);
  const unlockedEndings = recordUnlockedEnding(ending.id);
  const ALL_ENDING_TITLES: { id: string; title: string }[] = [
    { id: "TRUE", title: "Langit yang Menjawab Janji" },
    { id: "BEST", title: "Semangat Pantang Menyerah" },
    { id: "GOOD", title: "Lentera di Tengah Musim Dingin" },
    { id: "NEUTRAL", title: "Jejak Sunyi di Perantauan" },
    { id: "BAD", title: "Mimpi yang Terlepas" },
  ];

  return (
    <div
      data-testid="ending-view"
      data-ending-id={ending.id}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "#141d2c",
      }}
    >
      {bg && (
        <img
          src={bg}
          alt={ending.title}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: 0.35,
            filter: "sepia(0.35)",
          }}
        />
      )}

      <div
        className="paper-modal"
        style={{ position: "relative", zIndex: 5, maxWidth: 740 }}
      >
        <div
          className="font-mono"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12,
            color: "#92400e",
            background: "#fef3c7",
            border: "1px solid #fcd34d",
            padding: "4px 12px",
            borderRadius: 999,
            marginBottom: 12,
          }}
        >
          <Award size={14} />
          EPILOG · HASIL PERJALANAN AACHEN (1955–1962)
        </div>

        <h2
          className="font-display"
          data-testid="ending-title"
          style={{ fontSize: 32, margin: "0 0 18px", color: "#1e293b" }}
        >
          {ending.title}
        </h2>

        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 20 }}>
          {ending.lines.map((line, i) => (
            <p
              key={i}
              style={{
                margin: 0,
                fontSize: 16,
                lineHeight: 1.68,
                fontStyle: line.kind === "narration" ? "italic" : "normal",
                color: "#1e293b",
              }}
            >
              {line.speaker && <strong>{line.speaker}: </strong>}
              {line.text}
            </p>
          ))}
        </div>

        <div
          className="font-display"
          style={{
            fontSize: 18,
            fontStyle: "italic",
            color: "#1e3a5f",
            borderLeft: "4px solid #b45309",
            paddingLeft: 14,
            marginBottom: 20,
          }}
        >
          “{ending.tagline}”
        </div>

        <div
          className="font-mono"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 22,
            fontSize: 12,
          }}
        >
          <span className="stat-pill">Health: {state.health}/100</span>
          <span className="stat-pill">Visi: {state.visi}</span>
          <span className="stat-pill">Ilmu: {state.ilmu}</span>
          <span className="stat-pill">Jurnal: {mainJournals}/18</span>
          <span className="stat-pill">Masuk RS: {state.rs}×</span>
          <span className="stat-pill">Kalibrasi: {state.kalibrasi}</span>
        </div>

        <div
          style={{
            marginBottom: 20,
            padding: "12px 14px",
            borderRadius: 12,
            background: "rgba(30, 58, 95, 0.05)",
            border: "1px solid rgba(30, 58, 95, 0.14)",
          }}
        >
          <div
            className="font-mono"
            style={{ fontSize: 11, color: "#475569", marginBottom: 8 }}
          >
            KOLEKSI AKHIR CERITA ({unlockedEndings.length} / 5 TERBUKA)
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {ALL_ENDING_TITLES.map((item) => {
              const isOpen = unlockedEndings.includes(item.id as typeof ending.id);
              const isCurrent = item.id === ending.id;
              return (
                <span
                  key={item.id}
                  className="font-mono"
                  style={{
                    fontSize: 11,
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: isCurrent
                      ? "#1e3a5f"
                      : isOpen
                        ? "rgba(21, 128, 61, 0.12)"
                        : "rgba(100, 116, 139, 0.1)",
                    color: isCurrent
                      ? "#faf6ee"
                      : isOpen
                        ? "#166534"
                        : "#64748b",
                    border: isCurrent
                      ? "1px solid #1e3a5f"
                      : "1px solid rgba(100, 116, 139, 0.2)",
                  }}
                >
                  {isOpen ? `✓ ${item.title}` : "🔒 ???"}
                </span>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            className="btn-primary"
            data-testid="btn-to-credits"
            onClick={onGoCredits}
          >
            Lihat Kredit & Fakta Sejarah
          </button>
        </div>
      </div>
    </div>
  );
};

interface CreditsViewProps {
  credits: StoryData["credits"];
  onRestart: () => void;
  onHome: () => void;
}

export const CreditsView: React.FC<CreditsViewProps> = ({
  credits,
  onRestart,
  onHome,
}) => {
  return (
    <div
      data-testid="credits-view"
      style={{
        width: "100%",
        height: "100%",
        overflowY: "auto",
        padding: "36px 24px",
        background: "linear-gradient(160deg, #161f30 0%, #24324a 100%)",
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div className="paper-modal" style={{ maxWidth: 820, height: "fit-content" }}>
        <div
          className="font-mono"
          style={{ fontSize: 12, color: "#92400e", marginBottom: 6 }}
        >
          SCENE E.4 · KREDIT & FAKTA SEJARAH
        </div>
        <h2 className="font-display" style={{ fontSize: 30, margin: "0 0 18px" }}>
          Hello Mr. Crack — Echoes of the Sky
        </h2>

        <div
          style={{
            background: "#f4ede0",
            borderRadius: 12,
            padding: "16px 20px",
            marginBottom: 18,
            border: "1px solid rgba(146,64,14,0.25)",
          }}
        >
          <h3 className="font-display" style={{ margin: "0 0 10px", fontSize: 18 }}>
            Fakta Sejarah B.J. Habibie
          </h3>
          {credits.historicalFacts.map((f, i) => (
            <p key={i} style={{ fontSize: 14, lineHeight: 1.65, margin: "0 0 8px" }}>
              {f}
            </p>
          ))}
          <p
            style={{
              fontSize: 12.5,
              lineHeight: 1.6,
              color: "#475569",
              margin: "10px 0 0",
              borderTop: "1px dashed rgba(30,41,59,0.2)",
              paddingTop: 10,
            }}
          >
            <strong>Catatan Akurasi & Dramatisasi:</strong> {credits.dramatizationNote}
          </p>
        </div>

        <h3 className="font-display" style={{ margin: "0 0 10px", fontSize: 18 }}>
          Tim Developer — Kelompok 5 (2026)
        </h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
            gap: 10,
            marginBottom: 22,
          }}
        >
          {credits.teamMembers.map((m) => (
            <div
              key={m.nim}
              style={{
                background: "#ffffff",
                border: "1px solid rgba(30,41,59,0.16)",
                borderRadius: 10,
                padding: "10px 14px",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14 }}>{m.name}</div>
              <div className="font-mono" style={{ fontSize: 11, color: "#1d4ed8" }}>
                NIM {m.nim}
              </div>
              <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>
                {m.role}
              </div>
            </div>
          ))}
        </div>

        <div
          className="font-mono"
          style={{ fontSize: 11, color: "#64748b", marginBottom: 20 }}
        >
          Engine: @drincs/pixi-vn (LGPL-2.1) · PixiJS · React · TypeScript · Audio:
          Procedural Web Audio Synth (100% Original / Zero-Copyright).
        </div>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
          <button className="btn-secondary" onClick={onHome}>
            <Home size={15} /> Layar Judul
          </button>
          <button className="btn-primary" data-testid="btn-play-again" onClick={onRestart}>
            <RotateCcw size={15} /> Main Ulang
          </button>
        </div>
      </div>
    </div>
  );
};
