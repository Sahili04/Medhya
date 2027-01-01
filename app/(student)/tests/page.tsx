import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { requireRole } from "@/lib/auth";
import { whenL } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { db } from "@/lib/supabase/server";

export default async function Tests() {
  const [user, { lang, t }] = await Promise.all([requireRole("student"), getI18n()]);
  const { data, error } = await (await db()).from("tests").select("*, test_attempts(score, total, submitted_at, student_id)").order("due_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (
    <div className="space-y-6">
      <Banner src="/images/scenes/scene-4.jpg" eyebrow={t.navTests} title={t.testsTitle}>
        {t.testsSub}
      </Banner>
      {!data.length && <Empty>{t.noTestsYet}</Empty>}
      <div className="grid gap-4 sm:grid-cols-2">
        {data.map((test) => {
          const done = test.test_attempts.filter((a: any) => a.student_id === user.id && a.submitted_at);
          const best = done.sort((a: any, b: any) => b.score - a.score)[0];
          const closed = new Date(test.due_at) < new Date();
          return (
            <div key={test.id} className="card card-hover flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className={`pill ${best ? "pill-sage" : closed ? "pill-lotus" : "pill-gold"}`}>
                    {best ? `${t.best}: ${best.score}/${best.total}` : closed ? t.overdue : t.open}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-fade">
                    <Icon name="clock" className="size-3.5" />
                    {test.duration_min} {t.minWord}
                  </span>
                </div>
                <h2 className="mt-3 !mb-1 !text-xl">{test.title}</h2>
                <p className="text-sm text-fade">{t.closes} {whenL(test.due_at, lang)}</p>
              </div>
              <Link className={`btn mt-5 w-full ${best ? "btn-quiet" : ""}`} href={`/tests/${test.id}`}>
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
