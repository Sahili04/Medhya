import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteAssignment, updateAssignment } from "@/app/actions/classes";
import { ActionForm, Confirm } from "@/components/form";
import { itemTitles } from "@/lib/content";
import { average, when } from "@/lib/format";
import { db } from "@/lib/supabase/server";

export default async function Assignment({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await db();
  const { data: a } = await s.from("assignments").select("*, classes(name, class_memberships(student_id, profiles(full_name))), assignment_items(*), assignment_submissions(*)").eq("id", id).maybeSingle();
  if (!a) notFound();
  const titles = await itemTitles();
  const rows = a.classes.class_memberships.map((m: any) => ({ ...m, sub: a.assignment_submissions.find((x: any) => x.student_id === m.student_id) }));
  const overdue = new Date(a.due_at) < new Date();
  return (
    <>
      <h1>{a.title}</h1>
      <p className="text-fade">{a.classes.name}. {when(a.start_at)} to {when(a.due_at)}. {a.required_reps} rounds per item at {a.target_score ?? 60}% or more.</p>
      <p>{a.assignment_items.map((i: any) => titles.get(i.item_id)?.title).filter(Boolean).join(", ")}</p>
      <p className="mt-3 font-bold">{rows.length ? Math.round((100 * rows.filter((r: any) => r.sub?.completed_at).length) / rows.length) : 0}% of students completed. Average accuracy {average(rows.filter((r: any) => r.sub?.accuracy != null).map((r: any) => Number(r.sub.accuracy)))}%.</p>
      <div className="section overflow-x-auto">
        <table><thead><tr><th>Student</th><th>Progress</th><th>Rounds</th><th>Accuracy</th><th>Status</th></tr></thead>
          <tbody>{rows.map((r: any) => (
            <tr key={r.student_id}>
              <td><Link className="underline" href={`/faculty/students/${r.student_id}`}>{r.profiles?.full_name}</Link></td>
              <td>{r.sub?.progress ?? 0}%</td><td>{r.sub?.reps ?? 0}</td><td>{r.sub?.accuracy != null ? `${Math.round(r.sub.accuracy)}%` : "–"}</td>
              <td className={r.sub?.is_late || (overdue && !r.sub?.completed_at) ? "text-rubric" : ""}>{r.sub?.completed_at ? (r.sub.is_late ? "Late" : "Done") : overdue ? "Overdue" : "Pending"}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <details className="section max-w-xl">
        <summary className="cursor-pointer font-bold">Edit this homework</summary>
        <ActionForm action={updateAssignment} submit="Save changes" className="mt-3">
          <input type="hidden" name="id" value={a.id} />
          <label className="label">Title<input className="field" name="title" defaultValue={a.title} required /></label>
          <label className="label">Instructions<textarea className="field" name="instructions" rows={3} defaultValue={a.instructions ?? ""} /></label>
          <label className="label">Due (IST)<input className="field" type="datetime-local" name="due_at" defaultValue={new Date(new Date(a.due_at).getTime() + 330 * 60000).toISOString().slice(0, 16)} required /></label>
          <label className="label">Good rounds per item<input className="field" type="number" name="required_reps" min={1} max={200} defaultValue={a.required_reps} /></label>
          <label className="label">Score a round must reach (%)<input className="field" type="number" name="target_score" min={0} max={100} defaultValue={a.target_score ?? ""} /></label>
        </ActionForm>
      </details>
      <form action={deleteAssignment} className="mt-6"><input type="hidden" name="id" value={a.id} /><Confirm className="text-rubric underline" question="Delete this assignment and its submissions?">Delete assignment</Confirm></form>
    </>
  );
}
