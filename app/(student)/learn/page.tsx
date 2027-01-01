import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty, Meter } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/supabase/server";

const ART_CYCLE = [
  "/art/manuscript.webp",
  "/images/scenes/scene-1.jpg",
  "/art/herbs.webp",
  "/images/scenes/scene-2.jpg",
  "/art/forest.webp",
  "/images/scenes/scene-3.jpg",
  "/art/gurukul.webp",
  "/images/scenes/scene-4.jpg",
];

export default async function Learn() {
  const user = await requireUser();
  const s = await db();
  const [chapters, verses, progress] = await Promise.all([
    s.from("chapters").select("*").order("position"),
    s.from("shlokas").select("id, title, chapter_id").limit(1000),
    s.from("learning_progress").select("item_id, level").eq("student_id", user.id).eq("kind", "shloka").limit(1000),
  ]);
  if (chapters.error) throw new Error(chapters.error.message);
  const level = new Map((progress.data ?? []).map((p) => [p.item_id, p.level]));
  const books = [...new Set(chapters.data.map((c) => c.book))];
  const loose = (verses.data ?? []).filter((v) => !v.chapter_id);

  let cardIndex = 0;

  return (
    <div className="space-y-8">
      <Banner art="manuscript" eyebrow="Samhita Adhyayana 1" title="Shloka Chapters">
        Pick a chapter below to follow the verse journey with memory tricks, real-life examples, and recall games.
      </Banner>

      {!books.length && <Empty>The syllabus has not been loaded yet. Ask your administrator to run syllabus.sql.</Empty>}

      {books.map((book) => (
        <section key={book}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="!mb-0 flex items-center gap-2 !text-2xl">
              <span className="flex size-9 items-center justify-center rounded-xl bg-sage text-forest">
                <Icon name="book" className="size-5" />
              </span>
              {book}, Sutrasthana
            </h2>
            <span className="pill pill-sage">{chapters.data.filter((c) => c.book === book).length} chapters</span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {chapters.data
              .filter((c) => c.book === book)
              .map((c) => {
                const mine = (verses.data ?? []).filter((v) => v.chapter_id === c.id);
                const started = mine.filter((v) => level.has(v.id)).length;
                const mastered = mine.filter((v) => level.get(v.id) === 7).length;
                const pct = mine.length ? (100 * started) / mine.length : 0;
                const img = ART_CYCLE[cardIndex++ % ART_CYCLE.length];

                return (
                  <Link key={c.id} href={`/learn/${c.id}`} className="card card-hover group flex flex-col overflow-hidden">
                    <div className="relative h-32 overflow-hidden bg-forest">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0e2217]/80 via-transparent to-transparent" />
                      <span className="pill pill-white absolute left-3 top-3">Ch. {c.number}</span>
                      <span className="pill pill-gold absolute right-3 top-3">Term {c.term}</span>
                      {mastered > 0 && (
                        <span className="pill absolute bottom-2.5 left-3 bg-emerald text-white">{mastered} mastered</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="!text-lg leading-snug">{c.name}</h3>
                      {c.memory_trick && <p className="mt-1.5 line-clamp-2 text-xs text-fade">{c.memory_trick}</p>}
                      <div className="mt-auto pt-4">
                        {mine.length ? (
                          <Meter label={`${started} / ${mine.length} verses started`} value={pct} />
                        ) : (
                          <span className="text-xs text-fade">Ready for faculty verses</span>
                        )}
                        <div className="mt-3 flex items-center justify-between text-sm font-bold text-emerald">
                          <span>{started > 0 ? "Continue chapter" : "Start learning"}</span>
                          <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
          </div>
        </section>
      ))}

      {loose.length > 0 && (
        <section className="section">
          <h2>Other Verses</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {loose.map((v) => (
              <Link key={v.id} href={`/shloka/${v.id}`} className="card card-hover flex items-center justify-between p-4">
                <span className="font-serif text-lg font-bold text-forest">{v.title}</span>
                <Icon name="arrow" className="size-4 text-emerald" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
