import React, { useState } from "react";
import { BookMarked, Lock, Sparkles, X } from "lucide-react";
import type { JournalEntry } from "../engine/types";

interface JournalModalProps {
  entries: JournalEntry[];
  unlockedIds: string[];
  onClose: () => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({
  entries,
  unlockedIds,
  onClose,
}) => {
  const [tab, setTab] = useState<"main" | "bonus">("main");
  const mainEntries = entries.filter((e) => !e.isBonus);
  const bonusEntries = entries.filter((e) => e.isBonus);
  const shown = tab === "main" ? mainEntries : bonusEntries;

  const unlockedMainCount = mainEntries.filter((e) =>
    unlockedIds.includes(e.id)
  ).length;
  const unlockedBonusCount = bonusEntries.filter((e) =>
    unlockedIds.includes(e.id)
  ).length;

  return (
    <div className="modal-backdrop" data-testid="journal-modal" onClick={onClose}>
      <div
        className="paper-modal"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 880 }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1.5px solid rgba(30,58,95,0.22)",
            paddingBottom: 14,
            marginBottom: 16,
          }}
        >
          <div>
            <div
              className="font-mono"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                color: "#1d4ed8",
                fontWeight: 700,
              }}
            >
              <BookMarked size={14} />
              BLUEPRINT JOURNAL · CATATAN SEJARAH & TEKNIK
            </div>
            <h2 className="font-display" style={{ margin: "4px 0 0", fontSize: 24 }}>
              Buku Catatan Rudy di Aachen
            </h2>
          </div>

          <button className="hud-btn" data-testid="btn-close-journal" onClick={onClose}>
            <X size={15} /> Tutup
          </button>
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 18 }}>
          <button
            className={tab === "main" ? "btn-primary" : "btn-secondary"}
            onClick={() => setTab("main")}
          >
            Catatan Utama ({unlockedMainCount}/{mainEntries.length})
          </button>
          <button
            className={tab === "bonus" ? "btn-primary" : "btn-secondary"}
            onClick={() => setTab("bonus")}
          >
            <Sparkles size={14} />
            Catatan Bonus ({unlockedBonusCount}/{bonusEntries.length})
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))",
            gap: 12,
          }}
        >
          {shown.map((entry) => {
            const isUnlocked = unlockedIds.includes(entry.id);
            return (
              <div
                key={entry.id}
                data-testid={`journal-entry-${entry.id}`}
                data-unlocked={isUnlocked ? "true" : "false"}
                style={{
                  borderRadius: 12,
                  padding: "14px 16px",
                  border: isUnlocked
                    ? "1.5px solid rgba(29, 78, 216, 0.35)"
                    : "1.5px dashed rgba(30, 41, 59, 0.22)",
                  background: isUnlocked ? "#ffffff" : "rgba(30, 41, 59, 0.04)",
                  opacity: isUnlocked ? 1 : 0.72,
                }}
              >
                <div
                  className="font-mono"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: 11,
                    color: isUnlocked ? "#1d4ed8" : "#64748b",
                    marginBottom: 6,
                  }}
                >
                  <span>{entry.number ? `#${entry.number}` : "BONUS"}</span>
                  <span>{entry.chapter}</span>
                </div>

                {isUnlocked ? (
                  <>
                    <div
                      className="font-display"
                      style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}
                    >
                      {entry.title}
                    </div>
                    <p
                      style={{
                        fontSize: 13,
                        lineHeight: 1.55,
                        color: "#334155",
                        margin: 0,
                      }}
                    >
                      {entry.body}
                    </p>
                  </>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "#64748b",
                      padding: "12px 0",
                      fontSize: 13,
                    }}
                  >
                    <Lock size={15} />
                    <span>Terkunci — lanjutkan cerita untuk membuka.</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
