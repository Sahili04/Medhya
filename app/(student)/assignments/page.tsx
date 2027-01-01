import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty, Meter } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { SHLOKA_I18N, whenL } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { ITEM_PATH, itemTitles } from "@/lib/content";
import { studentRecord } from "@/lib/progress";

export default async function Assignments() {
  const [user, { lang, t }] = await Promise.all([requireRole("student"), getI18n()]);
  const [r, titles] = await Promise.all([studentRecord(user.id), itemTitles()]);
  const group = (title: string, list: typeof r.assignments, empty: string, isDone = false) => (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="!mb-0 flex items-center gap-2 !text-2xl">
          <Icon name={isDone ? "check" : "work"} className={`size-5 ${isDone ? "text-emerald" : "text-gold"}`} />
          {title}
        </h2>
        <span className="pill pill-sage">{list.length}</span>
      </div>
      {!list.length && <Empty>{empty}</Empty>}
      <div className="grid gap-4 md:grid-cols-2">
        {list.map((a) => {
          const overdue = !a.done && new Date(a.due_at) < new Date();
          return (
            <div key={a.id} className="card flex flex-col p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className={`pill ${a.done ? "pill-sage" : overdue ? "pill-lotus" : "pill-gold"}`}>
                  {a.done ? (a.late ? t.doneLate : t.completed) : overdue ? `${t.overdue} · ${whenL(a.due_at, lang)}` : `${t.due} ${whenL(a.due_at, lang)}`}
                </span>
                <span className="text-xs font-semibold text-fade">{a.required_reps} {t.hwRoundsRule} {a.target_score ?? 60}%+</span>
              </div>
              <h3 className="mt-3 !text-xl">{a.title}</h3>
              {a.instructions && <p className="mt-1 whitespace-pre-line text-sm text-fade">{a.instructions}</p>}
              <div className="mt-4">
                <Meter label={`${a.reps} ${t.rounds}`} value={a.progress} tone={a.done ? "emerald" : overdue ? "lotus" : "gold"} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {a.assignment_items.filter((i: any) => titles.has(i.item_id)).map((i: any) => (
                  <Link key={i.item_id} className="btn btn-quiet !min-h-9 !px-3 !py-1 !text-sm" href={`${ITEM_PATH[i.kind as keyof typeof ITEM_PATH]}/${i.item_id}`}>
                    {lang === "en" ? titles.get(i.item_id)!.title : SHLOKA_I18N[i.item_id]?.[lang]?.title ?? titles.get(i.item_id)!.title} →
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
  return (
    <div className="space-y-7">
      <Banner art="manuscript" eyebrow={t.navHomework} title={t.homeworkTitle}>
        {t.homeworkSub}
      </Banner>
      {group(t.toDo, r.assignments.filter((a) => !a.done), t.noPendingHomework)}
      {group(t.completed, r.assignments.filter((a) => a.done), t.allClear, true)}
    </div>
  );
}
