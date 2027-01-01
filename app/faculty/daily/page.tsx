import Link from "next/link";
import { Banner } from "@/components/banner";
import { Live } from "@/components/live";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { dayActivity, validDay } from "@/lib/day";
import { minutesL, whenL } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { db } from "@/lib/supabase/server";

export default async function Daily({ searchParams }: { searchParams: Promise<{ class?: string; date?: string }> }) {
  const [q, { lang, t }] = await Promise.all([searchParams, getI18n()]);
  const date = validDay(q.date);
  const classes = (await (await db()).from("classes").select("id, name, class_memberships(student_id, profiles(full_name))").order("name")).data ?? [];
  const current = classes.find((c) => c.id === q.class) ?? classes[0];
  const members = (current?.class_memberships ?? []) as any[];
  const rows = members.length ? await dayActivity(members.map((m) => m.student_id), date) : [];
  const name = (id: string) => members.find((m) => m.student_id === id)?.profiles?.full_name ?? "Student";

  return (
    <div className="space-y-6">
      <Banner art="rise" focus="center 22%" eyebrow={t.navDaily} title={t.dailyLogTitle}>
        {t.dailyLogSub}
      </Banner>
      <Live />

      <form className="card-soft flex flex-wrap items-end gap-3 p-4">
        <label className="min-w-44 flex-1 text-xs font-bold uppercase tracking-wider text-fade">
          {t.batch}
          <select className="field mt-1 text-sm font-semibold normal-case text-ink" name="class" defaultValue={current?.id}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-fade">
          {t.date}
          <input className="field mt-1 text-sm font-semibold normal-case text-ink" type="date" name="date" defaultValue={date} />
        </label>
        <button className="btn btn-quiet">{t.show}</button>
      </form>

      {!members.length ? (
        <Empty>{t.noStudentsJoined}</Empty>
      ) : (
        <div className="card overflow-hidden p-4">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr><th>{t.student}</th><th>{t.timeInApp}</th><th>{t.questions}</th><th>{t.fullyCorrect}</th><th>{t.recitations}</th><th>{t.lastActive}</th></tr>
              </thead>
              <tbody>
                {rows
                  .sort((a, b) => b.seconds - a.seconds)
                  .map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Link className="inline-flex items-center gap-2 font-semibold text-forest hover:underline" href={`/faculty/students/${r.id}?date=${date}`}>
                          <span className="flex size-8 items-center justify-center rounded-full bg-sage font-serif text-xs font-bold text-forest">
                            {(name(r.id)[0] ?? "S").toUpperCase()}
                          </span>
                          {name(r.id)}
                        </Link>
                      </td>
                      <td>
                        <span className={`pill ${r.seconds > 0 ? "pill-sage" : "bg-cream text-fade"}`}>
                          <Icon name="clock" className="size-3.5" />
                          {minutesL(r.seconds, lang)}
                        </span>
                      </td>
                      <td className="tabular-nums font-semibold">{r.questions}</td>
                      <td className="tabular-nums font-semibold text-emerald">{r.correct}</td>
                      <td className="tabular-nums">{r.recitations.length}</td>
                      <td className="text-xs text-fade">{r.last ? whenL(r.last, lang) : "—"}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
