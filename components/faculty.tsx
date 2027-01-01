import Link from "next/link";
import { StatTile } from "./botanical";
import type { classReport } from "@/lib/faculty";
import { minutes, when } from "@/lib/format";

type Report = Awaited<ReturnType<typeof classReport>>;

export function Filters({ report, classId, days }: { report: Report; classId?: string; days: number }) {
  return (
    <form className="no-print card-soft flex flex-wrap items-end gap-3 p-4">
      <label className="min-w-44 flex-1 text-xs font-bold uppercase tracking-wider text-fade">
        Batch / Class
        <select className="field mt-1 text-sm font-semibold normal-case text-ink" name="class" defaultValue={classId ?? ""}>
          <option value="">All my classes</option>
          {report.classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="min-w-36 text-xs font-bold uppercase tracking-wider text-fade">
        Period
        <select className="field mt-1 text-sm font-semibold normal-case text-ink" name="days" defaultValue={days}>
          {[7, 30, 90].map((d) => <option key={d} value={d}>Last {d} days</option>)}
        </select>
      </label>
      <button className="btn btn-quiet">Apply Filter</button>
    </form>
  );
}

export function Numbers({ report }: { report: Report }) {
  return (
    <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-3">
      <StatTile label="Students" value={report.students.length} icon="people" tone="forest" />
      <StatTile label="Shlokas Assigned" value={report.assignedShlokas} icon="book" tone="moss" />
      <StatTile label="Homework Done" value={`${report.completion}%`} icon="work" tone="gold" />
      <StatTile label="Average Score" value={report.averageScore === null ? "–" : `${report.averageScore}%`} icon="award" tone="forest" />
      <StatTile label="Falling Behind" value={report.students.filter((s) => s.behind).length} icon="alert" tone="lotus" />
      <StatTile label="Inactive 3+ Days" value={report.students.filter((s) => s.inactive).length} icon="clock" tone="lotus" />
    </div>
  );
}

export function Daily({ report }: { report: Report }) {
  const max = Math.max(1, ...report.daily.map((d) => d.rounds));
  return (
    <figure className="pt-2">
      <div className="flex h-44 items-end gap-1 rounded-2xl bg-cream p-3 sm:gap-2">
        {report.daily.map((d) => (
          <div key={d.day} className="group flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${d.day}: ${d.rounds} rounds by ${d.students} students`}>
            {d.rounds > 0 && <span className="text-[10px] font-bold text-fade opacity-0 transition group-hover:opacity-100">{d.rounds}</span>}
            <div
              className="w-full rounded-t-xl bg-gradient-to-t from-forest to-[#4b8f64] transition-all duration-500"
              style={{ height: `${(100 * d.rounds) / max}%`, minHeight: d.rounds ? 8 : 3 }}
            />
          </div>
        ))}
      </div>
      <figcaption className="mt-2 flex flex-wrap justify-between gap-2 text-xs font-semibold text-fade">
        <span>{report.daily[0].day}</span>
        <span>Practice rounds per day · Peak {max === 1 && !report.daily.some((d) => d.rounds) ? 0 : max}</span>
        <span>{report.daily.at(-1)!.day}</span>
      </figcaption>
    </figure>
  );
}

export function StudentTable({ report }: { report: Report }) {
  if (!report.students.length) return <p className="py-4 text-sm text-fade">No students yet. Share a joining code from the Batches page.</p>;
  return (
    <div className="overflow-x-auto">
      <table>
        <thead>
          <tr><th>Student</th><th>Homework</th><th>Score</th><th>Rounds</th><th>Time</th><th>Streak</th><th>Status</th></tr>
        </thead>
        <tbody>
          {report.students.map((s) => {
            const flags = [
              s.overdue ? `${s.overdue} overdue` : "",
              s.score !== null && s.score < 60 ? "low scores" : "",
              s.inactive ? "inactive" : "",
            ].filter(Boolean);
            return (
              <tr key={s.id}>
                <td>
                  <Link className="inline-flex items-center gap-2.5 font-semibold text-forest hover:underline" href={`/faculty/students/${s.id}`}>
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sage font-serif text-sm font-bold text-forest">
                      {(s.name[0] ?? "S").toUpperCase()}
                    </span>
                    {s.name}
                  </Link>
                </td>
                <td className="tabular-nums font-semibold">{s.done}/{s.assigned}</td>
                <td className="tabular-nums font-semibold">{s.score === null ? "–" : `${s.score}%`}</td>
                <td className="tabular-nums">{s.rounds}</td>
                <td className="tabular-nums">{minutes(s.seconds)}</td>
                <td>
                  <span className="pill pill-gold">{s.streak}d</span>
                </td>
                <td>
                  {flags.length ? (
                    <span className="pill pill-lotus">{flags.join(", ")}</span>
                  ) : (
                    <span className="pill pill-sage">On track</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export const Due = ({ at }: { at: string }) => <span className="text-xs font-semibold text-fade">Due {when(at)}</span>;
