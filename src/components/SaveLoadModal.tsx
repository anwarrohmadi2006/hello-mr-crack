import React, { useEffect, useId, useRef, useState } from "react";
import {
  BookMarked,
  Clock,
  Coins,
  FolderOpen,
  Heart,
  Save,
  Trash2,
  X,
} from "lucide-react";
import type { GameState } from "../engine/types";
import {
  deleteSaveSlot,
  listSaveSlots,
  saveToSlot,
  type SaveSlotId,
  type SaveSlotRecord,
} from "../engine/gameRules";

interface SaveLoadModalProps {
  mode: "save" | "load";
  currentState?: GameState;
  currentChapterLabel?: string;
  onLoadState: (state: GameState) => void;
  onClose: () => void;
}

const SLOT_ORDER: { id: SaveSlotId; title: string; manual: boolean }[] = [
  { id: "auto", title: "Auto-Save (Otomatis)", manual: false },
  { id: "slot1", title: "Slot Simpan 1", manual: true },
  { id: "slot2", title: "Slot Simpan 2", manual: true },
  { id: "slot3", title: "Slot Simpan 3", manual: true },
];

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  mode,
  currentState,
  currentChapterLabel = "Aachen",
  onLoadState,
  onClose,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const [slots, setSlots] = useState<Record<SaveSlotId, SaveSlotRecord | null>>(
    () => listSaveSlots()
  );
  const [activeTab, setActiveTab] = useState<"save" | "load">(mode);
  const [feedback, setFeedback] = useState<string | null>(null);

  const canSave = Boolean(currentState && currentState.screen !== "title");

  // Open via native showModal() for top-layer, inert background, Esc & focus return
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (!dlg.open) {
      dlg.showModal();
    }

    // Light-dismiss pointer-position fallback where <dialog closedby> is unsupported
    const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dlg.close();
      }
    };

    if (!supportsClosedBy) {
      dlg.addEventListener("pointerdown", onPointerDown);
      dlg.addEventListener("pointerup", onPointerUp);
    }

    return () => {
      if (!supportsClosedBy) {
        dlg.removeEventListener("pointerdown", onPointerDown);
        dlg.removeEventListener("pointerup", onPointerUp);
      }
      if (dlg.open) {
        dlg.close();
      }
    };
  }, []);

  const handleSave = (slotId: SaveSlotId) => {
    if (!currentState) return;
    const updated = saveToSlot(slotId, currentState, currentChapterLabel);
    setSlots(updated);
    setFeedback(`Progres berhasil disimpan ke ${updated[slotId]?.label ?? slotId}.`);
  };

  const handleLoad = (slotId: SaveSlotId) => {
    const rec = slots[slotId];
    if (!rec) return;
    onLoadState(rec.state);
    dialogRef.current?.close();
  };

  const handleDelete = (slotId: SaveSlotId) => {
    const updated = deleteSaveSlot(slotId);
    setSlots(updated);
    setFeedback("Slot simpanan telah dihapus.");
  };

  return (
    <dialog
      ref={dialogRef}
      className="native-paper-dialog"
      data-testid="save-load-modal"
      aria-labelledby={titleId}
      {...({ closedby: "any" } as Record<string, string>)}
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        onClose();
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <div>
          <div
            className="font-mono"
            style={{
              fontSize: 11,
              letterSpacing: "0.14em",
              color: "#8c6239",
              marginBottom: 2,
            }}
          >
            ARSIP PERJALANAN · HELLO MR. CRACK
          </div>
          <h1
            id={titleId}
            className="font-display"
            style={{ margin: 0, fontSize: 24, color: "#1e293b" }}
          >
            {activeTab === "save" ? "Simpan Permainan" : "Muat Permainan"}
          </h1>
        </div>
        <button
          type="button"
          className="district-event-close"
          onClick={() => dialogRef.current?.close()}
          aria-label="Tutup jendela simpan dan muat"
        >
          <X size={18} />
        </button>
      </div>

      {/* Mode Switcher Tabs */}
      {canSave && (
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            className={activeTab === "save" ? "btn-primary" : "btn-secondary"}
            style={{ flex: 1, padding: "8px 12px", fontSize: 13 }}
            data-testid="tab-save-mode"
            onClick={() => {
              setActiveTab("save");
              setFeedback(null);
            }}
          >
            <Save size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Simpan (Save)
          </button>
          <button
            type="button"
            className={activeTab === "load" ? "btn-primary" : "btn-secondary"}
            style={{ flex: 1, padding: "8px 12px", fontSize: 13 }}
            data-testid="tab-load-mode"
            onClick={() => {
              setActiveTab("load");
              setFeedback(null);
            }}
          >
            <FolderOpen
              size={14}
              style={{ verticalAlign: "middle", marginRight: 6 }}
            />
            Muat (Load)
          </button>
        </div>
      )}

      {feedback && (
        <div
          className="font-mono"
          style={{
            fontSize: 12,
            color: "#166534",
            background: "rgba(21, 128, 61, 0.1)",
            border: "1px solid rgba(21, 128, 61, 0.25)",
            padding: "8px 12px",
            borderRadius: 10,
            marginBottom: 12,
          }}
        >
          {feedback}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {SLOT_ORDER.map(({ id, title, manual }) => {
          const rec = slots[id];
          if (activeTab === "save" && !manual) return null;

          return (
            <div
              key={id}
              data-testid={`save-slot-${id}`}
              style={{
                padding: "12px 14px",
                borderRadius: 12,
                border: "1px solid rgba(30, 41, 59, 0.16)",
                background: rec ? "#fff" : "rgba(30, 41, 59, 0.03)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 4,
                  }}
                >
                  <strong style={{ fontSize: 14, color: "#1e293b" }}>
                    {title}
                  </strong>
                  {rec && (
                    <span
                      className="font-mono"
                      style={{
                        fontSize: 11,
                        padding: "2px 7px",
                        borderRadius: 999,
                        background: "rgba(30, 58, 95, 0.1)",
                        color: "#1e3a5f",
                      }}
                    >
                      {rec.chapterLabel}
                    </span>
                  )}
                </div>

                {rec ? (
                  <div
                    className="font-mono"
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 10,
                      fontSize: 11,
                      color: "#475569",
                    }}
                  >
                    <span>
                      <Clock size={11} style={{ verticalAlign: "middle" }} />{" "}
                      Hari {rec.day} · {rec.timeSlot}
                    </span>
                    <span>
                      <Heart size={11} style={{ verticalAlign: "middle" }} />{" "}
                      {rec.health}/100
                    </span>
                    <span>
                      <Coins size={11} style={{ verticalAlign: "middle" }} />{" "}
                      {rec.dm} DM
                    </span>
                    <span>
                      <BookMarked
                        size={11}
                        style={{ verticalAlign: "middle" }}
                      />{" "}
                      {rec.journalsCount}/18
                    </span>
                    <span style={{ color: "#94a3b8" }}>{rec.savedAt}</span>
                  </div>
                ) : (
                  <div
                    className="font-mono"
                    style={{ fontSize: 12, color: "#94a3b8" }}
                  >
                    Slot kosong — belum ada data tersimpan
                  </div>
                )}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {activeTab === "save" ? (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ padding: "8px 13px", fontSize: 12 }}
                    data-testid={`btn-save-${id}`}
                    onClick={() => handleSave(id)}
                  >
                    {rec ? "Timpa" : "Simpan"}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn-primary"
                    style={{ padding: "8px 13px", fontSize: 12 }}
                    data-testid={`btn-load-${id}`}
                    disabled={!rec}
                    onClick={() => handleLoad(id)}
                  >
                    Muat
                  </button>
                )}

                {rec && (
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ padding: "8px 10px" }}
                    aria-label={`Hapus ${title}`}
                    onClick={() => handleDelete(id)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </dialog>
  );
};
