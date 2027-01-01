import { Banner } from "@/components/banner";
import { Daily, Filters, Numbers, StudentTable } from "@/components/faculty";
import { Icon } from "@/components/icons";
import { PrintButton } from "@/components/print";
import { itemTitles } from "@/lib/content";
import { classReport } from "@/lib/faculty";
import { day } from "@/lib/format";
import { getI18n } from "@/lib/i18n-server";

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ class?: string; days?: string }> }) {
  const [q, { t }] = await Promise.all([searchParams, getI18n()]);
  const days = [7, 30, 90].includes(Number(q.days)) ? Number(q.days) : 7;
  const [report, titles] = await Promise.all([classReport(q.class, days), itemTitles()]);
  const name = report.classes.find((c) => c.id === q.class)?.name ?? "All classes";

  return (
    <div className="space-y-6">
      <Banner
        art="forest"
        eyebrow={`Generated ${day()}`}
        title={`${t.reportsTitle} (${days}d)`}
        right={
          <div className="no-print flex flex-wrap gap-2">
            <PrintButton />
            <a className="btn btn-gold" href={`/faculty/report/csv?days=${days}${q.class ? `&class=${q.class}` : ""}`}>
              <Icon name="chart" className="size-4" />
              {t.downloadCsv}
            </a>
          </div>
        }
      >
        {name}
      </Banner>

      <Filters report={report} classId={q.class} days={days} />
      <Numbers report={report} />

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-5">
          <h2>{t.practiceOverTime}</h2>
          <Daily report={report} />
        </section>
        <section className="card p-5">
          <h2>{t.difficultTopics}</h2>
          <div className="space-y-2">
            {report.difficult
              .filter((d) => titles.has(d.id))
              .slice(0, 8)
              .map((d) => (
                <div key={d.id} className="card-soft flex items-center justify-between gap-2 px-3.5 py-2.5">
                  <span className="truncate font-semibold text-forest">{titles.get(d.id)!.title}</span>
                  <span className="pill pill-lotus shrink-0">{d.accuracy}%</span>
                </div>
              ))}
          </div>
        </section>
      </div>

      <section className="card p-5">
        <h2>Students</h2>
        <StudentTable report={report} />
      </section>
    </div>
  );
}
