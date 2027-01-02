import "server-only";
import { cache } from "react";
import { average, day, daysAgo } from "./format";
import { db } from "./supabase/server";

export type Progress = { kind: "shloka" | "herb" | "classification"; item_id: string; level: number; attempts: number; errors: number; accuracy: number; seconds_spent: number; last_practiced_at: string };

/** Everything the student pages need about one student. RLS limits who can ask. */
export const studentRecord = cache(async (studentId: string) => {
  const s = await db();
  const mine = (table: string, columns = "*") => s.from(table).select(columns).eq("student_id", studentId);
  const [progress, schedule, xp, streak, attempts, badges, memberships] = await Promise.all([
    mine("learning_progress"), mine("revision_schedules"),
    mine("xp_transactions", "amount, created_at").order("created_at", { ascending: false }).limit(1000),
    mine("streak_records").maybeSingle(),
    mine("quiz_attempts").order("created_at", { ascending: false }).limit(1000),
    mine("student_achievements", "code, earned_at"),
    s.from("class_memberships").select("class_id, classes(name)").eq("student_id", studentId),
  ]);
  const failed = [progress, schedule, xp, streak, attempts, badges, memberships].find((r) => r.error);
  if (failed) throw new Error(failed.error!.message);
  const classIds = (memberships.data ?? []).map((m) => m.class_id);
  const assignments = classIds.length
    ? (await s.from("assignments").select("*, assignment_items(kind, item_id), assignment_submissions(*)").in("class_id", classIds).lte("start_at", new Date().toISOString()).order("due_at")).data ?? []
    : [];
  const xpRows = (xp.data ?? []) as unknown as { amount: number; created_at: string }[];
  const total = xpRows.reduce((t, x) => t + x.amount, 0);
  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const d = daysAgo(n);
    return { day: d, xp: xpRows.filter((x) => day(x.created_at) === d).reduce((t, x) => t + x.amount, 0) };
  });
  // Weekly total runs from Monday (IST).
  const weekday = (new Date(day() + "T00:00:00Z").getUTCDay() + 6) % 7;
  const weekXp = week.slice(6 - weekday).reduce((t, d) => t + d.xp, 0);
  const row = streak.data as unknown as { current: number; longest: number; last_active: string } | null;
  const dueRows = (schedule.data ?? []) as unknown as { kind: Progress["kind"]; item_id: string; due_at: string }[];
  return {
    progress: (progress.data ?? []) as unknown as Progress[],
    due: dueRows.filter((r) => new Date(r.due_at) <= new Date()),
    total, week, weekXp, today: week[6].xp,
    streak: row && row.last_active >= daysAgo(1) ? row.current : 0,
    longest: row?.longest ?? 0,
    attempts: (attempts.data ?? []) as unknown as { kind: string; item_id: string; exercise_type: string; score: number; seconds: number; created_at: string }[],
    badges: (badges.data ?? []) as unknown as { code: string; earned_at: string }[],
    classes: (memberships.data ?? []) as unknown as { class_id: string; classes: { name: string } }[],
    assignments: assignments.map((a) => {
      const sub = a.assignment_submissions.find((x: any) => x.student_id === studentId);
      return { ...a, progress: sub?.progress ?? 0, reps: sub?.reps ?? 0, done: !!sub?.completed_at, late: !!sub?.is_late, accuracy: sub?.accuracy as number | null };
    }),
  };
});

/** Share of all available items' seven mastery steps that have been earned. */
export function mastery(progress: Progress[], ids: string[]) {
  return ids.length ? average(ids.map((id) => ((progress.find((p) => p.item_id === id)?.level ?? 1) - 1) * (100 / 6))) : 0;
}
