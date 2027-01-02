import { LEVELS_I18N } from "@/lib/content-i18n";
import { getDict, type Lang } from "@/lib/i18n";
import { Buddy } from "./buddy";
import { Icon } from "./icons";

export function Leaf({ filled = true, className = "size-5" }: { filled?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden="true">
      <path d="M10 1.5c5 3.5 6 9.5 0 16.5C4 11 5 5 10 1.5Z" fill={filled ? "#3f8258" : "#eef2ea"} stroke={filled ? "#245437" : "#c7cfb9"} strokeWidth="1.3" />
      <path d="M10 6v12" stroke={filled ? "#e9f3df" : "#c7cfb9"} strokeWidth="1" />
    </svg>
  );
}

/** Official MEDHYA brand mark using the user's logo image with crisp framing. */
export function Logo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const imgClass = size === "lg" ? "h-12 w-auto" : size === "sm" ? "h-8 w-auto" : "h-10 w-auto";
  const textClass = size === "lg" ? "text-3xl" : size === "sm" ? "text-xl" : "text-2xl";
  return (
    <span className="inline-flex items-center gap-2 shrink-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/medhya-logo-sm.png" alt="MEDHYA" width={40} height={40} className={`${imgClass} rounded-xl bg-white object-contain p-0.5 shadow-sm ring-1 ring-rule`} />
      <span className={`font-serif font-bold tracking-wide text-forest ${textClass}`}>MEDHYA</span>
    </span>
  );
}

/** Seven steps from first exposure to mastered. */
export function Mastery({ level = 1, due = false, started = true, lang = "en" }: { level?: number; due?: boolean; started?: boolean; lang?: Lang }) {
  const t = getDict(lang);
  const name = !started ? t.notStarted : due && level === 7 ? LEVELS_I18N[lang][8] : LEVELS_I18N[lang][level];
  return (
    <span className={`pill ${!started ? "bg-cream text-fade border border-rule" : level === 7 ? "pill-gold" : due ? "pill-lotus" : "pill-sage"}`}>
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <i key={n} className={`h-2.5 w-1.5 rounded-full ${started && n <= level ? (level === 7 ? "bg-gold" : due ? "bg-lotus" : "bg-emerald") : "bg-rule"}`} />
        ))}
      </span>
      {name}
    </span>
  );
}

export function Meter({ value, label, tone = "emerald" }: { value: number; label: string; tone?: "emerald" | "gold" | "lotus" }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const fill = tone === "gold" ? "bg-gradient-to-r from-[#d69527] to-[#eab346]" : tone === "lotus" ? "bg-gradient-to-r from-[#c45d55] to-[#de8279]" : "bg-gradient-to-r from-[#1f4d35] to-[#4a8c62]";
  return (
    <div role="meter" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className="flex justify-between gap-3 text-sm font-medium text-ink">
        <span>{label}</span>
        <span className="font-bold tabular-nums text-forest">{v}%</span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-sage">
        <div className={`h-full rounded-full transition-all duration-500 ${fill}`} style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

export function Verse({ text, className = "text-2xl" }: { text: string; className?: string }) {
  return (
    <div className={`deva text-center ${className}`} lang="sa">
      {text.split("\n").map((line, i) => (
        <p key={i}>
          {line.split(/([।॥])/).map((part, j) => (/[।॥]/.test(part) ? <span key={j} className="danda">{part}</span> : part))}
        </p>
      ))}
    </div>
  );
}

export const SampleNote = ({ item, lang = "en" }: { item: { is_sample: boolean; status: string }; lang?: Lang }) =>
  item.is_sample || !["approved", "published"].includes(item.status) ? (
    <p className="note my-3 flex items-start gap-2 text-sm">
      <Icon name="sparkles" className="mt-0.5 size-4 shrink-0 text-gold" />
      <span>{getDict(lang).demoNote}</span>
    </p>
  ) : null;

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <div className="card-soft flex items-center gap-4 p-4 text-fade">
    <Buddy mood="sleepy" className="size-14 shrink-0" />
    <p className="text-sm sm:text-base">{children}</p>
  </div>
);
