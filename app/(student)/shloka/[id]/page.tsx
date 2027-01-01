import Link from "next/link";
import { notFound } from "next/navigation";
import { Listen } from "@/components/audio";
import { Lotus } from "@/components/botanical";
import { Icon, type IconName } from "@/components/icons";
import { Mastery, SampleNote, Verse } from "@/components/ui";
import { Words } from "@/components/words";
import { requireUser } from "@/lib/auth";
import { bookLabel, CHAPTER_I18N, DIFFICULTY, exName, SHLOKA_I18N } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { loadItem } from "@/lib/content";
import { exerciseTypes, verseLines } from "@/lib/exercises";
import { db } from "@/lib/supabase/server";

const EX_ICON: Record<string, IconName> = {
  arrange: "layers",
  fill: "edit",
  complete: "book",
  match: "sparkles",
  lines: "book",
  quiz: "test",
  recall: "flower",
  reconstruct: "layers",
};

export default async function Shloka({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [user, { lang, t }] = await Promise.all([requireUser(), getI18n()]);
  const s = await db();
  const [{ data: x }, item, progress] = await Promise.all([
    s.from("shlokas").select("*, chapters(id, name, memory_trick, real_example), shloka_sources(name), shloka_word_meanings(*), shloka_line_audio(*)").eq("id", id).maybeSingle(),
    loadItem("shloka", id),
    s.from("learning_progress").select("level").eq("student_id", user.id).eq("item_id", id).maybeSingle(),
  ]);
  if (!x || !item) notFound();
  const shLoc = lang === "en" ? null : SHLOKA_I18N[x.id]?.[lang];
  const chLoc = lang === "en" || !x.chapters ? null : CHAPTER_I18N[x.chapters.id]?.[lang];
  const lines = verseLines(x.devanagari);
  const meanings = verseLines(shLoc?.line_translations ?? x.line_translations ?? "");
  const trick = x.memory_trick || chLoc?.trick || x.chapters?.memory_trick;
  const example = x.real_example || chLoc?.example || x.chapters?.real_example;
  const displayTitle = shLoc?.title ?? x.title;
  const displayChapter = chLoc?.name ?? x.chapters?.name;
  const displaySource = x.shloka_sources?.name ? bookLabel(x.shloka_sources.name, lang) : "";

  const infoCard = (title: string, body: string | null, icon: IconName, cls = "") =>
    body && (
      <section className="card p-5">
        <h2 className="flex items-center gap-2 !text-xl">
          <span className="flex size-8 items-center justify-center rounded-xl bg-sage text-forest">
            <Icon name={icon} className="size-4" />
          </span>
          {title}
        </h2>
        <p className={`whitespace-pre-line text-ink ${cls}`}>{body}</p>
      </section>
    );

  return (
    <article className="mx-auto max-w-4xl space-y-6">
      {/* Top breadcrumb & mastery header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {x.chapters ? (
            <Link className="btn btn-quiet !min-h-9 !px-3.5 !py-1 !text-sm" href={`/learn/${x.chapters.id}`}>
              ← {displayChapter}
            </Link>
          ) : (
            <Link className="btn btn-quiet !min-h-9 !px-3.5 !py-1 !text-sm" href="/learn">
              ← {t.allChapters}
            </Link>
          )}
          <span className="pill pill-gold">{DIFFICULTY[x.difficulty]?.[lang] ?? ""}</span>
        </div>
        <Mastery lang={lang} level={progress.data?.level} started={!!progress.data} />
      </div>

      {/* Title & Hero Palm-Leaf Verse Folio */}
      <header className="card overflow-hidden p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1>{displayTitle}</h1>
            <p className="mt-1 text-sm font-semibold text-fade">{displaySource}, {x.reference}</p>
          </div>
          <Lotus className="size-10 shrink-0" color="#c45d55" />
        </div>
        <SampleNote lang={lang} item={x} />
        {x.imported && (
          <p className="note my-3 text-xs">{t.importedNote}</p>
        )}

        <div className="folio mt-5 !py-8">
          <Verse text={x.devanagari} className="text-xl sm:text-3xl" />
          {x.transliteration && <p className="mt-4 whitespace-pre-line text-center font-serif text-base italic text-fade">{x.transliteration}</p>}
        </div>

        {/* Opening-word anchor strip */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-cream px-4 py-3 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-fade">{t.lineCues}:</span>
          {lines.map((l, i) => (
            <span key={i} className="pill pill-sage deva !text-sm">{i + 1}. {l.split(" ")[0]}</span>
          ))}
        </div>
      </header>

      {/* Centered HALF-IMAGE visual cards for Memory Trick & Real-Life Example */}
      <div className="grid gap-5 md:grid-cols-2">
        {trick && (
          <section className="card overflow-hidden text-center">
            <div className="relative h-40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/scenes/scene-1.jpg" alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#183b2a]/75 to-transparent" />
              <span className="pill pill-gold absolute bottom-3 left-1/2 -translate-x-1/2">
                <Icon name="sparkles" className="size-3.5" />
                {t.trickToRemember}
              </span>
            </div>
            <div className="p-5">
              <p className="mx-auto max-w-sm text-sm leading-relaxed text-ink">{trick}</p>
            </div>
          </section>
        )}
        {example && (
          <section className="card overflow-hidden text-center">
            <div className="relative h-40">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/scenes/scene-3.jpg" alt="" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#183b2a]/75 to-transparent" />
              <span className="pill pill-sage absolute bottom-3 left-1/2 -translate-x-1/2">
                <Icon name="flower" className="size-3.5" />
                {t.fromDailyLife}
              </span>
            </div>
            <div className="p-5">
              <p className="mx-auto max-w-sm text-sm leading-relaxed text-ink">{example}</p>
            </div>
          </section>
        )}
      </div>

      {/* Tactile Exercise Launcher Grid */}
      <section className="card p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="!mb-0 !text-2xl">{t.practiceAndMemorize}</h2>
            <p className="text-sm text-fade">{t.practiceHint}</p>
          </div>
          <Link className="btn btn-gold" href={`/recite/${id}`}>
            <Icon name="mic" className="size-4" />
            {t.reciteAloud}
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {exerciseTypes(item).map((tKey, i) => (
            <Link key={tKey} href={`/practice/shloka/${id}?type=${tKey}`} className="card-soft card-hover flex items-center gap-3 p-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-forest text-white">
                <Icon name={EX_ICON[tKey] ?? "sparkles"} className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-xs font-bold uppercase tracking-wider text-fade">{t.step} {i + 1}</span>
                <span className="font-serif text-base font-bold text-forest">{exName(tKey, lang)}</span>
              </div>
              <Icon name="arrow" className="size-4 text-emerald" />
            </Link>
          ))}
        </div>
      </section>

      {/* Word by word interactive chips */}
      {x.shloka_word_meanings.length > 0 && (
        <section className="card p-5 sm:p-6">
          <h2 className="flex items-center gap-2 !text-xl">
            <Icon name="book" className="size-5 text-emerald" />
            {t.tapAnyWord}
          </h2>
          {x.imported && <p className="mb-3 text-xs text-fade">{t.dictNote}</p>}
          <Words lang={lang} words={[...x.shloka_word_meanings].sort((a: any, b: any) => a.position - b.position)} />
        </section>
      )}

      {/* Audio studio card */}
      <section className="card p-5 sm:p-6">
        <h2 className="flex items-center gap-2 !text-xl">
          <Icon name="mic" className="size-5 text-gold" />
          {t.listenAndRepeat}
        </h2>
        <div className="space-y-2">
          <Listen label={t.openFullVerse} url={x.audio_url} text={x.devanagari} />
          {lines.map((line, i) => (
            <Listen key={i} label={`${t.lineWord} ${i + 1}`} text={line} url={x.shloka_line_audio.find((a: any) => a.line_no === i + 1)?.audio_url} />
          ))}
        </div>
        {!x.audio_url && (
          <p className="mt-3 text-xs text-fade">{t.audioNote}</p>
        )}
      </section>

      {/* Line-by-line & meaning cards */}
      {meanings.length > 0 && (
        <section className="card p-5 sm:p-6">
          <h2 className="!text-xl">{t.lineByLine}</h2>
          <div className="space-y-3">
            {lines.map((l, i) => (
              <div key={i} className="card-soft p-4">
                <p className="deva text-lg text-forest">{l}</p>
                <p className="mt-1 text-sm text-ink">{meanings[i]}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {infoCard(t.translation, shLoc?.translation ?? x.translation, "book")}
        {infoCard(t.inSimpleWords, shLoc?.explanation ?? x.explanation, "sparkles")}
        {infoCard(t.classicalContext, shLoc?.context ?? x.context, "flower")}
        {infoCard(t.sandhiVicheda, x.sandhi_vicheda, "layers", "deva text-lg")}
      </div>
    </article>
  );
}
