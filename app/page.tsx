import Link from "next/link";
import { redirect } from "next/navigation";
import { Lotus } from "@/components/botanical";
import { Buddy } from "@/components/buddy";
import { Icon, type IconName } from "@/components/icons";
import { LangSwitch } from "@/components/lang-switch";
import { Logo, Verse } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n-server";

export default async function Home() {
  const [user, { lang, t }] = await Promise.all([currentUser(), getI18n()]);
  if (user) redirect(user.role === "faculty" ? "/faculty" : "/dashboard");

  const features: { title: string; desc: string; img: string; icon: IconName; pill: string; tone: string }[] = [
    { title: t.featShloka, desc: t.featShlokaDesc, img: "/art/manuscript.webp", icon: "book", pill: "456", tone: "pill-sage" },
    { title: t.featHerb, desc: t.featHerbDesc, img: "/art/herbs.webp", icon: "leaf", pill: t.navHerbs, tone: "pill-gold" },
    { title: t.featChant, desc: t.featChantDesc, img: "/images/scenes/scene-2.jpg", icon: "mic", pill: t.recite, tone: "pill-lotus" },
    { title: t.featFaculty, desc: t.featFacultyDesc, img: "/art/gurukul.webp", icon: "chart", pill: t.navBatches, tone: "pill-sage" },
  ];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-rule/80 bg-[#faf7f0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo size="sm" />
          <div className="hidden items-center gap-2 rounded-full border border-rule bg-white px-4 py-1.5 text-sm font-semibold text-fade md:flex">
            <Lotus className="size-5" color="#c45d55" />
            <span>{t.brandSub}</span>
          </div>
          <div className="flex items-center gap-2">
            <LangSwitch lang={lang} compact />
            <Link className="btn !min-h-10 !px-4 !py-1.5 !text-sm whitespace-nowrap" href="/login">
              <Icon name="shield" className="size-4" />
              {t.login}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="pill pill-gold mb-4">
              <Icon name="sparkles" className="size-3.5" />
              {t.heroBadge}
            </span>
            <h1 className="!text-4xl leading-[1.12] sm:!text-5xl">
              {t.heroTitleA} <span className="text-emerald">{t.heroTitleHighlight}</span>{t.heroTitleB}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-fade">{t.heroDesc}</p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link className="btn !px-7 !py-3" href="/login">
                <Icon name="shield" className="size-5" />
                {t.loginToMedhya}
                <Icon name="arrow" className="size-4" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-fade">
                {t.issuedByAdmin}
              </span>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-[2rem] border border-rule bg-white shadow-[0_24px_60px_-24px_rgba(24,59,42,0.34)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/gurukul.webp" alt="Traditional Ayurvedic gurukul under a banyan tree" className="h-64 w-full object-cover object-center sm:h-72" />
              <div className="p-5 sm:p-6">
                <div className="folio !px-6 !py-5">
                  <Verse text={"समदोषः समाग्निश्च समधातुमलक्रियः।\nप्रसन्नात्मेन्द्रियमनाः स्वस्थ इत्यभिधीयते॥"} className="text-lg sm:text-xl" />
                  <p className="mt-2 text-center text-xs font-semibold text-fade">Sushruta Samhita · Sutrasthana 15.41</p>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Buddy mood="cheer" className="size-12 shrink-0" />
                    <p className="text-sm font-medium text-ink">{t.heroBadge}</p>
                  </div>
                  <Lotus className="size-10 shrink-0" color="#c45d55" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="pill pill-sage mb-2">{t.interactiveModules}</span>
              <h2 className="!mb-0 !text-3xl">{t.landingModulesTitle}</h2>
            </div>
            <Link href="/login" className="text-sm font-bold text-emerald hover:underline">{t.loginToExplore}</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <Link key={f.title} href="/login" className="card card-hover flex flex-col overflow-hidden">
                <div className="relative h-36 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.img} alt="" className="h-full w-full object-cover transition duration-500 hover:scale-105" />
                  <span className={`pill ${f.tone} absolute left-3 top-3 shadow-sm`}>{f.pill}</span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-mint text-emerald">
                      <Icon name={f.icon} className="size-4" />
                    </span>
                    <h3 className="!text-lg">{f.title}</h3>
                  </div>
                  <p className="mt-2 text-sm text-fade">{f.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
