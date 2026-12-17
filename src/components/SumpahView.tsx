import React, { useEffect, useState } from "react";
import { Feather } from "lucide-react";

const SUMPAH_LINES = [
  "Ibu Pertiwi,",
  "Jika sakit ini menghentikan langkahku malam ini, biarlah tulisan ini menjadi saksi.",
  "Jatuh dan lelah tidak akan mematahkan niatku.",
  "Seluruh ilmu, tenaga, dan hidup yang tersisa padaku,",
  "kupersembahkan sepenuhnya untuk tanah airku, Indonesia.",
  "— Rudy, Rumah Sakit Aachen, 1959",
];

interface SumpahViewProps {
  onComplete: () => void;
}

export const SumpahView: React.FC<SumpahViewProps> = ({ onComplete }) => {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    if (visibleCount >= SUMPAH_LINES.length) return;
    const t = window.setTimeout(() => {
      setVisibleCount((c) => c + 1);
    }, 1150);
    return () => window.clearTimeout(t);
  }, [visibleCount]);

  const isDone = visibleCount >= SUMPAH_LINES.length;

  return (
    <div
      className="modal-backdrop"
      data-testid="sumpah-view"
      style={{ background: "rgba(12, 18, 28, 0.92)" }}
      onClick={() => {
        if (!isDone) setVisibleCount(SUMPAH_LINES.length);
      }}
    >
      <div
        style={{
          maxWidth: 680,
          width: "100%",
          background: "#faf6ec",
          border: "2px solid rgba(146, 64, 14, 0.45)",
          borderRadius: 16,
          padding: "36px 42px",
          boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
        }}
      >
        <div
          className="font-mono"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12,
            color: "#92400e",
            marginBottom: 18,
          }}
        >
          <Feather size={15} />
          SUMPAH HABIBIE · RUMAH SAKIT AACHEN (1959)
        </div>

        <div style={{ minHeight: 230 }}>
          {SUMPAH_LINES.slice(0, visibleCount).map((line, i) => (
            <p
              key={i}
              className="font-hand"
              style={{
                fontSize: i === SUMPAH_LINES.length - 1 ? 24 : 30,
                lineHeight: 1.45,
                margin: "0 0 12px",
                color: i === SUMPAH_LINES.length - 1 ? "#92400e" : "#1e293b",
                animation: "fadeSlideUp 0.55s ease",
              }}
            >
              {line}
            </p>
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 20,
            borderTop: "1px dashed rgba(30,41,59,0.22)",
            paddingTop: 16,
          }}
        >
          <span className="font-mono" style={{ fontSize: 11, color: "#64748b" }}>
            {isDone
              ? "Parafrase bebas dari kisah Sumpah Habibie (1959)"
              : "Klik di mana saja untuk mempercepat..."}
          </span>
          <button
            className="btn-primary"
            data-testid="btn-sumpah-continue"
            disabled={!isDone}
            onClick={(e) => {
              e.stopPropagation();
              onComplete();
            }}
          >
            Lanjutkan Cerita
          </button>
        </div>
      </div>
    </div>
  );
};
