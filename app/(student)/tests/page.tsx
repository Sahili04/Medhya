import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n-server";
import { when } from "@/lib/format";
import { db } from "@/lib/supabase/server";

export default async function Tests() {
  const [user, { t }] = await Promise.all([requireRole("student"), getI18n()]);
  const { data, error } = await (await db()).from("tests").select("*, test_attempts(score, total, submitted_at, student_id)").order("due_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (
    <div className="space-y-6">
      <Banner src="/images/scenes/scene-4.jpg" eyebrow={t.navTests} title={t.testsTitle}>
        {t.testsSub}
      </Banner>
      {!data.length && <Empty>No tests yet. They appear here when your faculty publishes one.</Empty>}
      <div className="grid gap-4 sm:grid-cols-2">
        {data.map((t) => {
          const done = t.test_attempts.filter((a: any) => a.student_id === user.id && a.submitted_at);
          const best = done.sort((a: any, b: any) => b.score - a.score)[0];
          const closed = new Date(t.due_at) < new Date();
          return (
            <div key={t.id} className="card card-hover flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`pill ${best ? "pill-sage" : closed ? "pill-lotus" : "pill-gold"}`}>
                    {best ? `Best: ${best.score}/${best.total}` : closed ? "Closed" : "Open"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-fade">
                    <Icon name="clock" className="size-3.5" />
                    {t.duration_min} min
                  </span>
                </div>
                <h2 className="mt-3 !mb-1 !text-xl">{t.title}</h2>
                <p className="text-sm text-fade">{t.closes} {when(t.due_at)}</p>
              </div>
              <Link className={`btn mt-5 w-full ${best ? "btn-quiet" : ""}`} href={`/tests/${t.id}`}>
                {best ? t.reviewRetake : t.openTest}
                <Icon name="arrow" className="size-4" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
