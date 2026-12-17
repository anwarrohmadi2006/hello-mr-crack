import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Coffee,
  Compass,
  Heart,
  PencilRuler,
  Plane,
  ShoppingBag,
  Sparkles,
  Tag,
  Wind,
  X,
} from "lucide-react";
import type { DistrictMinigameId, EffectPayload } from "../engine/types";

export interface MinigameCompletionResult {
  minigameId: DistrictMinigameId;
  summary: string;
  effects: EffectPayload;
  /** Time ONLY advances on deliberate actions, NEVER on moving/exploring */
  advancesTime?: boolean;
  sleepsToNextDay?: boolean;
}

interface DistrictMinigamesProps {
  minigameId: DistrictMinigameId;
  currentDm: number;
  currentHealth: number;
  hasSelimutWol: boolean;
  onComplete: (result: MinigameCompletionResult) => void;
  onClose: () => void;
}

// ===========================================================================
// 1. RWTH WIND TUNNEL BALANCE (Real-time Airfoil Stabilizer Mini-Game!)
// ===========================================================================
const WindTunnelGame: React.FC<{
  onComplete: (res: MinigameCompletionResult) => void;
}> = ({ onComplete }) => {
  const [altitude, setAltitude] = useState(50); // 0..100 (green zone: 36..64)
  const [stability, setStability] = useState(0); // 0..100
  const [gustLabel, setGustLabel] = useState("Angin Stabil");
  const holdingRef = useRef(false);
  const altRef = useRef(50);
  const velRef = useRef(0);
  const stabRef = useRef(0);

  const solved = stability >= 100;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        holdingRef.current = true;
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        holdingRef.current = false;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useEffect(() => {
    if (solved) return;
    let raf = 0;
    let last = performance.now();
    const start = last;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const elapsed = (now - start) / 1000;

      // Gentle sinusoidal wind gusts inside the Aachen wind tunnel
      const gust = Math.sin(elapsed * 2.1) * 26 + Math.cos(elapsed * 3.7) * 14;
      setGustLabel(
        gust > 16 ? "Turbulensi Naik ↑" : gust < -16 ? "Hembusan Turun ↓" : "Aliran Laminar"
      );

      const lift = holdingRef.current ? 78 : -54;
      velRef.current = velRef.current * 0.88 + (lift + gust) * dt * 2.2;
      altRef.current = Math.max(8, Math.min(92, altRef.current + velRef.current * dt));
      setAltitude(altRef.current);

      const inGreen = altRef.current >= 34 && altRef.current <= 66;
      if (inGreen) {
        stabRef.current = Math.min(100, stabRef.current + dt * 32);
      } else {
        stabRef.current = Math.max(0, stabRef.current - dt * 10);
      }
      setStability(Math.round(stabRef.current));

      if (stabRef.current < 100) {
        raf = requestAnimationFrame(tick);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [solved]);

  const inZone = altitude >= 34 && altitude <= 66;

  return (
    <div className="minigame-body">
      <p className="minigame-intro">
        Tahan tombol <strong>Angkat Sayap</strong> (atau tekan &amp; tahan{" "}
        <kbd className="font-mono">Spasi</kbd>) untuk menjaga sayap pesawat tetap di{" "}
        <strong>zona hijau</strong> di tengah terowongan angin!
      </p>

      <div className="wt-stage">
        <div className="wt-hud font-mono">
          <span>
            <Wind size={13} /> {gustLabel}
          </span>
          <span>Stabilitas: {stability}%</span>
        </div>

        <div className="wt-tunnel">
          <div className="wt-zone" />
          <div
            className={`wt-plane ${inZone ? "in-zone" : ""}`}
            style={{ bottom: `${altitude}%` }}
          >
            <Plane size={22} />
          </div>
        </div>

        <div className="wt-progress-track">
          <div className="wt-progress-fill" style={{ width: `${stability}%` }} />
        </div>
      </div>

      {!solved ? (
        <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
          <button
            type="button"
            className="btn-primary"
            data-testid="btn-wt-lift"
            onPointerDown={() => {
              holdingRef.current = true;
            }}
            onPointerUp={() => {
              holdingRef.current = false;
            }}
            onPointerLeave={() => {
              holdingRef.current = false;
            }}
          >
            ▲ Tahan untuk Angkat Sayap
          </button>
        </div>
      ) : (
        <div className="minigame-complete-bar">
          <span>Uji Terowongan Angin Sempurna! (+2 Ilmu, +1 Visi)</span>
          <button
            type="button"
            className="btn-primary"
            data-testid="btn-minigame-finish"
            onClick={() =>
              onComplete({
                minigameId: "aerodynamics_notes",
                summary: "Uji Terowongan Angin RWTH berhasil (+2 Ilmu, +1 Visi)",
                effects: { ilmu: 2, visi: 1 },
                advancesTime: true,
              })
            }
          >
            Catat Hasil Uji
          </button>
        </div>
      )}
    </div>
  );
};

// ===========================================================================
// 2. FLOHMARKT SHOP + HAGGLING MINI-GAME (Buy Books, Wool Blanket, Compass)
// ===========================================================================
interface ShopItem {
  id: string;
  name: string;
  baseCost: number;
  clue: string;
  benefit: string;
  effects: EffectPayload;
}

const FLEA_ITEMS: ShopItem[] = [
  {
    id: "buku_mekanika",
    name: "Buku Mekanika Klasik (1938)",
    baseCost: 6,
    clue: "Penuh catatan tegangan logam dari insinyur Jerman terdahulu.",
    benefit: "+2 Ilmu",
    effects: { ilmu: 2 },
  },
  {
    id: "selimut_wol",
    name: "Selimut Wol Tebal Aachen",
    baseCost: 8,
    clue: "Melindungi tubuh dari dingin salju & mengurangi penalti dingin 50%.",
    benefit: "+10 Health · Anti-Dingin",
    effects: { health: 10, flags: { selimutWol: true } },
  },
  {
    id: "kompas_sketsa",
    name: "Jangka & Kompas Sketsa Kuningan",
    baseCost: 5,
    clue: "Alat gambar presisi untuk merancang sayap pesawat di kamar indekos.",
    benefit: "+2 Visi",
    effects: { visi: 2 },
  },
];

const FlohmarktShopGame: React.FC<{
  currentDm: number;
  hasSelimutWol: boolean;
  onComplete: (res: MinigameCompletionResult) => void;
}> = ({ currentDm, hasSelimutWol, onComplete }) => {
  const [selectedId, setSelectedId] = useState(FLEA_ITEMS[0].id);
  const [haggling, setHaggling] = useState(false);
  const [needle, setNeedle] = useState(15);
  const [discount, setDiscount] = useState(0);
  const [haggleMsg, setHaggleMsg] = useState<string | null>(null);

  const item = FLEA_ITEMS.find((i) => i.id === selectedId) ?? FLEA_ITEMS[0];
  const finalCost = Math.max(1, item.baseCost - discount);
  const affordable = currentDm >= finalCost;
  const owned = item.id === "selimut_wol" && hasSelimutWol;

  useEffect(() => {
    if (!haggling) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setNeedle(50 + Math.sin(t * 4.2) * 44);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [haggling]);

  const stopHaggle = () => {
    setHaggling(false);
    if (needle >= 38 && needle <= 62) {
      setDiscount(2);
      setHaggleMsg("Tawaran berhasil! Pedagang Tua memberi potongan −2 DM.");
    } else {
      setDiscount(0);
      setHaggleMsg("Pedagang Tua tersenyum: “Harga pas, anak muda!”");
    }
  };

  return (
    <div className="minigame-body">
      <p className="minigame-intro">
        Pilih barang yang ingin dibeli, lalu coba <strong>Tawar Harga</strong> untuk potongan! Saldo:{" "}
        <strong className="font-mono">{currentDm} DM</strong>.
      </p>

      <div className="minigame-flea-grid">
        {FLEA_ITEMS.map((it) => (
          <button
            key={it.id}
            type="button"
            className={`minigame-flea-item ${selectedId === it.id ? "is-selected" : ""}`}
            onClick={() => {
              setSelectedId(it.id);
              setDiscount(0);
              setHaggleMsg(null);
              setHaggling(false);
            }}
          >
            <div className="minigame-flea-name">{it.name}</div>
            <div className="minigame-flea-cost font-mono">{it.baseCost} DM</div>
          </button>
        ))}
      </div>

      <div className="minigame-inspect-box">
        <div className="minigame-inspect-title">
          <BookOpen size={15} />
          <span>{item.name}</span>
        </div>
        <p className="minigame-inspect-clue">{item.clue}</p>

        {haggling && (
          <div style={{ marginBottom: 12 }}>
            <div className="routine-track">
              <div className="routine-zone" style={{ left: "38%", width: "24%" }} />
              <div className="routine-needle in-zone" style={{ left: `${needle}%` }} />
            </div>
            <button type="button" className="btn-secondary" onClick={stopHaggle}>
              Tawar Sekarang!
            </button>
          </div>
        )}

        {haggleMsg && (
          <p className="font-mono" style={{ fontSize: 12, color: "#92400e", margin: "0 0 10px" }}>
            {haggleMsg}
          </p>
        )}

        <div className="minigame-inspect-foot">
          <span className="font-mono minigame-benefit">
            {item.benefit} · Harga: {finalCost} DM
          </span>
          <div style={{ display: "flex", gap: 8 }}>
            {!haggling && discount === 0 && !owned && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setHaggleMsg(null);
                  setHaggling(true);
                }}
              >
                <Tag size={13} /> Tawar
              </button>
            )}
            <button
              type="button"
              className="btn-primary"
              data-testid="btn-minigame-finish"
              disabled={!affordable || owned}
              onClick={() =>
                onComplete({
                  minigameId: "flohmarkt_sort",
                  summary: `Membeli ${item.name} (−${finalCost} DM, ${item.benefit})`,
                  effects: { ...item.effects, dm: -finalCost },
                })
              }
            >
              {owned ? "Sudah Dimiliki" : affordable ? `Beli (${finalCost} DM)` : "DM Kurang"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ===========================================================================
// 3. BÄCKEREI & MARKT SHOP (Buy Warm Bread, Soup & Treats!)
// ===========================================================================
const BAKERY_MENU: ShopItem[] = [
  {
    id: "brotchen",
    name: "Brötchen & Mentega Hangat",
    baseCost: 2,
    clue: "Roti gandum renyah baru keluar dari oven—hemat dan menghangatkan perut.",
    benefit: "+10 Health",
    effects: { health: 10 },
  },
  {
    id: "pretzel_sup",
    name: "Pretzel & Sup Kentang Panas",
    baseCost: 4,
    clue: "Menu lengkap penghangat tubuh untuk menghadapi musim dingin Aachen.",
    benefit: "+18 Health",
    effects: { health: 18 },
  },
  {
    id: "kue_ppi",
    name: "Kue Kering untuk Rekan PPI",
    baseCost: 3,
    clue: "Oleh-oleh kecil untuk dibagikan saat diskusi malam di Klubraum PPI.",
    benefit: "+6 Health · +1 Visi",
    effects: { health: 6, visi: 1 },
  },
];

const BakeryShopGame: React.FC<{
  currentDm: number;
  onComplete: (res: MinigameCompletionResult) => void;
}> = ({ currentDm, onComplete }) => {
  const [selectedId, setSelectedId] = useState(BAKERY_MENU[0].id);
  const item = BAKERY_MENU.find((i) => i.id === selectedId) ?? BAKERY_MENU[0];
  const affordable = currentDm >= item.baseCost;

  return (
    <div className="minigame-body">
      <p className="minigame-intro">
        Aroma roti hangat menyambut Rudy di Bäckerei &amp; Markt. Saldo:{" "}
        <strong className="font-mono">{currentDm} DM</strong>.
      </p>

      <div className="minigame-flea-grid">
        {BAKERY_MENU.map((it) => (
          <button
            key={it.id}
            type="button"
            className={`minigame-flea-item ${selectedId === it.id ? "is-selected" : ""}`}
            onClick={() => setSelectedId(it.id)}
          >
            <div className="minigame-flea-name">{it.name}</div>
            <div className="minigame-flea-cost font-mono">{it.baseCost} DM</div>
          </button>
        ))}
      </div>

      <div className="minigame-inspect-box">
        <div className="minigame-inspect-title">
          <ShoppingBag size={15} />
          <span>{item.name}</span>
        </div>
        <p className="minigame-inspect-clue">{item.clue}</p>
        <div className="minigame-inspect-foot">
          <span className="font-mono minigame-benefit">
            {item.benefit} · −{item.baseCost} DM
          </span>
          <button
            type="button"
            className="btn-primary"
            data-testid="btn-minigame-finish"
            disabled={!affordable}
            onClick={() =>
              onComplete({
                minigameId: "bakery_shop",
                summary: `Membeli ${item.name} (${item.benefit})`,
                effects: { ...item.effects, dm: -item.baseCost },
              })
            }
          >
            {affordable ? `Beli (${item.baseCost} DM)` : "DM Kurang"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ===========================================================================
// 4. DAILY ROUTINE AT HOME (Calming Rhythm Recovery, Resets isSick)
// ===========================================================================
const ROUTINE_STEPS = [
  { label: "Seduh Teh Hangat & Roti", note: "Menghangatkan tubuh dari angin dingin Aachen." },
  { label: "Rapikan Meja Sketsa", note: "Menata catatan kuliah agar pikiran lebih jernih." },
  { label: "Istirahat Tepat Waktu", note: "Menjaga stamina tetap di atas batas aman." },
];

const DailyRoutineGame: React.FC<{
  currentHealth: number;
  onComplete: (res: MinigameCompletionResult) => void;
}> = ({ currentHealth, onComplete }) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [perfectCount, setPerfectCount] = useState(0);
  const [gaugePos, setGaugePos] = useState(20);

  useEffect(() => {
    if (stepIdx >= ROUTINE_STEPS.length) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setGaugePos(50 + Math.sin(t * 2.6) * 42);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stepIdx]);

  const inZone = gaugePos >= 34 && gaugePos <= 66;
  const done = stepIdx >= ROUTINE_STEPS.length;
  const rewardHealth = perfectCount >= 2 ? 20 : 14;

  return (
    <div className="minigame-body">
      <p className="minigame-intro">
        Tekan tombol saat penanda berada di zona hijau tengah! Health saat ini:{" "}
        <strong className="font-mono">{currentHealth}/100</strong>.
      </p>

      {!done ? (
        <div className="routine-stage">
          <div className="routine-step-badge font-mono">
            LANGKAH {stepIdx + 1} / {ROUTINE_STEPS.length}
          </div>
          <div className="routine-step-title">
            <Coffee size={16} />
            <span>{ROUTINE_STEPS[stepIdx].label}</span>
          </div>
          <p className="routine-step-note">{ROUTINE_STEPS[stepIdx].note}</p>

          <div className="routine-track" aria-hidden="true">
            <div className="routine-zone" />
            <div
              className={`routine-needle ${inZone ? "in-zone" : ""}`}
              style={{ left: `${gaugePos}%` }}
            />
          </div>

          <button
            type="button"
            className="btn-primary"
            data-testid="btn-routine-tap"
            onClick={() => {
              if (inZone) setPerfectCount((c) => c + 1);
              setStepIdx((i) => i + 1);
            }}
          >
            {inZone ? "Sempurna — Tahan Ritme!" : "Jalankan Langkah Ini"}
          </button>
        </div>
      ) : (
        <div className="minigame-complete-bar">
          <span>
            <Heart size={15} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Tubuh kembali bugar! (+{rewardHealth} Health, status sakit bersih)
          </span>
          <button
            type="button"
            className="btn-primary"
            data-testid="btn-minigame-finish"
            onClick={() =>
              onComplete({
                minigameId: "daily_routine",
                summary: `Istirahat selesai (+${rewardHealth} Health · Pagi Hari Baru)`,
                effects: { health: rewardHealth },
                sleepsToNextDay: true,
              })
            }
          >
            Selesai Istirahat
          </button>
        </div>
      )}
    </div>
  );
};

// ===========================================================================
// 5. RWTH PART-TIME DRAFTING JOB (+12 DM, +1 Ilmu, -6 Health, Advances Time)
// ===========================================================================
const DRAFTING_TASKS = [
  {
    q: "1. Jarak paku keling (rivet pitch) sayap aluminium yang aman terhadap retak lelah?",
    options: ["3× – 4× diameter paku", "1× diameter paku", "12× diameter paku"],
    correct: 0,
  },
  {
    q: "2. Bagian sayap yang menahan momen lentur utama saat pesawat menanjak?",
    options: ["Cat permukaan luar", "Spar utama (Main Wing Spar)", "Lampu navigasi ujung"],
    correct: 1,
  },
  {
    q: "3. Apa tujuan pengujian beban siklik berulang pada sambungan pelat logam?",
    options: [
      "Memperberat bobot pesawat",
      "Mengetahui umur lelah & laju rambat retak",
      "Mengurangi gaya angkat sayap",
    ],
    correct: 1,
  },
];

const DraftingJobGame: React.FC<{
  onComplete: (res: MinigameCompletionResult) => void;
}> = ({ onComplete }) => {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState("Periksa 3 detail cetak biru asisten lab untuk menerima honor DM.");

  const done = idx >= DRAFTING_TASKS.length;
  const rewardDm = score >= 2 ? 12 : 8;

  return (
    <div className="minigame-body">
      <p className="minigame-intro">{msg}</p>

      {!done ? (
        <div className="minigame-inspect-box">
          <div className="minigame-inspect-title">
            <PencilRuler size={15} />
            <span>{DRAFTING_TASKS[idx].q}</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
            {DRAFTING_TASKS[idx].options.map((opt, optIdx) => (
              <button
                key={opt}
                type="button"
                className="minigame-slot"
                onClick={() => {
                  const ok = optIdx === DRAFTING_TASKS[idx].correct;
                  if (ok) {
                    setScore((s) => s + 1);
                    setMsg("Tepat! Cetak biru disetujui asisten laboratorium.");
                  } else {
                    setMsg("Kurang presisi—asisten membantu mengoreksi catatanmu.");
                  }
                  setIdx((i) => i + 1);
                }}
              >
                <span className="minigame-slot-q">{opt}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="minigame-complete-bar">
          <span>
            Skor Presisi {score}/3 · Honor +{rewardDm} DM, +1 Ilmu (−6 Health)
          </span>
          <button
            type="button"
            className="btn-primary"
            data-testid="btn-minigame-finish"
            onClick={() =>
              onComplete({
                minigameId: "drafting_job",
                summary: `Kerja Gambar Teknis selesai (+${rewardDm} DM, +1 Ilmu, −6 Health)`,
                effects: { dm: rewardDm, ilmu: 1, health: -6 },
                advancesTime: true,
              })
            }
          >
            Terima Honor ({rewardDm} DM)
          </button>
        </div>
      )}
    </div>
  );
};

// ===========================================================================
// MODULAR MINI-GAME WRAPPER SHELL
// ===========================================================================
const MINIGAME_META: Record<
  DistrictMinigameId,
  { title: string; tag: string; icon: React.ReactNode }
> = {
  aerodynamics_notes: {
    title: "Uji Terowongan Angin (Stabilisasi Sayap)",
    tag: "MINI-GAME · RWTH AACHEN · MEMAKAI 1 WAKTU",
    icon: <Sparkles size={15} />,
  },
  drafting_job: {
    title: "Kerja Paruh Waktu: Gambar Teknis RWTH",
    tag: "KERJA & MINI-GAME · RWTH AACHEN · MEMAKAI 1 WAKTU",
    icon: <PencilRuler size={15} />,
  },
  flohmarkt_sort: {
    title: "Toko Antik & Tawar-Menawar Pasar Loak",
    tag: "BELANJA & MINI-GAME · BEBAS WAKTU",
    icon: <Compass size={15} />,
  },
  bakery_shop: {
    title: "Bäckerei & Markt — Toko Roti Aachen",
    tag: "BELANJA · BEBAS WAKTU",
    icon: <ShoppingBag size={15} />,
  },
  daily_routine: {
    title: "Rutinitas Harian & Istirahat Malam",
    tag: "PEMULIHAN · LANJUT PAGI HARI BERIKUTNYA",
    icon: <Heart size={15} />,
  },
};

export const DistrictMinigames: React.FC<DistrictMinigamesProps> = ({
  minigameId,
  currentDm,
  currentHealth,
  hasSelimutWol,
  onComplete,
  onClose,
}) => {
  const meta = MINIGAME_META[minigameId];

  return (
    <div
      className="district-event-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={meta.title}
      data-testid={`minigame-${minigameId}`}
    >
      <div className="district-event-card minigame-modal-card">
        <div className="district-event-header">
          <div>
            <div className="district-event-badge font-mono">
              {meta.icon} <span>{meta.tag}</span>
            </div>
            <h3 className="district-event-title">{meta.title}</h3>
          </div>
          <button
            type="button"
            className="district-event-close"
            onClick={onClose}
            aria-label="Tutup mini-game"
          >
            <X size={18} />
          </button>
        </div>

        {minigameId === "aerodynamics_notes" && (
          <WindTunnelGame onComplete={onComplete} />
        )}
        {minigameId === "drafting_job" && (
          <DraftingJobGame onComplete={onComplete} />
        )}
        {minigameId === "flohmarkt_sort" && (
          <FlohmarktShopGame
            currentDm={currentDm}
            hasSelimutWol={hasSelimutWol}
            onComplete={onComplete}
          />
        )}
        {minigameId === "bakery_shop" && (
          <BakeryShopGame currentDm={currentDm} onComplete={onComplete} />
        )}
        {minigameId === "daily_routine" && (
          <DailyRoutineGame
            currentHealth={currentHealth}
            onComplete={onComplete}
          />
        )}
      </div>
    </div>
  );
};
