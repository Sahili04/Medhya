import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";

const ITEMS: { href: string; label: string; desc: string; icon: IconName; tone: string }[] = [
  { href: "/faculty/classes", label: "Batches & Join Codes", desc: "Design B1/B2 batches & capacity", icon: "building", tone: "bg-sage text-forest" },
  { href: "/faculty/assignments", label: "Homework", desc: "Assign chapters & missions", icon: "work", tone: "bg-amber-soft text-gold" },
  { href: "/faculty/content", label: "Chapters & Content", desc: "Add, verify & publish verses", icon: "book", tone: "bg-mint text-emerald" },
  { href: "/faculty/report", label: "Reports & CSV", desc: "Print or export analytics", icon: "chart", tone: "bg-lotus-soft text-lotus" },
];

export default function More() {
  return (
    <div className="space-y-4">
      <h1>Faculty Tools</h1>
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
