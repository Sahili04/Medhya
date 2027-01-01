import Link from "next/link";
import { notFound } from "next/navigation";
import { Banner } from "@/components/banner";
import { Lotus } from "@/components/botanical";
import { Buddy } from "@/components/buddy";
import { saveAids } from "@/app/actions/chapters";
import { ActionForm } from "@/components/form";
import { Icon } from "@/components/icons";
import { Empty, Leaf } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { bookLabel, CHAPTER_I18N, LEVELS_I18N, SUTRASTHANA } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { db } from "@/lib/supabase/server";

const SWAY = [
  "sm:translate-x-0",
  "sm:translate-x-10",
  "sm:translate-x-16",
  "sm:translate-x-10",
  "sm:translate-x-0",
  "sm:-translate-x-10",
  "sm:-translate-x-16",
  "sm:-translate-x-10",
];

export default async function Chapter({ params }: { params: Promise<{ chapter: string }> }) {
  const { chapter } = await params;
  const [user, { lang, t }] = await Promise.all([requireUser(), getI18n()]);
  const s = await db();
  const { data: c } = await s.from("chapters").select("*").eq("id", chapter).maybeSingle();
  if (!c) notFound();
  const [verses, progress] = await Promise.all([
    s.from("shlokas").select("id, verse_no, devanagari").eq("chapter_id", c.id).order("verse_no"),
    s.from("learning_progress").select("item_id, level").eq("student_id", user.id).limit(1000),
  ]);
  const level = new Map((progress.data ?? []).map((p) => [p.item_id, p.level]));
  const list = verses.data ?? [];
  const next = list.find((v) => (level.get(v.id) ?? 1) < 3) ?? list.find((v) => (level.get(v.id) ?? 1) < 7);
  const loc = lang === "en" ? null : CHAPTER_I18N[c.id]?.[lang];
  const chName = loc?.name ?? c.name;
  const chTrick = loc?.trick ?? c.memory_trick;
  const chExample = loc?.example ?? c.real_example;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link className="btn btn-quiet !min-h-9 !px-3.5 !py-1 !text-sm" href="/learn">
        ← {t.allChapters}
      </Link>

      <Banner
        art="manuscript"
        eyebrow={`${bookLabel(c.book, lang)} · ${SUTRASTHANA[lang]} ${c.number}`}
        title={chName}
        right={
          next && (
            <Link className="btn btn-gold" href={`/shloka/${next.id}`}>
              {t.verse} {next.verse_no}
              <Icon name="arrow" className="size-4" />
            </Link>
          )
        }
      >
        {list.length} {t.versesInChapter}{c.recite_list ? ` · ${t.reciteLabel}: ${c.recite_list.replaceAll(",", ", ")}` : ""}
      </Banner>

      {/* Centered HALF-IMAGE visual cards for Memory Trick & Real-Life Example */}
      {(chTrick || chExample) && (
        <div className="grid gap-5 md:grid-cols-2">
          {chTrick && (
            <div className="card overflow-hidden">
              <div className="relative h-36">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/scenes/scene-1.jpg" alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#183b2a]/70 to-transparent" />
                <span className="pill pill-gold absolute bottom-3 left-3">
                  <Icon name="sparkles" className="size-3.5" />
                  {t.trickToRemember}
                </span>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-ink">{chTrick}</p>
              </div>
            </div>
          )}
          {chExample && (
            <div className="card overflow-hidden">
              <div className="relative h-36">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/scenes/scene-3.jpg" alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#183b2a]/70 to-transparent" />
                <span className="pill pill-sage absolute bottom-3 left-3">
                  <Icon name="flower" className="size-3.5" />
                  {t.fromDailyLife}
                </span>
              </div>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-ink">{chExample}</p>
              </div>
            </div>
          )}
        </div>
      )}
      <p className="text-center text-xs text-fade">{t.studyAidNote}</p>

      {/* Joyful centered Duolingo-style stepping path */}
      <section className="card p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-center gap-3 text-center">
          <Lotus className="size-8" color="#c45d55" />
          <h2 className="!mb-0 !text-2xl">{t.verseLearningPath}</h2>
          <Lotus className="size-8" color="#c45d55" />
        </div>

        {!list.length && <Empty>No verses here yet.</Empty>}
        <ol className="flex flex-col items-center gap-4" aria-label="Verses in order">
          {list.map((v, i) => {
            const l = level.get(v.id);
            const isNext = v.id === next?.id;
            const snippet = v.devanagari.split(" ").slice(0, 3).join(" ");
            return (
              <li key={v.id} className={`relative w-full max-w-xs sm:w-auto ${SWAY[i % SWAY.length]}`}>
                {isNext && <Buddy mood="cheer" className="absolute -left-14 top-0 hidden size-16 sm:block" />}
                <Link
                  href={`/shloka/${v.id}`}
                  className={`flex items-center gap-3.5 rounded-2xl border-2 px-4 py-3 transition hover:-translate-y-0.5 ${
                    l === 7
                      ? "border-gold bg-amber-soft shadow-sm"
                      : isNext
                      ? "border-forest bg-mint shadow-[0_10px_22px_-12px_rgba(24,59,42,0.5)]"
                      : l
                      ? "border-emerald/60 bg-white"
                      : "border-rule bg-cream hover:border-moss"
                  }`}
                >
                  <span
                    className={`flex size-12 shrink-0 items-center justify-center rounded-full border-2 text-base font-bold ${
                      l === 7
                        ? "border-gold bg-marigold text-[#1c1406]"
                        : isNext
                        ? "border-forest bg-forest text-white"
                        : l
                        ? "border-emerald bg-sage text-forest"
                        : "border-rule bg-white text-fade"
                    }`}
                  >
                    {l === 7 ? <Leaf className="size-6" /> : v.verse_no}
                  </span>
                  <div className="min-w-0 flex-1 text-left">
                    <span className="deva block truncate text-base font-medium text-forest" lang="sa">{snippet}</span>
                    <span className="text-xs font-semibold text-fade">{l ? LEVELS_I18N[lang][l] : isNext ? t.upNextStart : `${t.verse} ${v.verse_no}`}</span>
                  </div>
                  <Icon name="arrow" className="size-4 shrink-0 text-emerald" />
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {user.role === "faculty" && (
        <section className="card p-6">
          <h2>{t.editStudyAids}</h2>
          <ActionForm lang={lang} action={saveAids} submit={t.saveStudyAids}>
            <input type="hidden" name="id" value={c.id} />
            <label className="label">{t.trickToRemember}<textarea className="field" name="memory_trick" rows={3} defaultValue={c.memory_trick ?? ""} /></label>
            <label className="label">{t.fromDailyLife}<textarea className="field" name="real_example" rows={3} defaultValue={c.real_example ?? ""} /></label>
          </ActionForm>
        </section>
      )}
    </div>
  );
}
