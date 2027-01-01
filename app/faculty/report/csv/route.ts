import { currentUser } from "@/lib/auth";
import { classReport } from "@/lib/faculty";

export async function GET(request: Request) {
  const user = await currentUser();
  if (user?.role !== "faculty") return new Response("Faculty only", { status: 403 });
  const q = new URL(request.url).searchParams;
  const days = [7, 30, 90].includes(Number(q.get("days"))) ? Number(q.get("days")) : 7;
  const report = await classReport(q.get("class") ?? undefined, days);
  // Quote every cell and neutralise spreadsheet formulas in names.
  const cell = (v: unknown) => `"${String(v ?? "").replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [["Student", "Homework done", "Homework assigned", "Overdue", "Average score", "Rounds", "Minutes", "Streak", "Mastered", "Last active"],
    ...report.students.map((s) => [s.name, s.done, s.assigned, s.overdue, s.score, s.rounds, Math.round(s.seconds / 60), s.streak, s.mastered, s.lastActive])];
  return new Response("\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="medhya-report-${days}d.csv"` },
  });
}
