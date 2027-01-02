import Link from "next/link";
import { Banner } from "@/components/banner";
import { Icon } from "@/components/icons";
import { Empty } from "@/components/ui";
import { HERB_I18N } from "@/lib/content-i18n";
import { getI18n } from "@/lib/i18n-server";
import { db } from "@/lib/supabase/server";

const FALLBACK_ART = ["/art/herbs.webp", "/images/scenes/scene-2.jpg", "/images/scenes/scene-3.jpg", "/images/scenes/scene-4.jpg", "/art/forest.webp"];

export default async function Herbs() {
  const [{ lang, t }, { data, error }] = await Promise.all([
    getI18n(),
    (await db()).from("herb_modules").select("id, sanskrit_name, botanical_name, common_name, image_url").order("botanical_name"),
  ]);
  if (error) throw new Error(error.message);
  return (
    <div className="space-y-6">
      <Banner art="herbs" focus="center bottom" eyebrow={t.featHerb} title={t.herbsTitle}>
        {t.herbsSub}
      </Banner>
      {!data.length && <Empty>{t.noHerbsYet}</Empty>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((h, i) => {
          const hLoc = lang === "en" ? null : HERB_I18N[h.id]?.[lang];
          return (
          <Link key={h.id} href={`/herbs/${h.id}`} className="card card-hover group flex flex-col overflow-hidden">
            <div className="relative h-44 overflow-hidden bg-sage">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.image_url || FALLBACK_ART[i % FALLBACK_ART.length]} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="pill pill-white absolute left-3 top-3">
                <Icon name="leaf" className="size-3.5 text-emerald" />
                {t.dravya}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-4">
              <span className="deva text-2xl font-bold text-forest">{h.sanskrit_name}</span>
              <em className="mt-0.5 text-sm font-semibold text-emerald">{h.botanical_name}</em>
              {(hLoc?.common ?? h.common_name) && <p className="mt-1 text-xs text-fade">{t.commonName}: {hLoc?.common ?? h.common_name}</p>}
              <div className="mt-auto flex items-center justify-between pt-4 text-sm font-bold text-forest">
                <span>{t.studyFlipCards}</span>
                <Icon name="arrow" className="size-4 text-emerald transition group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        );
        })}
      </div>
    </div>
  );
}
