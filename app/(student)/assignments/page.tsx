import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty, Meter } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { ITEM_PATH, itemTitles } from "@/lib/content";
import { when } from "@/lib/format";
import { studentRecord } from "@/lib/progress";

export default async function Assignments() {
  const user = await requireRole("student");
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
                  {a.done ? (a.late ? "Done late" : "Completed") : overdue ? `Overdue · ${when(a.due_at)}` : `Due ${when(a.due_at)}`}
                </span>
                <span className="text-xs font-semibold text-fade">{a.required_reps} rounds · {a.target_score ?? 60}%+</span>
              </div>
              <h3 className="mt-3 !text-xl">{a.title}</h3>
              {a.instructions && <p className="mt-1 whitespace-pre-line text-sm text-fade">{a.instructions}</p>}
              <div className="mt-4">
                <Meter label={`${a.reps} rounds practised`} value={a.progress} tone={a.done ? "emerald" : overdue ? "lotus" : "gold"} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {a.assignment_items.filter((i: any) => titles.has(i.item_id)).map((i: any) => (
                  <Link key={i.item_id} className="btn btn-quiet !min-h-9 !px-3 !py-1 !text-sm" href={`${ITEM_PATH[i.kind as keyof typeof ITEM_PATH]}/${i.item_id}`}>
                    {titles.get(i.item_id)!.title} →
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
      <Banner art="manuscript" eyebrow="Google Classroom–Style Tasks" title="My Homework">
        Digital practice counts toward every assignment. Your faculty decides whether it replaces written homework.
      </Banner>
      {group("To Do", r.assignments.filter((a) => !a.done), "Nothing pending right now! Great job staying ahead.")}
      {group("Completed", r.assignments.filter((a) => a.done), "Completed homework will bloom here.", true)}
    </div>
  );
}
