import React from "react";
import { Mail, Send } from "lucide-react";
import type { ChoiceOption, GameState } from "../engine/types";
import { canAffordChoice } from "../engine/gameRules";

interface LetterViewProps {
  from: string;
  to: string;
  date: string;
  body?: string;
  prompt?: string;
  options?: ChoiceOption[];
  state: GameState;
  onContinue?: () => void;
  onChoose?: (option: ChoiceOption) => void;
}

export const LetterView: React.FC<LetterViewProps> = ({
  from,
  to,
  date,
  body,
  prompt,
  options,
  state,
  onContinue,
  onChoose,
}) => {
  return (
    <div className="modal-backdrop" data-testid="letter-view">
      <div className="airmail-card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            borderBottom: "1px dashed rgba(30,41,59,0.28)",
            paddingBottom: 14,
            marginBottom: 18,
          }}
        >
          <div>
            <div
              className="font-mono"
              style={{
                fontSize: 11,
                letterSpacing: "0.12em",
                color: "#1d4ed8",
                fontWeight: 700,
              }}
            >
              PAR AVION · POS UDARA
            </div>
            <div className="font-mono" style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>
              Dari: <strong>{from}</strong> → Kepada: <strong>{to}</strong>
            </div>
          </div>
          <div
            className="font-mono"
            style={{
              fontSize: 11,
              color: "#92400e",
              border: "1.5px solid #92400e",
              padding: "4px 10px",
              borderRadius: 6,
            }}
          >
            {date}
          </div>
        </div>

        {body && (
          <p
            className="font-hand"
            style={{
              fontSize: 28,
              lineHeight: 1.5,
              color: "#1e293b",
              margin: "8px 0 24px",
            }}
          >
            “{body}”
          </p>
        )}

        {prompt && options && onChoose && (
          <div>
            <div
              className="font-display"
              style={{ fontSize: 18, fontWeight: 700, marginBottom: 14, color: "#1e293b" }}
            >
              {prompt}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {options.map((opt) => {
                const check = canAffordChoice(state, opt);
                return (
                  <button
                    key={opt.id}
                    className="choice-btn"
                    disabled={!check.allowed}
                    data-testid={`choice-${opt.id}`}
                    onClick={() => onChoose(opt)}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <Send size={15} color="#1e3a5f" />
                      {opt.label}
                    </span>
                    {!check.allowed && (
                      <span className="choice-badge-disabled">{check.reason}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!options && onContinue && (
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              className="btn-primary"
              data-testid="btn-letter-continue"
              onClick={onContinue}
            >
              <Mail size={15} />
              Lipat Surat & Lanjutkan
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
