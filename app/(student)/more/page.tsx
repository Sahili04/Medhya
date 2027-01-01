import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";

const ITEMS: { href: string; label: string; desc: string; icon: IconName; tone: string }[] = [
  { href: "/revision", label: "Revision Due Today", desc: "Spaced repetition queue", icon: "repeat", tone: "bg-lotus-soft text-lotus" },
  { href: "/progress", label: "Progress & Badges", desc: "XP, streaks & goals", icon: "award", tone: "bg-amber-soft text-gold" },
  { href: "/herbs", label: "Dravyaguna Herb Lab", desc: "Herbs, cards & properties", icon: "leaf", tone: "bg-sage text-forest" },
  { href: "/classify", label: "Classification Lab", desc: "Asthi, Sandhi, Snayu, Peshi", icon: "layers", tone: "bg-mint text-emerald" },
  { href: "/compare", label: "Ayurveda vs Anatomy", desc: "Classical & modern side by side", icon: "scale", tone: "bg-amber-soft text-gold" },
];

export default function More() {
  return (
    <div className="space-y-4">
      <h1>Explore More Labs</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {ITEMS.map((item) => (
          <Link key={item.href} href={item.href} className="card card-hover flex items-center gap-4 p-4">
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${item.tone}`}>
              <Icon name={item.icon} className="size-6" />
            </span>
            <div className="flex-1">
              <strong className="font-serif text-lg text-forest">{item.label}</strong>
              <p className="text-xs text-fade">{item.desc}</p>
            </div>
            <Icon name="arrow" className="size-4 text-emerald" />
          </Link>
        ))}
      </div>
    </div>
  );
}
