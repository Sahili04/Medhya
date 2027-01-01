"use client";
import { useState } from "react";
import { Icon, type IconName } from "./icons";

/** Delicate decorative lotus blossom for Ayurvedic visual warmth. */
export function Lotus({ className = "size-8", color = "#c45d55" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
      <path d="M32 4C25 14 23 24 32 36C41 24 39 14 32 4Z" fill={color} opacity=".88" />
      <path d="M29 35C18 30 14 21 15 11C23 14 28 22 29 35Z" fill={color} opacity=".62" />
      <path d="M35 35C46 30 50 21 49 11C41 14 36 22 35 35Z" fill={color} opacity=".62" />
      <path d="M27 36C15 36 7 31 4 23C13 21 21 26 27 36Z" fill={color} opacity=".4" />
      <path d="M37 36C49 36 57 31 60 23C51 21 43 26 37 36Z" fill={color} opacity=".4" />
      <path d="M12 40Q32 36 52 40" stroke="#4d7854" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

/** Health-tracker-style circular progress ring. */
export function Ring({
  value,
  size = 64,
  stroke = 6,
  color = "#2c6a48",
  track = "#e4ede0",
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: React.ReactNode;
}) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c - (v / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }} role="meter" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeDasharray={c} strokeDashoffset={dash} strokeLinecap="round" style={{ transition: "stroke-dashoffset .55s ease" }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

/** Compact elevated stat tile with icon or ring. */
export function StatTile({
  label,
  value,
  sub,
  icon,
  tone = "forest",
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: IconName;
  tone?: "forest" | "gold" | "lotus" | "moss";
}) {
  const tones = {
    forest: "bg-sage text-forest",
    gold: "bg-amber-soft text-[#8c5a0d]",
    lotus: "bg-lotus-soft text-[#8f352e]",
    moss: "bg-mint text-emerald",
  }[tone];
  return (
    <div className="card flex items-center gap-3.5 p-4">
      <div className={`flex size-11 shrink-0 items-center justify-center rounded-2xl ${tones}`}>
        <Icon name={icon} className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-fade">{label}</p>
        <p className="font-serif text-2xl font-bold leading-tight text-forest tabular-nums">{value}</p>
        {sub && <p className="truncate text-xs text-fade">{sub}</p>}
      </div>
    </div>
  );
}

/** Google Classroom–style one-click copy join code button. */
export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" onClick={copy} className="inline-flex items-center gap-2 rounded-xl border border-rule bg-cream px-3 py-1.5 text-sm font-bold text-forest transition hover:border-emerald hover:bg-mint cursor-pointer" title="Copy joining code">
      <span className="font-serif text-lg tracking-[0.18em]">{code}</span>
      <Icon name={copied ? "check" : "copy"} className={`size-4 ${copied ? "text-emerald" : "text-fade"}`} />
      {copied && <span className="text-xs text-emerald">Copied</span>}
    </button>
  );
}
