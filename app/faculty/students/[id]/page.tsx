import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { StatTile } from "@/components/botanical";
import { Icon } from "@/components/icons";
import { Empty, Mastery } from "@/components/ui";
import { Live } from "@/components/live";
import { itemTitles } from "@/lib/content";
import { dayActivity, validDay } from "@/lib/day";
import { EXERCISE_NAMES } from "@/lib/exercises";
import { average, minutes, when } from "@/lib/format";
import { studentRecord } from "@/lib/progress";
import { db } from "@/lib/supabase/server";

export default async function Student({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ date?: string }> }) {
  const { id } = await params;
  const date = validDay((await searchParams).date);
  const s = await db();
  const { data: profile } = await s.from("profiles").select("full_name, role").eq("id", id).maybeSingle();
  if (!profile || profile.role !== "student") notFound();
  const [r, titles] = await Promise.all([studentRecord(id), itemTitles()]);
  const [today] = await dayActivity([id], date);
  const title = (x: string) => titles.get(x)?.title ?? "Removed item";
  const weak = r.progress.filter((p) => p.errors > 0 && p.accuracy < 75);
  const totalSec = r.progress.reduce((t, p) => t + p.seconds_spent, 0);
  const avgScore = r.attempts.length ? `${average(r.attempts.map((a) => a.score))}%` : "–";

  return (
    <div className="space-y-6">
      <Link className="btn btn-quiet !min-h-9 !px-3.5 !py-1 !text-sm" href="/faculty/daily">
        ← Back to daily log
      </Link>

      <Banner art="gurukul" focus="center 30%" eyebrow="Individual Student Report" title={profile.full_name}>
        {r.total} XP · {r.streak} day streak · {minutes(totalSec)} in exercises
      </Banner>

      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatTile label="Total XP" value={r.total} icon="sparkles" tone="gold" />
        <StatTile label="Avg Score" value={avgScore} icon="award" tone="forest" />
        <StatTile label="Time on Date" value={minutes(today.seconds)} icon="clock" tone="moss" />
        <StatTile label="Day Questions" value={today.questions} sub={`${today.correct} fully correct`} icon="check" tone="forest" />
      </div>

      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="!mb-0 flex items-center gap-2">
            <Icon name="calendar" className="size-5 text-emerald" />
            One Day in Detail
          </h2>
          <form className="flex items-center gap-2">
            <input className="field !mt-0 !w-auto" type="date" name="date" defaultValue={date} />
            <button className="btn btn-quiet !min-h-10">Show</button>
          </form>
        </div>
        <Live />
        <p className="mb-4 rounded-xl bg-mint px-4 py-2.5 text-sm font-semibold text-forest">
          {minutes(today.seconds)} in app · {today.questions} questions answered · {today.correct} fully correct · {today.recitations.length} {today.recitations.length === 1 ? "recitation" : "recitations"}
          {today.first ? ` · First seen ${when(today.first)}, last ${when(today.last!)}` : ""}
        </p>

        <h3 className="mt-4 mb-2">Questions &amp; Answers</h3>
        {!today.answers.length && <Empty>No questions answered on this day.</Empty>}
        <div className="space-y-2.5">
          {today.answers.map((a: any) => (
            <details key={a.id} className="card-soft p-3.5">
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 font-semibold text-forest">
                <span>
                  <span className={`pill mr-2 ${a.score === 100 ? "pill-sage" : "pill-lotus"}`}>{a.score === 100 ? "100%" : `${a.score}%`}</span>
                  {a.prompt}
                </span>
                <span className="text-xs font-normal text-fade">{EXERCISE_NAMES[a.exercise] ?? "Test"}, {when(a.created_at)}</span>
              </summary>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-white p-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-fade">Student answered</p>
                  <p className="deva mt-1 whitespace-pre-line">{a.response}</p>
                </div>
                <div className="rounded-xl bg-mint p-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald">Correct answer</p>
                  <p className="deva mt-1 whitespace-pre-line">{a.correct_answer}</p>
                </div>
              </div>
            </details>
          ))}
        </div>

        <h3 className="mt-6 mb-2">Recitations</h3>
        {!today.recitations.length && <Empty>None on this day.</Empty>}
        <div className="space-y-2.5">
          {today.recitations.map((a: any) => (
            <div key={a.id} className="card-soft p-3.5">
              <div className="flex flex-wrap justify-between gap-2">
                <strong className="text-forest">{a.shlokas?.title}</strong>
                <span className="pill pill-gold">{a.completion}% matched · {a.method === "typed" ? "typed" : "spoken"} · {when(a.created_at)}</span>
              </div>
              <p className="mt-2 flex flex-wrap gap-2">
                {a.result.words.map((w: any, i: number) => (
                  <span key={i} className={`deva rounded-lg px-2 py-0.5 ${w.status === "correct" ? "bg-mint text-forest" : "bg-lotus-soft text-rubric underline decoration-dashed"}`}>
                    {w.word}
                  </span>
                ))}
              </p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2>Homework</h2>
          {!r.assignments.length && <Empty>No homework assigned.</Empty>}
          <div className="space-y-2.5">
            {r.assignments.map((a) => (
              <div key={a.id} className="card-soft flex flex-wrap items-center justify-between gap-2 p-3.5">
                <strong className="text-forest">{a.title}</strong>
                <span className={`pill ${a.done ? (a.late ? "pill-gold" : "pill-sage") : "pill-lotus"}`}>
                  {a.done ? (a.late ? "Done late" : "Completed") : `${a.progress}% · due ${when(a.due_at)}`}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-5">
          <h2>Weak Areas</h2>
          {!weak.length ? (
            <Empty>No weak areas recorded.</Empty>
          ) : (
            <div className="space-y-2.5">
              {weak.map((p) => (
                <div key={p.item_id} className="card-soft flex items-center justify-between gap-2 p-3.5">
                  <strong className="text-forest">{title(p.item_id)}</strong>
                  <span className="pill pill-lotus">{Math.round(p.accuracy)}%</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card p-5">
        <h2>Memorization Levels</h2>
        {!r.progress.length && <Empty>Not started.</Empty>}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {r.progress.map((p) => (
            <div key={p.item_id} className="card-soft flex flex-wrap items-center justify-between gap-2 p-3.5">
              <div>
                <strong className="text-forest">{title(p.item_id)}</strong>
                <span className="block text-xs text-fade">{p.attempts} rounds · last {when(p.last_practiced_at)}</span>
              </div>
              <Mastery level={p.level} />
            </div>
          ))}
        </div>
      </section>

      <section className="card p-5">
        <h2>Recent History</h2>
        <div className="overflow-x-auto">
          <table>
            <thead><tr><th>When</th><th>Item</th><th>Exercise</th><th>Score</th></tr></thead>
            <tbody>
              {r.attempts.slice(0, 40).map((a, i) => (
                <tr key={i}>
                  <td className="text-xs text-fade">{when(a.created_at)}</td>
                  <td className="font-semibold text-forest">{title(a.item_id)}</td>
                  <td>{EXERCISE_NAMES[a.exercise_type] ?? "Recitation"}</td>
                  <td><span className={`pill ${a.score >= 70 ? "pill-sage" : "pill-lotus"}`}>{a.score}%</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
