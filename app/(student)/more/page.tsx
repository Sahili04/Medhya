import Link from "next/link";
import { Icon, type IconName } from "@/components/icons";
import { getI18n } from "@/lib/i18n-server";

export default async function More() {
  const { t } = await getI18n();
  const items: { href: string; label: string; desc: string; icon: IconName; tone: string }[] = [
    { href: "/revision", label: t.revisionTitle, desc: t.revisionSub, icon: "repeat", tone: "bg-lotus-soft text-lotus" },
    { href: "/progress", label: t.progressTitle, desc: t.badges, icon: "award", tone: "bg-amber-soft text-gold" },
    { href: "/herbs", label: t.herbsTitle, desc: t.studyFlipCards, icon: "leaf", tone: "bg-sage text-forest" },
    { href: "/classify", label: t.classifyTitle, desc: t.exploreTypesQuiz, icon: "layers", tone: "bg-mint text-emerald" },
    { href: "/compare", label: t.compareTitle, desc: t.navAnatomy, icon: "scale", tone: "bg-amber-soft text-gold" },
  ];

  return (
    <div className="space-y-4">
      <h1>{t.exploreMoreLabs}</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="card card-hover flex items-center gap-4 p-4">
            <span className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${item.tone}`}>
              <Icon name={item.icon} className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <strong className="font-serif text-lg text-forest">{item.label}</strong>
              <p className="truncate text-xs text-fade">{item.desc}</p>
            </div>
            <Icon name="arrow" className="size-4 text-emerald shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
