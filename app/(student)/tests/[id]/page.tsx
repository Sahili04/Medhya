import Link from "next/link";
import { notFound } from "next/navigation";
import { startTest, submitTest } from "@/app/actions/tests";
import { TestForm } from "@/components/test-form";
import { requireRole } from "@/lib/auth";
import { when } from "@/lib/format";
import { admin, db } from "@/lib/supabase/server";

export default async function TakeTest({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireRole("student");
  const { data: t } = await (await db()).from("tests").select("*, test_attempts(*)").eq("id", id).maybeSingle();
  if (!t) notFound();
  const mine = t.test_attempts.filter((a: any) => a.student_id === user.id);
  const open = mine.find((a: any) => !a.submitted_at);
  const now = Date.now();
  const isOpen = now >= new Date(t.start_at).getTime() && now <= new Date(t.due_at).getTime();
  // Questions are sent without their answers, and only once an attempt has started.
  const questions = open ? (await admin().from("test_questions").select("id, type, prompt, options, marks").eq("test_id", id).order("created_at").order("id")).data ?? [] : [];
  const deadline = open ? Math.min(new Date(open.started_at).getTime() + t.duration_min * 60000, new Date(t.due_at).getTime()) : 0;
  return (
    <div className="mx-auto max-w-2xl">
      <p><Link className="underline" href="/tests">All tests</Link></p>
      <h1 className="my-2">{t.title}</h1>
      {t.instructions && <p className="whitespace-pre-line">{t.instructions}</p>}
      {open ? (
        <TestForm action={submitTest} testId={id} questions={questions} deadline={deadline} />
      ) : (
        <>
          {mine.map((a: any) => <p key={a.id} className="folio my-3 text-center font-serif text-xl">Attempt {a.attempt_no}: {a.score} of {a.total}</p>)}
          {isOpen && mine.length < t.max_attempts ? (
            <form action={startTest} className="mt-4">
              <input type="hidden" name="id" value={id} />
              <p className="mb-3 text-fade">{t.duration_min} minutes. The clock starts when you press the button.</p>
              <button className="btn">Start test</button>
            </form>
          ) : <p className="mt-4 text-fade">{now < new Date(t.start_at).getTime() ? `Opens ${when(t.start_at)}.` : mine.length ? "No attempts left." : "This test has closed."}</p>}
        </>
      )}
    </div>
  );
}
