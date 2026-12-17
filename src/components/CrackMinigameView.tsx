import React, { useEffect, useRef, useState } from "react";
import { Activity, CheckCircle2, Lightbulb, Wrench } from "lucide-react";
import { getCrackMinigameParams } from "../engine/gameRules";

interface CrackMinigameViewProps {
  ilmu: number;
  onComplete: (result: {
    status: "sukses_presisi" | "sukses_cukup";
    attempts: number;
  }) => void;
}

export const CrackMinigameView: React.FC<CrackMinigameViewProps> = ({
  ilmu,
  onComplete,
}) => {
  const params = getCrackMinigameParams(ilmu);
  const [freq, setFreq] = useState(25);
  const [amp, setAmp] = useState(80);
  const [attempts, setAttempts] = useState(1);
  const [holdElapsed, setHoldElapsed] = useState(0);
  const [feedback, setFeedback] = useState<string>(
    "Geser slider Frekuensi dan Amplitudo hingga Laju Retak turun ke zona hijau, lalu tahan 3 detik."
  );
  const [won, setWon] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const freqDist = Math.abs(freq - params.targetFreq);
  const ampDist = Math.abs(amp - params.targetAmp);
  const inFreqZone = freqDist <= params.tolerance;
  const inAmpZone = ampDist <= params.tolerance;
  const inGreenZone = inFreqZone && inAmpZone;

  // Crack propagation speed indicator (0 = stabilized, 100 = critical)
  const crackRate = Math.min(
    100,
    Math.round(((freqDist + ampDist) / 110) * 100)
  );

  // Hold timer (3 seconds inside green zone)
  useEffect(() => {
    if (won) return;
    if (!inGreenZone) {
      setHoldElapsed(0);
      return;
    }
    const tick = window.setInterval(() => {
      setHoldElapsed((prev) => {
        const next = Math.min(params.holdSeconds, +(prev + 0.1).toFixed(2));
        if (next >= params.holdSeconds) {
          window.clearInterval(tick);
          setWon(true);
        }
        return next;
      });
    }, 100);
    return () => window.clearInterval(tick);
  }, [inGreenZone, won, params.holdSeconds]);

  // Live aluminum panel crack + oscilloscope rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const render = () => {
      phase += 0.05 + (freq / 100) * 0.14;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Blueprint grid
      ctx.fillStyle = "#0b1e38";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(147, 197, 253, 0.14)";
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 24) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Aluminum riveted panel in center
      ctx.fillStyle = "rgba(203, 213, 225, 0.14)";
      ctx.strokeStyle = "rgba(191, 219, 254, 0.55)";
      ctx.lineWidth = 1.5;
      ctx.fillRect(28, 22, w - 56, h - 44);
      ctx.strokeRect(28, 22, w - 56, h - 44);

      // Rivets
      const rivets = [
        [44, 38],
        [w - 44, 38],
        [44, h - 38],
        [w - 44, h - 38],
      ];
      ctx.fillStyle = "#93c5fd";
      rivets.forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(rx, ry, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Dynamic stress wave (oscilloscope)
      ctx.beginPath();
      ctx.strokeStyle = inGreenZone ? "#4ade80" : crackRate < 35 ? "#facc15" : "#f87171";
      ctx.lineWidth = 2.5;
      const waveAmp = 10 + (amp / 100) * 44;
      const waveFreq = 0.015 + (freq / 100) * 0.055;
      for (let x = 36; x < w - 36; x += 3) {
        const y = h / 2 + Math.sin(x * waveFreq + phase) * waveAmp;
        if (x === 36) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Micro-crack near left rivet growing/shrinking with crackRate
      const crackLen = 18 + crackRate * 1.4;
      ctx.beginPath();
      ctx.strokeStyle = inGreenZone ? "#86efac" : "#fbbf24";
      ctx.lineWidth = 2;
      ctx.moveTo(48, 42);
      ctx.lineTo(48 + crackLen * 0.35, 42 + crackLen * 0.2);
      ctx.lineTo(48 + crackLen * 0.65, 42 + crackLen * 0.12);
      ctx.lineTo(48 + crackLen, 42 + crackLen * 0.34);
      ctx.stroke();

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(animId);
  }, [freq, amp, inGreenZone, crackRate]);

  const handleTestAttempt = () => {
    if (won) return;
    if (inGreenZone) {
      setFeedback("Sudah di zona hijau! Tahan posisi slider selama 3 detik...");
      return;
    }
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    setFeedback(
      `Percobaan #${nextAttempt}: Retakan masih merambat (${crackRate}%). Sesuaikan lagi kedua slider.`
    );
  };

  // Rudy's contextual hint from attempt 4+ (or 3+ with ilmu >= 2 bonus)
  const showRudyHint = attempts >= params.hintStartAttempt;
  const rudyHintText = (() => {
    if (!showRudyHint) return null;
    if (freq > params.targetFreq + params.tolerance) {
      return "“Frekuensinya terlalu tinggi, bahannya lelah sebelum waktunya.”";
    }
    if (freq < params.targetFreq - params.tolerance) {
      return "“Frekuensinya masih terlalu rendah untuk membaca resonansi retak.”";
    }
    if (amp < params.targetAmp - params.tolerance) {
      return "“Amplitudonya terlalu kecil, retaknya malah tersembunyi.”";
    }
    if (amp > params.targetAmp + params.tolerance) {
      return "“Amplitudonya terlalu besar, panel aluminium bisa cepat patah.”";
    }
    return "“Nah, ini dia! Tahan posisi ini selama tiga detik.”";
  })();

  const holdPct = Math.min(100, Math.round((holdElapsed / params.holdSeconds) * 100));

  return (
    <div
      data-testid="crack-minigame-view"
      className="blueprint-surface"
      style={{
        width: "100%",
        height: "100%",
        paddingTop: 66,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: "min(860px, calc(100vw - 40px))",
          background: "rgba(15, 37, 68, 0.94)",
          border: "2px solid rgba(147, 197, 253, 0.45)",
          borderRadius: 18,
          padding: "24px 28px",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.45)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 14,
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
                color: "#93c5fd",
              }}
            >
              <Wrench size={14} />
              LAB STRUKTUR RWTH AACHEN · PROF. BERGER
            </div>
            <h2
              className="font-display"
              style={{ margin: "4px 0 0", fontSize: 24, color: "#f8fafc" }}
            >
              Crack Analysis Calibration
            </h2>
          </div>

          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <span
              className="font-mono"
              data-testid="minigame-attempts"
              style={{
                fontSize: 12,
                padding: "5px 11px",
                borderRadius: 8,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(147,197,253,0.35)",
              }}
            >
              Percobaan: #{attempts}
            </span>
            {params.hasIlmuBonus && (
              <span
                className="font-mono"
                style={{
                  fontSize: 11,
                  padding: "5px 10px",
                  borderRadius: 8,
                  background: "rgba(22, 163, 74, 0.22)",
                  border: "1px solid #4ade80",
                  color: "#bbf7d0",
                }}
              >
                Bonus Ilmu ≥ 2 Aktif
              </span>
            )}
          </div>
        </div>

        {/* Oscilloscope & Panel Canvas */}
        <canvas
          ref={canvasRef}
          width={780}
          height={180}
          style={{
            width: "100%",
            height: 175,
            borderRadius: 12,
            border: "1px solid rgba(147,197,253,0.35)",
            display: "block",
            marginBottom: 16,
          }}
        />

        {/* Laju Retak + Hold 3s Bar */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              background: "rgba(255,255,255,0.06)",
              borderRadius: 10,
              padding: "10px 14px",
            }}
          >
            <div
              className="font-mono"
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                marginBottom: 6,
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <Activity size={14} /> Laju Retak
              </span>
              <strong
                data-testid="minigame-crack-rate"
                style={{ color: inGreenZone ? "#4ade80" : "#fca5a5" }}
              >
                {inGreenZone ? "ZONA HIJAU (STABIL)" : `${crackRate}%`}
              </strong>
            </div>
            <div
              style={{
                height: 10,
                borderRadius: 999,
                background: "rgba(255,255,255,0.12)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(8, crackRate)}%`,
                  height: "100%",
                  background: inGreenZone ? "#4ade80" : crackRate < 35 ? "#facc15" : "#f87171",
                  transition: "width 0.15s ease",
                }}
              />
            </div>
          </div>

          <div
            style={{
              background: "rgba(255,255,255,0.06)",
              borderRadius: 10,
              padding: "10px 14px",
            }}
          >
            <div
              className="font-mono"
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12,
                marginBottom: 6,
              }}
            >
              <span>Tahan Stabil (3.0 detik)</span>
              <strong data-testid="minigame-hold-timer">
                {holdElapsed.toFixed(1)}s / {params.holdSeconds.toFixed(1)}s
              </strong>
            </div>
            <div
              style={{
                height: 10,
                borderRadius: 999,
                background: "rgba(255,255,255,0.12)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${holdPct}%`,
                  height: "100%",
                  background: "#4ade80",
                  transition: "width 0.1s linear",
                }}
              />
            </div>
          </div>
        </div>

        {/* 2 Sliders */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 20,
            marginBottom: 14,
          }}
        >
          <label className="font-mono" style={{ fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span>Frekuensi Beban (Hz)</span>
              <strong>{freq} Hz</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={freq}
              disabled={won}
              data-testid="slider-freq"
              onChange={(e) => setFreq(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#60a5fa" }}
            />
          </label>

          <label className="font-mono" style={{ fontSize: 13 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span>Amplitudo Beban (kN)</span>
              <strong>{amp} kN</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={amp}
              disabled={won}
              data-testid="slider-amp"
              onChange={(e) => setAmp(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#60a5fa" }}
            />
          </label>
        </div>

        {/* Rudy Hint Box (appears from attempt 4, or attempt 3 if ilmu >= 2) */}
        {rudyHintText && (
          <div
            data-testid="rudy-hint"
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: "rgba(254, 243, 199, 0.14)",
              border: "1px solid #fbbf24",
              borderRadius: 10,
              padding: "10px 14px",
              marginBottom: 14,
              color: "#fef3c7",
              fontSize: 14,
            }}
          >
            <Lightbulb size={18} color="#fbbf24" />
            <span>
              <strong>Petunjuk Rudy:</strong> {rudyHintText}
            </span>
          </div>
        )}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <span className="font-mono" style={{ fontSize: 12, color: "#bfdbfe" }}>
            {won
              ? `Kalibrasi Berhasil! Label: ${attempts <= 3 ? "PRESISI (+1 Visi)" : "CUKUP"}`
              : feedback}
          </span>

          {!won ? (
            <button
              className="btn-secondary"
              data-testid="btn-check-calibration"
              onClick={handleTestAttempt}
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "#eff6ff",
                borderColor: "#93c5fd",
              }}
            >
              Uji Pembacaan Alat
            </button>
          ) : (
            <button
              className="btn-primary"
              data-testid="btn-minigame-finish"
              style={{ background: "#16a34a" }}
              onClick={() =>
                onComplete({
                  status: attempts <= 3 ? "sukses_presisi" : "sukses_cukup",
                  attempts,
                })
              }
            >
              <CheckCircle2 size={16} />
              Selesaikan Kalibrasi
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
