import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty, Mastery } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { SHLOKA_I18N } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { ITEM_PATH, itemTitles } from "@/lib/content";
import { studentRecord } from "@/lib/progress";

const NEXT = ["", "lines", "match", "arrange", "fill", "recall", "recall", "recall"];

export default async function Revision() {
  const [user, { lang, t }] = await Promise.all([requireRole("student"), getI18n()]);
  const [r, titles] = await Promise.all([studentRecord(user.id), itemTitles()]);
  const due = r.due
    .filter((d) => titles.has(d.item_id))
    .map((d) => ({ ...d, p: r.progress.find((p) => p.item_id === d.item_id)! }))
    .sort((a, b) => a.p.accuracy - b.p.accuracy);
  return (
    <div className="space-y-6">
      <Banner art="rise" focus="center 22%" eyebrow={t.navRevision} title={t.revisionTitle}>
        {t.revisionSub}
      </Banner>
      {!due.length && <Empty>{t.upToDate} <Link className="font-bold text-emerald underline" href="/learn">{t.exploreNewChapter}</Link></Empty>}
      <div className="grid gap-4 sm:grid-cols-2">
        {due.map((d) => {
          const type = d.kind === "shloka" ? NEXT[d.p.level] : "quiz";
          const rawTitle = titles.get(d.item_id)!.title;
          const displayTitle = lang === "en" ? rawTitle : SHLOKA_I18N[d.item_id]?.[lang]?.title ?? rawTitle;
          return (
            <div key={d.item_id} className="card card-hover flex flex-col justify-between gap-4 p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Mastery lang={lang} level={d.p.level} due />
                  <span className="text-xs font-bold text-fade">{Math.round(d.p.accuracy)}% {t.accShort}</span>
                </div>
                <Link className="mt-2.5 block font-serif text-xl font-bold text-forest hover:underline" href={`${ITEM_PATH[d.kind]}/${d.item_id}`}>
                  {displayTitle}
                </Link>
              </div>
              <Link className="btn btn-gold w-full" href={`/practice/${d.kind}/${d.item_id}?type=${type}`}>
                <Icon name="repeat" className="size-4" />
                {t.reviseNow}
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
