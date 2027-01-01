import "server-only";
import { day } from "./format";
import { db } from "./supabase/server";

export const validDay = (d?: string) => (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) ? d : day());
const range = (d: string) => [`${d}T00:00:00+05:30`, `${d}T23:59:59.999+05:30`] as const;

export async function dayActivity(studentIds: string[], date: string) {
  const s = await db();
  const [from, to] = range(date);
  const ids = studentIds.length ? studentIds : ["00000000-0000-0000-0000-000000000000"];
  // One request per student keeps each under the 1000-row limit.
  return Promise.all(ids.map(async (id) => {
    const [time, answers, recitations] = await Promise.all([
      s.from("study_days").select("*").eq("student_id", id).eq("day", date).maybeSingle(),
      s.from("answer_log").select("*").eq("student_id", id).gte("created_at", from).lte("created_at", to).order("created_at", { ascending: false }).limit(1000),
      s.from("recitation_attempts").select("*, shlokas(title)").eq("student_id", id).gte("created_at", from).lte("created_at", to).order("created_at", { ascending: false }),
    ]);
    const failed = time.error ?? answers.error ?? recitations.error;
    if (failed) throw new Error(failed.message);
    const a = answers.data ?? [];
    return {
      id, seconds: time.data?.seconds ?? 0, first: time.data?.first_seen as string | undefined, last: time.data?.last_seen as string | undefined,
      answers: a, recitations: recitations.data ?? [], questions: a.length, correct: a.filter((x) => x.score === 100).length,
    };
  }));
}
