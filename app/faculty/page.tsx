import Link from "next/link";
import { Banner } from "@/components/banner";
import { Live } from "@/components/live";
import { Daily, Filters, Numbers, StudentTable } from "@/components/faculty";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { itemTitles } from "@/lib/content";
import { classReport } from "@/lib/faculty";
import { getI18n } from "@/lib/i18n-server";

export default async function Overview({ searchParams }: { searchParams: Promise<{ class?: string; days?: string }> }) {
  const q = await searchParams;
  const days = [7, 30, 90].includes(Number(q.days)) ? Number(q.days) : 7;
  const [report, titles, { t }] = await Promise.all([classReport(q.class, days), itemTitles(), getI18n()]);
  return (
    <div className="space-y-6">
      <Banner
        art="gurukul"
        focus="center 35%"
        eyebrow={t.faculty}
        title={t.classOverview}
        right={
          <div className="flex flex-wrap gap-2">
            <Link className="btn btn-gold" href="/faculty/classes">
              <Icon name="building" className="size-4" />
              {t.manageBatches}
            </Link>
            <Link className="btn btn-quiet !bg-white/95" href="/faculty/tests">
              <Icon name="plus" className="size-4" />
              {t.newTest}
            </Link>
          </div>
        }
      >
        {t.classOverviewSub}
      </Banner>

      <Live />
      <Filters report={report} classId={q.class} days={days} />
      <Numbers report={report} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-5">
          <h2 className="flex items-center gap-2">
            <Icon name="chart" className="size-5 text-emerald" />
            {t.practiceOverTime}
          </h2>
          <Daily report={report} />
        </section>

        <section className="card p-5">
          <h2 className="flex items-center gap-2">
            <Icon name="alert" className="size-5 text-lotus" />
            {t.hardestForClass}
          </h2>
          {!report.difficult.length && <Empty>No practice in this period yet.</Empty>}
          <div className="space-y-2.5">
            {report.difficult
              .filter((d) => titles.has(d.id))
              .slice(0, 5)
              .map((d) => (
                <div key={d.id} className="card-soft flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <span className="truncate font-semibold text-forest">{titles.get(d.id)!.title}</span>
                  <span className="pill pill-lotus shrink-0">{d.accuracy}% · {d.attempts}r</span>
                </div>
              ))}
          </div>
        </section>
      </div>

      <section className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="!mb-0 flex items-center gap-2">
            <Icon name="people" className="size-5 text-emerald" />
            {t.studentsInBatch}
          </h2>
          <Link className="text-sm font-bold text-emerald hover:underline" href="/faculty/daily">
            {t.viewDailyActivity}
          </Link>
        </div>
        <StudentTable report={report} />
      </section>
    </div>
  );
}
