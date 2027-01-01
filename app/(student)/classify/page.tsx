import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { db } from "@/lib/supabase/server";

const ART = ["/images/scenes/scene-3.jpg", "/art/manuscript.webp", "/images/scenes/scene-4.jpg", "/art/forest.webp"];

export default async function Classify() {
  const { data, error } = await (await db()).from("shloka_classifications").select("id, title, total_count, definition").order("created_at").order("title");
  if (error) throw new Error(error.message);
  return (
    <div className="space-y-6">
      <Banner src="/images/scenes/scene-3.jpg" eyebrow="Structured Prakara Study" title="Ayurveda Classification Lab">
        Master Asthi, Sandhi, Snayu, Peshi counts and types with matching and recall challenges.
      </Banner>
      {!data.length && <Empty>No modules are published yet.</Empty>}
      <div className="grid gap-5 sm:grid-cols-2">
        {data.map((c, i) => (
          <Link key={c.id} href={`/classify/${c.id}`} className="card card-hover group flex flex-col overflow-hidden">
            <div className="relative h-32">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ART[i % ART.length]} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#183b2a]/75 to-transparent" />
              <span className="pill pill-gold absolute bottom-3 left-3">Count: {c.total_count}</span>
            </div>
            <div className="flex flex-1 flex-col p-5">
              <h2 className="!mb-1 !text-xl">{c.title}</h2>
              <p className="text-sm text-fade">{c.definition}</p>
              <div className="mt-auto flex items-center justify-between pt-4 text-sm font-bold text-emerald">
                <span>Explore types &amp; quiz</span>
                <Icon name="arrow" className="size-4 transition group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
