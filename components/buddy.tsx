export type Mood = "happy" | "cheer" | "sleepy" | "think";

/** Tulsi: an original study buddy, a sprout in a clay pot. */
export function Buddy({ mood = "happy", className = "size-24" }: { mood?: Mood; className?: string }) {
  const eyes = {
    happy: <><circle cx="47" cy="78" r="3.6" /><circle cx="73" cy="78" r="3.6" /></>,
    cheer: <path d="M42 79q5-7 10 0M68 79q5-7 10 0" fill="none" />,
    sleepy: <path d="M42 77q5 5 10 0M68 77q5 5 10 0" fill="none" />,
    think: <><circle cx="49" cy="76" r="3.6" /><circle cx="75" cy="76" r="3.6" /></>,
  }[mood];
  return (
    <svg viewBox="0 0 120 120" className={`buddy buddy-${mood} ${className}`} aria-hidden="true">
      <g className="sprout">
        <path d="M60 55V30" stroke="#3f6b39" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        <path d="M60 42C45 46 31 38 30 24c16-3 29 4 30 18Z" fill="#6f9353" />
        <path d="M60 36C62 19 75 10 91 13c0 16-14 26-31 23Z" fill="#83a862" />
        <path d="M60 30c-7-7-7-17 0-24 7 7 7 17 0 24Z" fill="#56704a" />
      </g>
      <path d="M26 57h68l-3 10c6 30-9 47-31 47S23 97 29 67Z" fill="#c4764a" />
      <rect x="23" y="51" width="74" height="12" rx="6" fill="#a95f38" />
      <g fill="#3a2216" stroke="#3a2216" strokeWidth="3" strokeLinecap="round">{eyes}</g>
      <path d={mood === "cheer" ? "M50 88q10 14 20 0z" : mood === "sleepy" ? "M55 92h10" : "M52 89q8 8 16 0"} fill={mood === "cheer" ? "#3a2216" : "none"} stroke="#3a2216" strokeWidth="3" strokeLinecap="round" />
      <g fill="#f0a58a" opacity=".75"><ellipse cx="38" cy="88" rx="6" ry="3.5" /><ellipse cx="82" cy="88" rx="6" ry="3.5" /></g>
      {mood === "sleepy" && <text x="96" y="46" fontSize="17" fill="#56704a" fontFamily="serif">z z</text>}
    </svg>
  );
}

export function Says({ mood, children }: { mood?: Mood; children: React.ReactNode }) {
  return (
    <div className="flex items-end gap-2">
      <Buddy mood={mood} className="size-20 shrink-0" />
      <p className="mb-6 rounded-2xl rounded-bl-sm border border-rule bg-sheet px-4 py-2 font-medium">{children}</p>
    </div>
  );
}

/** A short shower of petals for a finished round. */
export function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 53) % 100}%`, animationDelay: `${(i % 7) * 0.18}s`, background: ["#e98a7a", "#e9b949", "#83a862"][i % 3] }} />
      ))}
    </div>
  );
}
