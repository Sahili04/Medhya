import { Lotus } from "./botanical";

/** Crisp photographic hero banner with clear contrast and optional side badge/actions. */
export function Banner({
  art,
  src,
  focus = "center",
  title,
  eyebrow,
  right,
  children,
}: {
  art?: string;
  src?: string;
  focus?: string;
  title: string;
  eyebrow?: string;
  right?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const image = src ?? (art ? `/art/${art}.webp` : "/art/gurukul.webp");
  return (
    <header className="relative mb-7 overflow-hidden rounded-[1.75rem] border border-rule bg-forest shadow-[0_18px_40px_-20px_rgba(24,59,42,0.45)]">
      {/* Crisp, unblurred background photograph */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" loading="eager" decoding="async" className="h-56 w-full object-cover sm:h-64" style={{ objectPosition: focus }} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#0e2217]/92 via-[#122b1e]/72 to-[#122b1e]/35" />
      <Lotus className="pointer-events-none absolute right-5 top-4 size-12 opacity-65 sm:size-14" color="#eab346" />
      <div className="absolute inset-0 flex flex-col justify-end p-5 sm:flex-row sm:items-end sm:justify-between sm:p-7">
        <div className="max-w-xl">
          {eyebrow && <span className="pill mb-2.5 bg-white/15 text-[#f6e6b8] backdrop-blur-sm">{eyebrow}</span>}
          <h1 className="!text-white drop-shadow-sm">{title}</h1>
          {children && <div className="mt-1.5 text-sm font-medium text-[#e9e3ce] sm:text-base">{children}</div>}
        </div>
        {right && <div className="mt-4 sm:mt-0">{right}</div>}
      </div>
    </header>
  );
}
