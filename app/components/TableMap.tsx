"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useApp } from "@/app/providers/AppProvider";
import type { Table } from "@/app/types";

/* ── Status palette ── */
const statusColors: Record<Table["status"], { fill: string; stroke: string; glow: string; text: string; label: string }> = {
  free:     { fill: "rgba(52,211,153,0.18)",  stroke: "rgba(52,211,153,0.6)",  glow: "rgba(52,211,153,0.35)", text: "text-emerald-300", label: "Available" },
  reserved: { fill: "rgba(251,191,36,0.18)",  stroke: "rgba(251,191,36,0.6)",  glow: "rgba(251,191,36,0.25)", text: "text-amber-300",   label: "Reserved" },
  occupied: { fill: "rgba(251,113,133,0.18)", stroke: "rgba(251,113,133,0.6)", glow: "rgba(251,113,133,0.25)", text: "text-rose-300",    label: "Occupied" },
  soon:     { fill: "rgba(251,146,60,0.18)",  stroke: "rgba(251,146,60,0.6)",  glow: "rgba(251,146,60,0.25)",  text: "text-orange-300",  label: "Soon" },
};

/* ── Column / Section config for labels ── */
const columnConfig = [
  { col: 1, label: "Column 1", sub: "2-Seater", x: 10, sections: [
    { sec: "A", label: "Section A · 6 Tables", y: 5 },
    { sec: "B", label: "Section B · 4 Tables", y: 32.5 },
  ]},
  { col: 2, label: "Column 2", sub: "2-Seater", x: 30, sections: [
    { sec: "A", label: "Section A · 8 Tables", y: 5 },
    { sec: "B", label: "Section B · 6 Tables", y: 40 },
  ]},
  { col: 3, label: "Column 3", sub: "4-Seater", x: 54, sections: [
    { sec: "A", label: "Section A · 4 Tables", y: 5 },
    { sec: "B", label: "Section B · 8 Tables", y: 27 },
    { sec: "C", label: "Section C · 4 Tables", y: 65 },
  ]},
];




/* ── Chair positions for a table ── */
function getChairPositions(t: Table): { cx: number; cy: number }[] {
  const positions: { cx: number; cy: number }[] = [];
  const c = t.capacity;
  const w = t.width;
  const h = t.height;
  const off = 0.6;

  if (c <= 2) {
    // 2 chairs: left and right
    positions.push({ cx: t.x - off, cy: t.y + h / 2 });
    positions.push({ cx: t.x + w + off, cy: t.y + h / 2 });
  } else {
    // 4 chairs: one per side
    const left = 1, right = 1;
    const top = Math.max(0, Math.floor((c - 2) / 2));
    const bottom = c - 2 - top;

    for (let i = 0; i < left; i++) {
      positions.push({ cx: t.x - off, cy: t.y + (h / (left + 1)) * (i + 1) });
    }
    for (let i = 0; i < right; i++) {
      positions.push({ cx: t.x + w + off, cy: t.y + (h / (right + 1)) * (i + 1) });
    }
    for (let i = 0; i < top; i++) {
      positions.push({ cx: t.x + (w / (top + 1)) * (i + 1), cy: t.y - off });
    }
    for (let i = 0; i < bottom; i++) {
      positions.push({ cx: t.x + (w / (bottom + 1)) * (i + 1), cy: t.y + h + off });
    }
  }
  return positions;
}

/* ── Props ── */
type Props = {
  selectedId?: string;
  onSelect?: (t: Table) => void;
  height?: number;
  filterStatus?: Table["status"] | "all";
  filterColumn?: 1 | 2 | 3 | "all";
  isAdmin?: boolean;
};

