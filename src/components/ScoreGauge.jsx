"use client";

import { useMemo } from "react";
import { ThumbsUp, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { getScoreBand } from "@/lib/utils";

/**
 * Large semicircular credit score gauge inspired by premium dark fintech dashboards.
 * Scale: 300–900 (CIBIL-style educational range, explicitly labeled Simulated).
 */
export default function ScoreGauge({
  score = 730,
  delta = 0,
  size = 290,
  compact = false,
}) {
  const min = 300;
  const max = 900;
  const clamped = Math.max(min, Math.min(max, Number(score || min)));
  const ratio = (clamped - min) / (max - min);
  const band = getScoreBand(clamped);

  const geometry = useMemo(() => {
    const cx = 160;
    const cy = 152;
    const r = 114;
    // Semicircle from 180 deg (left) to 0 deg (right)
    const startAngle = Math.PI;
    const angle = startAngle - ratio * Math.PI;
    const mx = cx + r * Math.cos(angle);
    const my = cy - r * Math.sin(angle);

    // Tick labels along outer radius
    const ticks = [300, 450, 600, 750, 900].map((val) => {
      const tr = (val - min) / (max - min);
      const a = startAngle - tr * Math.PI;
      return {
        val,
        x: cx + (r + 24) * Math.cos(a),
        y: cy - (r + 24) * Math.sin(a) + 4,
      };
    });

    return { cx, cy, r, mx, my, ticks };
  }, [ratio]);

  return (
    <div className="relative flex flex-col items-center justify-center w-full">
      <svg
        viewBox="0 0 320 190"
        className="w-full overflow-visible"
        style={{ maxWidth: `${size}px` }}
        aria-label={`Simulated credit score ${clamped} out of 900, rated ${band.label}`}
      >
        <defs>
          <linearGradient id="surescore-arc-grad" x1="0%" y1="100%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="28%" stopColor="#EC4899" />
            <stop offset="52%" stopColor="#F97316" />
            <stop offset="74%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>
          <filter id="surescore-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle inner dashed arc */}
        <path
          d="M 68 152 A 92 92 0 0 1 252 152"
          fill="none"
          stroke="rgba(148,163,184,0.22)"
          strokeWidth="2"
          strokeDasharray="3 7"
        />

        {/* Background track */}
        <path
          d="M 46 152 A 114 114 0 0 1 274 152"
          fill="none"
          stroke="rgba(255,255,255,0.09)"
          strokeWidth="20"
          strokeLinecap="round"
        />

        {/* Active rainbow gradient arc */}
        <path
          d="M 46 152 A 114 114 0 0 1 274 152"
          fill="none"
          stroke="url(#surescore-arc-grad)"
          strokeWidth="20"
          strokeLinecap="round"
          filter="url(#surescore-glow)"
          opacity="0.96"
        />

        {/* Scale labels */}
        {!compact &&
          geometry.ticks.map((t) => (
            <text
              key={t.val}
              x={t.x}
              y={t.y}
              textAnchor="middle"
              className="fill-slate-400 text-[11px] font-medium tabular-nums"
            >
              {t.val}
            </text>
          ))}

        {/* Marker glow ring */}
        <circle
          cx={geometry.mx}
          cy={geometry.my}
          r="15"
          fill="rgba(255,255,255,0.18)"
        />
        <circle
          cx={geometry.mx}
          cy={geometry.my}
          r="9"
          fill="#0B132B"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          style={{
            transition: "all 0.5s cubic-bezier(0.22, 1, 0.36, 1)",
          }}
        />
      </svg>

      {/* Center readout overlaid cleanly inside semicircle */}
      <div className="flex flex-col items-center -mt-[114px] sm:-mt-[122px] z-10 text-center">
        <div
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tabular-nums ring-1 ${
            delta > 0
              ? "bg-emerald-500/20 text-emerald-300 ring-emerald-400/30"
              : delta < 0
              ? "bg-rose-500/20 text-rose-300 ring-rose-400/30"
              : "bg-slate-500/20 text-slate-300 ring-white/15"
          }`}
        >
          {delta > 0 ? (
            <TrendingUp className="h-3 w-3" />
          ) : delta < 0 ? (
            <TrendingDown className="h-3 w-3" />
          ) : (
            <Minus className="h-3 w-3" />
          )}
          {delta > 0 ? `+${delta} pts` : delta < 0 ? `${delta} pts` : "Steady"}
        </div>

        <div className="mt-1.5 font-display text-5xl sm:text-[54px] font-bold leading-none tracking-tight text-white tabular-nums drop-shadow">
          {clamped}
        </div>

        <p className="mt-2 text-xs text-slate-300/90">
          Simulated Health Index <span className="text-slate-400">(300–900)</span>
        </p>

        {band.nextTarget ? (
          <p className="mt-0.5 text-[11px] text-slate-400">
            <span className="font-semibold text-white">{band.ptsToNext} pts</span> more to reach{" "}
            <span className="font-medium text-cyan-300">{band.nextLabel}</span>
          </p>
        ) : (
          <p className="mt-0.5 text-[11px] text-emerald-300 font-medium">
            Top-tier simulated credit health
          </p>
        )}

        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-1 text-xs font-semibold text-white shadow-glow-blue ring-1 ring-white/20">
          <ThumbsUp className="h-3.5 w-3.5" />
          {band.label}
        </div>
      </div>
    </div>
  );
}
