const PATHS = {
  home: "M3 10.5 12 3.5l9 7M5.5 9.5V20h13V9.5",
  book: "M4 5.5c2.8-1 5.6 0 8 2 2.4-2 5.2-3 8-2v13c-2.8-1-5.6 0-8 2-2.4-2-5.2-3-8-2zM12 7.5v13",
  leaf: "M17 3c-7 0-12 4.5-12 11 0 1.8.4 3.4 1.1 4.7C8 15 11.5 11.5 16 9c-2.5 3.5-4.5 6.8-6 10 1 .4 2.1.6 3.2.6 5.8 0 9.8-5.4 9.8-12.5 0-2-.5-3.4-1-4.1C20.5 3 18.8 3 17 3z",
  layers: "M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5",
  scale: "M12 4v16M6 20h12M5 8h14M6.5 8 4 14h5L6.5 8zM17.5 8 15 14h5L17.5 8z",
  test: "M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9.5 8h5M9.5 12h5M9.5 16h3",
  work: "M9 5h6M9 3h6a1 1 0 0 1 1 1v2H8V4a1 1 0 0 1 1-1zM6 5h12a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM9 13l2 2 4-4",
  repeat: "M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3",
  chart: "M4 20h16M7 16v-5M12 16V7M17 16v-8",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8",
  flame: "M12 2.5c2 3.2 5.5 5.4 5.5 10a5.5 5.5 0 1 1-11 0c0-2.5 1.2-4.6 2.5-6.2.1 1.6 1 2.7 1.8 2.9-.5-2.1 0-4.4 1.2-6.7z",
  sparkles: "M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z",
  people: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.8 3-6 6-6s6 2.2 6 6M16 6a3 3 0 0 1 0 5.6M18 14c2 .9 3 2.8 3 6",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  shield: "M12 3l7.5 3v5.5c0 4.6-3.1 8.4-7.5 9.5-4.4-1.1-7.5-4.9-7.5-9.5V6L12 3zM9 12l2 2 4-4",
  cap: "M2 9l10-5 10 5-10 5L2 9zM6 11v5c0 1.8 2.7 3 6 3s6-1.2 6-3v-5M22 9v6",
  building: "M4 21h16M5 21V8l7-5 7 5v13M9 21v-5h6v5M9 10h.01M15 10h.01M12 10h.01",
  arrow: "M5 12h14M13 6l6 6-6 6",
  check: "M5 12.5l4.2 4.2L19 7",
  copy: "M9 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1zM5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1",
  award: "M12 15a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM8.5 14l-1.5 7 5-2.6L17 21l-1.5-7",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  edit: "M4 20h4L18.5 9.5a2 2 0 0 0-2.8-2.8L5 17.2V20zM14 6l4 4",
  calendar: "M4 6h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM16 3v4M8 3v4M3 10h18",
  flower: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 3c2 0 3 2 2 4 2-1 4 0 4 2s-2 3-4 2c1 2 0 4-2 4s-3-2-2-4c-2 1-4 0-4-2s2-3 4-2c-1-2 0-4 2-4z",
  alert: "M12 3l9 16H3L12 3zM12 9v4M12 16h.01",
  plus: "M12 5v14M5 12h14",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, className = "size-5", strokeWidth = 1.85 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