export default function TableMap({
  selectedId,
  onSelect,
  height = 600,
  filterStatus = "all",
  filterColumn = "all",
  isAdmin = false,
}: Props) {
  const { state } = useApp();
  const [hover, setHover] = useState<string | null>(null);

  const tables = state.tables.filter((t) => {
    if (filterStatus !== "all" && t.status !== filterStatus) return false;
    if (filterColumn !== "all" && t.column !== filterColumn) return false;
    return true;
  });

  // Summary counts
  const counts = {
    total: state.tables.length,
    free: state.tables.filter((t) => t.status === "free").length,
    occupied: state.tables.filter((t) => t.status === "occupied").length,
    reserved: state.tables.filter((t) => t.status === "reserved").length,
    soon: state.tables.filter((t) => t.status === "soon").length,
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#060606]">
      {/* ── Legend + Live indicator ── */}
      <div className="flex flex-wrap items-center gap-4 border-b border-white/8 px-4 py-3 lg:px-6">
        {(["free", "reserved", "occupied", "soon"] as const).map((s) => (
          <div key={s} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: statusColors[s].stroke }}
            />
            <span className="text-[10px] uppercase tracking-[0.18em] text-white/55">
              {statusColors[s].label}
            </span>
            <span className={`text-[10px] font-medium tabular-nums ${statusColors[s].text}`}>
              {counts[s]}
            </span>
          </div>
        ))}
        <div className="ml-auto flex items-center gap-2 text-[9px] text-white/30">
          <span>Live · updates every 4s</span>
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
          </span>
        </div>
      </div>

      {/* ── SVG Floor Plan ── */}
      <div className="relative w-full overflow-x-auto p-2 lg:p-4 max-sm:min-w-[320px]">
        <svg
          viewBox="0 0 90 90"
          className="h-[340px] w-full min-w-[500px] sm:h-[440px] sm:min-w-0 md:h-[540px] lg:h-[620px]"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Defs */}
          <defs>
            <pattern id="floorGrid" width="2" height="2" patternUnits="userSpaceOnUse">
              <path d="M 2 0 L 0 0 0 2" fill="none" stroke="rgba(201,169,97,0.04)" strokeWidth="0.04" />
            </pattern>
            <linearGradient id="floorBg2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0a0a0a" />
              <stop offset="100%" stopColor="#050505" />
            </linearGradient>
            <filter id="tableShadow">
              <feDropShadow dx="0" dy="0.3" stdDeviation="0.4" floodColor="rgba(0,0,0,0.5)" />
            </filter>
          </defs>

          {/* Background */}
          <rect width="90" height="90" fill="url(#floorBg2)" rx="1" />
          <rect width="90" height="90" fill="url(#floorGrid)" rx="1" />

          {/* ── Entry gate ── */}
          <g>
            <circle cx="0.8" cy="5.3" r="0.16" fill="#c9a961" opacity="0.6" />
            <text x="1.2" y="5.5" textAnchor="start" className="fill-[#c9a961]" fontSize="1.3" fontFamily="ui-sans-serif" fontWeight="700" style={{ letterSpacing: "0.13em" }}>
              ENTRY →
            </text>
          </g>

          {/* ── Dine-In boundary ── */}
          <rect x="1" y="0.5" width="66" height="89" fill="none" stroke="rgba(201,169,97,0.08)" strokeWidth="0.12" strokeDasharray="0.8 0.5" rx="1.5" />
          <text x="34" y="89" textAnchor="middle" className="fill-white/15" fontSize="1.1" fontFamily="ui-sans-serif" style={{ textTransform: "uppercase", letterSpacing: "0.3em" }}>
            Dine-In Floor
          </text>

          {/* ── Column labels ── */}
          {columnConfig.map(({ col, label, sub, x }) => (
            <g key={`col-${col}`}>
              <text x={x} y={2.8} textAnchor="middle" className="fill-[#c9a961]" fontSize="1.6" fontFamily="ui-sans-serif" fontWeight="600" style={{ textTransform: "uppercase", letterSpacing: "0.2em" }}>
                {label}
              </text>
              <text x={x} y={4.2} textAnchor="middle" className="fill-white/30" fontSize="1" fontFamily="ui-sans-serif" style={{ letterSpacing: "0.15em" }}>
                {sub}
              </text>
            </g>
          ))}

          {/* ── Section labels & dividers ── */}
          {columnConfig.map(({ col, sections, x }) =>
            sections.map(({ sec, label, y }) => {
              // Determine section boundary width
              const isCol3 = col === 3;
              const sectionW = isCol3 ? 22 : 17;
              const sectionX = col === 1 ? 2 : col === 2 ? 21.5 : 44;
              // Determine section height based on table count
              let sectionH = 12;
              if (col === 1 && sec === "A") sectionH = 24;
              else if (col === 1 && sec === "B") sectionH = 16;
              else if (col === 2 && sec === "A") sectionH = 32;
              else if (col === 2 && sec === "B") sectionH = 24;
              else if (col === 3 && sec === "A") sectionH = 18;
              else if (col === 3 && sec === "B") sectionH = 36;
              else if (col === 3 && sec === "C") sectionH = 18;

              return (
                <g key={`sec-${col}-${sec}`}>
                  <rect
                    x={sectionX}
                    y={y}
                    width={sectionW}
                    height={sectionH}
                    fill="none"
                    stroke="rgba(255,255,255,0.06)"
                    strokeWidth="0.08"
                    strokeDasharray="0.4 0.3"
                    rx="0.8"
                  />
                  <text
                    x={sectionX + 1}
                    y={y + 1.8}
                    className="fill-white/20"
                    fontSize="0.85"
                    fontFamily="ui-sans-serif"
                    style={{ textTransform: "uppercase", letterSpacing: "0.15em" }}
                  >
                    {label}
                  </text>
                </g>
              );
            })
          )}

          {/* ── Column dividers ── */}
          <line x1="20" y1="5" x2="20" y2="68" stroke="rgba(255,255,255,0.04)" strokeWidth="0.04" strokeDasharray="0.5 0.5" />
          <line x1="42" y1="5" x2="42" y2="85" stroke="rgba(255,255,255,0.04)" strokeWidth="0.04" strokeDasharray="0.5 0.5" />

          {/* ── Tables ── */}
          {tables.map((t) => {
            const sc = statusColors[t.status];
            const isSel = selectedId === t.id;
            const isHov = hover === t.id;
            const canInteract = isAdmin || t.status === "free" || t.status === "reserved";
            const chairs = getChairPositions(t);

            return (
              <motion.g
                key={t.id}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: ((Number(t.number) || 0) % 8) * 0.04, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  cursor: canInteract ? "pointer" : "default",
                  transformOrigin: `${t.x + t.width / 2}px ${t.y + t.height / 2}px`,
                }}
                onMouseEnter={() => setHover(t.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => onSelect && canInteract && onSelect(t)}
              >
                {/* Chairs */}
                {chairs.map((ch, i) => (
                  <circle
                    key={`${t.id}-c${i}`}
                    cx={ch.cx}
                    cy={ch.cy}
                    r={0.45}
                    fill={isSel ? "rgba(201,169,97,0.45)" : "rgba(255,255,255,0.10)"}
                    stroke={isSel ? "#c9a961" : "rgba(255,255,255,0.18)"}
                    strokeWidth={0.08}
                  />
                ))}

                {/* Pulse ring for free tables */}
                {t.status === "free" && (
                  <circle
                    cx={t.x + t.width / 2}
                    cy={t.y + t.height / 2}
                    r={Math.min(t.width, t.height) / 2 + 0.8}
                    fill="none"
                    stroke="rgba(52,211,153,0.4)"
                    strokeWidth="0.15"
                    style={{ animation: "pulse-soft 2.5s ease-in-out infinite" }}
                  />
                )}

                {/* Table shape */}
                {t.shape === "round" ? (
                  <circle
                    cx={t.x + t.width / 2}
                    cy={t.y + t.height / 2}
                    r={Math.min(t.width, t.height) / 2}
                    fill={sc.fill}
                    stroke={isSel ? "#c9a961" : isHov ? "rgba(201,169,97,0.7)" : sc.stroke}
                    strokeWidth={isSel ? 0.35 : 0.15}
                    filter="url(#tableShadow)"
                  />
                ) : (
                  <rect
                    x={t.x}
                    y={t.y}
                    width={t.width}
                    height={t.height}
                    rx={0.6}
                    fill={sc.fill}
                    stroke={isSel ? "#c9a961" : isHov ? "rgba(201,169,97,0.7)" : sc.stroke}
                    strokeWidth={isSel ? 0.35 : 0.15}
                    filter="url(#tableShadow)"
                  />
                )}

                {/* Selection highlight ring */}
                {isSel && (
                  <circle
                    cx={t.x + t.width / 2}
                    cy={t.y + t.height / 2}
                    r={Math.min(t.width, t.height) / 2 + 1.2}
                    fill="none"
                    stroke="#c9a961"
                    strokeWidth="0.2"
                    strokeDasharray="0.5 0.3"
                    style={{ animation: "pulse-soft 1.8s ease-in-out infinite" }}
                  />
                )}

                {/* Table number */}
                <text
                  x={t.x + t.width / 2}
                  y={t.y + t.height / 2 + 0.5}
                  textAnchor="middle"
                  className="fill-[#f5efe6]"
                  fontSize="1.5"
                  fontFamily="ui-serif, Georgia"
                  fontWeight="500"
                  style={{ pointerEvents: "none" }}
                >
                  {t.number}
                </text>
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* ── Hover tooltip ── */}
      <AnimatePresence>
        {hover && (() => {
          const t = state.tables.find((x) => x.id === hover);
          if (!t) return null;
          const sc = statusColors[t.status];
          return (
            <motion.div
              key="tooltip"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.15 }}
              className="pointer-events-none absolute left-4 right-4 top-14 z-20 rounded-lg border border-[#c9a961]/25 bg-black/90 p-4 backdrop-blur-xl sm:left-auto sm:right-4 sm:max-w-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#c9a961]">
                  Table {t.number}
                </p>
                <span className={`rounded-full px-2 py-0.5 text-[8px] font-medium uppercase tracking-wider ${sc.text}`} style={{ background: sc.fill }}>
                  {sc.label}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-3">
                <p className="font-display text-lg text-[#f5efe6]">
                  {t.capacity} seats
                </p>
                {t.column && (
                  <span className="rounded border border-white/10 px-1.5 py-0.5 text-[8px] uppercase tracking-wider text-white/40">
                    Col {t.column} · {t.section}
                  </span>
                )}
              </div>
              <p className={`mt-1.5 text-[10px] uppercase tracking-[0.18em] ${sc.text}`}>
                {t.status === "occupied" && `Occupied · ${t.occupiedBy ?? "—"}`}
                {t.status === "reserved" && `Reserved · ${t.reservedName ?? "—"} at ${t.reservedFor ?? "—"}`}
                {t.status === "soon" && `Arriving at ${t.reservedFor ?? "—"} · ${t.reservedName ?? ""}`}
                {t.status === "free" && "Available — tap to select"}
              </p>
              {t.ambience.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {t.ambience.map((a) => (
                    <span
                      key={a}
                      className="rounded-full border border-white/8 px-2 py-0.5 text-[7px] uppercase tracking-[0.18em] text-white/45"
                    >
                      {a}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}
