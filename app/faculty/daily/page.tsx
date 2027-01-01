import Link from "next/link";
import { Banner } from "@/components/banner";
import { Live } from "@/components/live";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { dayActivity, validDay } from "@/lib/day";
import { minutes, when } from "@/lib/format";
import { db } from "@/lib/supabase/server";

export default async function Daily({ searchParams }: { searchParams: Promise<{ class?: string; date?: string }> }) {
  const q = await searchParams;
  const date = validDay(q.date);
  const classes = (await (await db()).from("classes").select("id, name, class_memberships(student_id, profiles(full_name))").order("name")).data ?? [];
  const current = classes.find((c) => c.id === q.class) ?? classes[0];
  const members = (current?.class_memberships ?? []) as any[];
  const rows = members.length ? await dayActivity(members.map((m) => m.student_id), date) : [];
  const name = (id: string) => members.find((m) => m.student_id === id)?.profiles?.full_name ?? "Student";

  return (
    <div className="space-y-6">
      <Banner art="rise" focus="center 22%" eyebrow="Live Activity Tracker" title="Day-by-Day Study Log">
        See exactly how much time each student spent, how many questions they solved, and every recitation on a chosen date.
      </Banner>
      <Live />

      <form className="card-soft flex flex-wrap items-end gap-3 p-4">
        <label className="min-w-44 flex-1 text-xs font-bold uppercase tracking-wider text-fade">
          Batch
          <select className="field mt-1 text-sm font-semibold normal-case text-ink" name="class" defaultValue={current?.id}>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="text-xs font-bold uppercase tracking-wider text-fade">
          Date
          <input className="field mt-1 text-sm font-semibold normal-case text-ink" type="date" name="date" defaultValue={date} />
        </label>
        <button className="btn btn-quiet">Show Day</button>
      </form>

      {!members.length ? (
        <Empty>No students in this batch yet.</Empty>
      ) : (
        <div className="card overflow-hidden p-4">
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr><th>Student</th><th>Time in App</th><th>Questions</th><th>Fully Correct</th><th>Recitations</th><th>Last Active</th></tr>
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
                          {minutes(r.seconds)}
                        </span>
                      </td>
                      <td className="tabular-nums font-semibold">{r.questions}</td>
                      <td className="tabular-nums font-semibold text-emerald">{r.correct}</td>
                      <td className="tabular-nums">{r.recitations.length}</td>
                      <td className="text-xs text-fade">{r.last ? when(r.last) : "Not this day"}</td>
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
