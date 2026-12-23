"use client";

import { cn } from "@/lib/utils";

export default function Logo({ className = "", showTagline = false, size = "md" }) {
  const iconSize = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-11 w-11" : "h-9 w-9";
  const textSize = size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <div
        className={cn(
          iconSize,
          "relative flex items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-cyan-400 shadow-glow-blue ring-1 ring-white/20"
        )}
      >
        <svg viewBox="0 0 32 32" className="h-[68%] w-[68%]" fill="none" aria-hidden="true">
          {/* Stylized credit arc + S glyph */}
          <path
            d="M23.5 9.5C21.6 7.4 18.8 6.2 15.8 6.4C11.3 6.7 8 9.2 8 12.6C8 16.4 11.7 17.2 16 18C20.2 18.8 24 19.7 24 23.4C24 26.8 20.5 29.2 15.8 29.2C12.3 29.2 9.4 27.9 7.5 25.7"
            stroke="white"
            strokeWidth="3.2"
            strokeLinecap="round"
            transform="translate(0, -1.8) scale(0.95)"
            style={{ transformOrigin: "center" }}
          />
          <circle cx="23.5" cy="9" r="2.7" fill="#4ADE80" stroke="#0B132B" strokeWidth="1.2" />
        </svg>
      </div>
      <div className="flex flex-col leading-tight">
        <span className={cn("font-display font-bold tracking-tight text-ink", textSize)}>
          Sure<span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">Score</span>
        </span>
        {showTagline && (
          <span className="text-[10px] font-medium uppercase tracking-widest text-ink-muted">
            Credit Health
          </span>
        )}
      </div>
    </div>
  );
}
