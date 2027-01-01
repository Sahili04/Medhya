import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty, SampleNote } from "@/components/ui";
import { db } from "@/lib/supabase/server";

export default async function Compare() {
  const { data, error } = await (await db()).from("shloka_classifications").select("*").not("modern_reference", "is", null).order("created_at").order("title");
  if (error) throw new Error(error.message);
  return (
    <div className="space-y-6">
      <Banner art="forest" eyebrow="Side-by-Side Reference" title="Ayurveda &amp; Modern Anatomy">
        Classical terminology placed alongside modern anatomical references — without forcing exact equivalence.
      </Banner>
      <p className="note flex items-start gap-2 text-sm">
        <Icon name="scale" className="mt-0.5 size-4 shrink-0 text-gold" />
        <span>These systems define and count structures differently. Each card compares them side by side for study; it does not equate the two terms.</span>
      </p>
      {!data.length && <Empty>No comparisons are published yet.</Empty>}
      <div className="space-y-5">
        {data.map((c) => (
          <section key={c.id} className="card p-5 sm:p-6">
            <h2 className="!text-2xl">{c.title}</h2>
            <SampleNote item={c} />
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-emerald/25 bg-mint p-4">
                <span className="pill pill-sage mb-2">Ayurvedic Classical View</span>
                <p className="font-serif text-xl font-bold text-forest">{c.total_count}</p>
                <p className="mt-1 text-xs font-semibold text-fade">{c.reference}</p>
              </div>
              <div className="rounded-2xl border border-gold/30 bg-amber-soft p-4">
                <span className="pill pill-gold mb-2">Modern Scientific View</span>
                <p className="font-serif text-xl font-bold text-[#7c4d08]">{c.modern_reference}</p>
                <p className="mt-1 text-xs font-semibold text-[#7a5a26]">{c.modern_count}</p>
              </div>
            </div>
            {c.comparison_note && <p className="mt-4 text-sm leading-relaxed text-ink">{c.comparison_note}</p>}
          </section>
        ))}
      </div>
    </div>
  );
}
