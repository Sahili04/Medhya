import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty, SampleNote } from "@/components/ui";
import { CLASS_I18N } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { db } from "@/lib/supabase/server";

export default async function Compare() {
  const [{ lang, t }, { data, error }] = await Promise.all([
    getI18n(),
    (await db()).from("shloka_classifications").select("*").not("modern_reference", "is", null).order("created_at").order("title"),
  ]);
  if (error) throw new Error(error.message);
  return (
    <div className="space-y-6">
      <Banner art="forest" eyebrow={t.navAnatomy} title={t.compareTitle}>
        {t.compareSub}
      </Banner>
      <p className="note flex items-start gap-2 text-sm">
        <Icon name="scale" className="mt-0.5 size-4 shrink-0 text-gold" />
        <span>{t.compareDisclaimer}</span>
      </p>
      {!data.length && <Empty>{t.noComparisonsYet}</Empty>}
      <div className="space-y-5">
        {data.map((c) => {
          const loc = lang === "en" ? null : CLASS_I18N[c.id]?.[lang];
          return (
          <section key={c.id} className="card p-5 sm:p-6">
            <h2 className="!text-2xl">{loc?.title ?? c.title}</h2>
            <SampleNote lang={lang} item={c} />
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald/25 bg-mint p-4">
                <span className="pill pill-sage mb-2">{t.ayurvedicView}</span>
                <p className="font-serif text-xl font-bold text-forest">{loc?.total ?? c.total_count}</p>
                <p className="mt-1 text-xs font-semibold text-fade">{c.reference}</p>
              </div>
              <div className="rounded-2xl border border-gold/30 bg-amber-soft p-4">
                <span className="pill pill-gold mb-2">{t.modernView}</span>
                <p className="font-serif text-xl font-bold text-[#7c4d08]">{loc?.modernRef ?? c.modern_reference}</p>
                <p className="mt-1 text-xs font-semibold text-[#7a5a26]">{loc?.modernCount ?? c.modern_count}</p>
              </div>
            </div>
            {(loc?.note ?? c.comparison_note) && <p className="mt-4 text-sm leading-relaxed text-ink">{loc?.note ?? c.comparison_note}</p>}
          </section>
        );
        })}
      </div>
    </div>
  );
}
