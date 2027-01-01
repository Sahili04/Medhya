import Link from "next/link";
import { notFound } from "next/navigation";
import { addQuestion, deleteQuestion, deleteTest, generateQuestions, saveTest, setPublished } from "@/app/actions/tests";
import { ActionForm, Confirm } from "@/components/form";
import { TestFields } from "@/components/test-fields";
import { Empty } from "@/components/ui";
import { when } from "@/lib/format";
import { db } from "@/lib/supabase/server";

export default async function Test({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await db();
  const { data: t } = await s.from("tests").select("*, test_questions(*), test_attempts(*), classes(class_memberships(student_id, profiles(full_name)))").eq("id", id).maybeSingle();
  if (!t) notFound();
  const [classes, chapters] = await Promise.all([s.from("classes").select("id, name"), s.from("chapters").select("id, book, number, name").order("position")]);
  const questions = [...t.test_questions].sort((a, b) => (a.created_at + a.id).localeCompare(b.created_at + b.id));
  const started = t.test_attempts.length > 0;
  return (
    <div className="max-w-3xl">
      <p><Link className="underline" href="/faculty/tests">All tests</Link></p>
      <h1 className="my-2">{t.title}</h1>
      <form action={setPublished} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="id" value={id} /><input type="hidden" name="published" value={String(!t.published)} />
        <span>{t.published ? "Students can see this test." : "Draft: students cannot see it."}</span>
        <button className="btn" disabled={!t.published && !questions.length}>{t.published ? "Unpublish" : "Publish to batch"}</button>
      </form>

      <section className="section">
        <h2>Results</h2>
        <div className="overflow-x-auto"><table><thead><tr><th>Student</th><th>Best score</th><th>Attempts</th><th>Last submitted</th></tr></thead>
          <tbody>{t.classes.class_memberships.map((m: any) => {
            const done = t.test_attempts.filter((a: any) => a.student_id === m.student_id && a.submitted_at);
            const best = [...done].sort((a: any, b: any) => b.score - a.score)[0];
            return <tr key={m.student_id}><td><Link className="underline" href={`/faculty/students/${m.student_id}`}>{m.profiles?.full_name}</Link></td><td>{best ? `${best.score} / ${best.total}` : "Not taken"}</td><td>{done.length}</td><td>{done.length ? when(done.map((a: any) => a.submitted_at).sort().at(-1)) : ""}</td></tr>;
          })}</tbody>
        </table></div>
      </section>

      <section className="section">
        <h2>Questions ({questions.length})</h2>
        {started && <p className="note mb-3">Students have started this test. Changing questions now makes scores hard to compare.</p>}
        {!questions.length && <Empty>Add questions below.</Empty>}
        <ol className="rows">{questions.map((q, i) => (
          <li key={q.id}><p>{i + 1}. {q.prompt} <span className="text-sm text-fade">({q.marks})</span></p>
            <p className="deva text-moss">Answer: {q.answer}</p>
            <form action={deleteQuestion}><input type="hidden" name="id" value={q.id} /><Confirm className="text-sm text-rubric underline" question="Delete this question?">Delete</Confirm></form></li>
        ))}</ol>
      </section>

      <section className="section">
        <h2>Write a question</h2>
        <ActionForm key={questions.length} action={addQuestion} submit="Add question">
          <input type="hidden" name="test_id" value={id} />
          <label className="label">Type<select className="field" name="type"><option value="mcq">Multiple choice</option><option value="typed">Written answer (matched word by word)</option></select></label>
          <label className="label">Question<textarea className="field" name="prompt" rows={2} required /></label>
          <label className="label">Correct answer<input className="field deva" name="answer" required /></label>
          <label className="label">Wrong options, one per line (multiple choice)<textarea className="field deva" name="wrong" rows={3} /></label>
          <label className="label">Marks<input className="field" type="number" name="marks" min={1} max={20} defaultValue={1} /></label>
        </ActionForm>
      </section>

      <section className="section">
        <h2>Make questions from a chapter</h2>
        <ActionForm action={generateQuestions} submit="Add these questions">
          <input type="hidden" name="test_id" value={id} />
          <label className="label">Chapter<select className="field" name="chapter_id">{chapters.data?.map((c) => <option key={c.id} value={c.id}>{c.book} {c.number}. {c.name}</option>)}</select></label>
          <label className="label">Type<select className="field" name="type"><option value="mcq">Choose the next line</option><option value="typed">Write the next line</option></select></label>
          <label className="label">How many<input className="field" type="number" name="count" min={1} max={30} defaultValue={5} /></label>
        </ActionForm>
      </section>

      <section className="section">
        <h2>Test settings</h2>
        <ActionForm action={saveTest} submit="Save settings"><TestFields classes={classes.data ?? []} test={t} /></ActionForm>
        <form action={deleteTest} className="mt-5"><input type="hidden" name="id" value={id} /><Confirm className="text-rubric underline" question="Delete this test and all results?">Delete test</Confirm></form>
      </section>
    </div>
  );
}
