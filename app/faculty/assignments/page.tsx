import Link from "next/link";
import { createAssignment } from "@/app/actions/classes";
import { Banner } from "@/components/banner";
import { Due } from "@/components/faculty";
import { ActionForm } from "@/components/form";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { itemTitles } from "@/lib/content";
import { day } from "@/lib/format";
import { getI18n } from "@/lib/i18n-server";
import { db } from "@/lib/supabase/server";

export default async function Assignments() {
  const [{ t }, s] = await Promise.all([getI18n(), db()]);
  const [classes, list, titles, chapters] = await Promise.all([
    s.from("classes").select("id, name").order("name"),
    s.from("assignments").select("id, title, due_at, classes(name)").order("due_at", { ascending: false }),
    itemTitles(),
    s.from("chapters").select("id, book, number, name").order("position"),
  ]);
  const next = day(new Date(Date.now() + 7 * 864e5));

  return (
    <div className="space-y-6">
      <Banner art="manuscript" eyebrow={t.navHomework} title={t.assignmentsTitle}>
        {t.homeworkSub}
      </Banner>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <section className="card p-5">
          <h2>{t.activeAssignments}</h2>
          {!list.data?.length && <Empty>No assignments yet. Create one using the form.</Empty>}
          <div className="space-y-3">
            {list.data?.map((a: any) => (
              <Link key={a.id} href={`/faculty/assignments/${a.id}`} className="card-soft card-hover flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <strong className="font-serif text-lg text-forest">{a.title}</strong>
                  <p className="text-xs font-semibold text-fade">{a.classes?.name}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Due at={a.due_at} />
                  <Icon name="arrow" className="size-4 text-emerald" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="flex items-center gap-2">
            <Icon name="plus" className="size-5 text-emerald" />
            {t.createNewAssignment}
          </h2>
          {!classes.data?.length ? (
            <Empty>Create a batch first on the Batches page.</Empty>
          ) : (
            <ActionForm action={createAssignment} submit="Assign to batch">
              <label className="label">Title<input className="field" name="title" required placeholder="Week 1: Charaka Ch.1 Shlokas" /></label>
              <label className="label">Instructions for students<textarea className="field" name="instructions" rows={3} placeholder="Complete 3 good rounds and practice recitation once." /></label>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <label className="label">Batch / Class<select className="field" name="class_id">{classes.data.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                <label className="label">Type<select className="field" name="kind">
                  {[["shloka", "Shlokas"], ["herb", "Herb module"], ["classification", "Classification module"], ["quiz", "Quiz or assessment"], ["revision", "Revision task"], ["daily_mission", "Daily learning mission"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select></label>
                <label className="label">Starts (IST)<input className="field" type="datetime-local" name="start_at" defaultValue={`${day()}T00:00`} required /></label>
                <label className="label">Due (IST)<input className="field" type="datetime-local" name="due_at" defaultValue={`${next}T23:59`} required /></label>
                <label className="label">Good rounds per item<input className="field" type="number" name="required_reps" min={1} max={200} defaultValue={3} /></label>
                <label className="label">Target score (%)<input className="field" type="number" name="target_score" min={0} max={100} placeholder="60" /></label>
              </div>
              <fieldset className="mb-4 rounded-2xl border border-rule bg-cream p-4">
                <legend className="px-1 text-sm font-bold text-forest">Learning Content</legend>
                <details open className="mt-1">
                  <summary className="cursor-pointer text-sm font-bold text-emerald">Whole Chapters</summary>
                  <div className="mt-2 grid max-h-56 gap-1.5 overflow-y-auto py-1 text-sm">
                    {chapters.data?.map((c) => (
                      <label key={c.id} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-white">
                        <input type="checkbox" name="chapter" value={c.id} /> {c.book} {c.number}. {c.name}
                      </label>
                    ))}
                  </div>
                </details>
                {(["shloka", "herb", "classification"] as const).map((kind) => (
                  <details key={kind} className="mt-2">
                    <summary className="cursor-pointer text-sm font-bold capitalize text-emerald">Single {kind}s</summary>
                    <div className="mt-2 grid max-h-56 gap-1.5 overflow-y-auto py-1 text-sm sm:grid-cols-2">
                      {[...titles].filter(([, t]) => t.kind === kind).map(([id, t]) => (
                        <label key={id} className="flex items-center gap-2 rounded-lg px-2 py-1 hover:bg-white">
                          <input type="checkbox" name="item" value={`${kind}:${id}`} /> {t.title}
                        </label>
                      ))}
                    </div>
                  </details>
                ))}
              </fieldset>
            </ActionForm>
          )}
        </section>
      </div>
    </div>
  );
}
