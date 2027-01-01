import "server-only";
import { average, daysAgo, day } from "./format";
import { db } from "./supabase/server";

/** PostgREST returns at most 1000 rows per request, so page through. */
async function all<T>(query: (from: number, to: number) => PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await query(from, from + 999);
    if (error) throw new Error(error.message);
    out.push(...(data as T[]));
    if ((data as T[]).length < 1000) return out;
  }
}

export async function classReport(classId?: string, days = 7) {
  const s = await db();
  const classes = (await s.from("classes").select("id, name, batch, join_code, class_memberships(student_id, profiles(full_name))").order("created_at")).data ?? [];
  const chosen = classes.filter((c) => !classId || c.id === classId);
  const names = new Map<string, string>(chosen.flatMap((c) => c.class_memberships.map((m: any) => [m.student_id, m.profiles?.full_name ?? "Student"] as [string, string])));
  const ids = [...names.keys()];
  const since = new Date(daysAgo(days - 1) + "T00:00:00+05:30").toISOString();
  const none = ["00000000-0000-0000-0000-000000000000"];
  const who = ids.length ? ids : none;
  const classIds = chosen.length ? chosen.map((c) => c.id) : none;
  const [attempts, progress, streaks, assignments] = await Promise.all([
    all<{ student_id: string; kind: string; item_id: string; score: number; seconds: number; created_at: string }>((a, b) =>
      s.from("quiz_attempts").select("student_id, kind, item_id, score, seconds, created_at").in("student_id", who).gte("created_at", since).order("created_at").range(a, b)),
    all<{ student_id: string; kind: string; item_id: string; level: number; errors: number; accuracy: number; attempts: number }>((a, b) =>
      s.from("learning_progress").select("*").in("student_id", who).order("student_id").order("item_id").range(a, b)),
    s.from("streak_records").select("*").in("student_id", who).then((r) => r.data ?? []),
    s.from("assignments").select("*, assignment_items(kind, item_id), assignment_submissions(*)").in("class_id", classIds).lte("start_at", new Date().toISOString()).order("due_at").then((r) => r.data ?? []),
  ]);
  const students = ids.map((id) => {
    const mine = attempts.filter((a) => a.student_id === id);
    const theirs = assignments.filter((a) => chosen.find((c) => c.id === a.class_id)?.class_memberships.some((m: any) => m.student_id === id));
    const done = theirs.filter((a) => a.assignment_submissions.some((x: any) => x.student_id === id && x.completed_at));
    const overdue = theirs.filter((a) => new Date(a.due_at) < new Date() && !done.includes(a)).length;
    const streak = streaks.find((x) => x.student_id === id);
    const inactive = !streak || streak.last_active < daysAgo(2);
    const score = mine.length ? average(mine.map((a) => a.score)) : null;
    return {
      id, name: names.get(id)!, rounds: mine.length, score, seconds: mine.reduce((t, a) => t + a.seconds, 0),
      assigned: theirs.length, done: done.length, overdue, inactive,
      streak: inactive ? 0 : streak!.current, lastActive: streak?.last_active as string | undefined,
      mastered: progress.filter((p) => p.student_id === id && p.level === 7).length,
      behind: overdue > 0 || (score !== null && score < 60),
    };
  }).sort((a, b) => a.name.localeCompare(b.name));

  const byItem = new Map<string, number[]>();
  attempts.forEach((a) => byItem.set(a.item_id, [...(byItem.get(a.item_id) ?? []), a.score]));
  const difficult = [...byItem].map(([id, scores]) => ({ id, accuracy: average(scores), attempts: scores.length }))
    .sort((a, b) => a.accuracy - b.accuracy);
  const daily = Array.from({ length: days }, (_, i) => daysAgo(days - 1 - i)).map((d) => {
    const rows = attempts.filter((a) => day(a.created_at) === d);
    return { day: d, rounds: rows.length, students: new Set(rows.map((r) => r.student_id)).size };
  });
  const possible = students.reduce((t, x) => t + x.assigned, 0);
  return {
    classes, students, difficult, daily, assignments,
    completion: possible ? Math.round((100 * students.reduce((t, x) => t + x.done, 0)) / possible) : 0,
    averageScore: attempts.length ? average(attempts.map((a) => a.score)) : null,
    assignedShlokas: new Set(assignments.flatMap((a) => a.assignment_items.filter((i: any) => i.kind === "shloka").map((i: any) => i.item_id))).size,
  };
}
