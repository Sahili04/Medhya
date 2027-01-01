import Link from "next/link";
import { redirect } from "next/navigation";
import { Lotus } from "@/components/botanical";
import { Buddy } from "@/components/buddy";
import { Icon, type IconName } from "@/components/icons";
import { Logo, Verse } from "@/components/ui";
import { currentUser } from "@/lib/auth";

const FEATURES: { title: string; desc: string; img: string; icon: IconName; pill: string; tone: string }[] = [
  { title: "Shloka Library", desc: "27 chapters & 456 verses with word-by-word meanings, tricks & daily examples.", img: "/art/manuscript.webp", icon: "book", pill: "456 Verses", tone: "pill-sage" },
  { title: "Dravyaguna Herb Lab", desc: "Flip cards, classical properties, Sanskrit & botanical names.", img: "/art/herbs.webp", icon: "leaf", pill: "Visual Lab", tone: "pill-gold" },
  { title: "Chanting & Recall", desc: "Listen, arrange, fill blanks, and recite verses step by step.", img: "/images/scenes/scene-2.jpg", icon: "mic", pill: "Practice", tone: "pill-lotus" },
  { title: "Faculty & Batches", desc: "Create B1/B2 batches, custom tests, daily time logs & instant reports.", img: "/art/gurukul.webp", icon: "chart", pill: "Classroom", tone: "pill-sage" },
];

export default async function Home() {
  const user = await currentUser();
  if (user) redirect(user.role === "faculty" ? "/faculty" : "/dashboard");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-rule/80 bg-[#faf7f0]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Logo size="sm" />
          <div className="hidden items-center gap-2 rounded-full border border-rule bg-white px-4 py-1.5 text-sm font-semibold text-fade sm:flex">
            <Lotus className="size-5" color="#c45d55" />
            <span>Ayurveda Learning &amp; Memorization Platform</span>
          </div>
          <Link className="btn !min-h-10 !px-5 !py-1.5 !text-sm" href="/login">
            <Icon name="shield" className="size-4" />
            Log in
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:py-12">
        <section className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <span className="pill pill-gold mb-4">
              <Icon name="sparkles" className="size-3.5" />
              Designed for 1st-Year BAMS Students &amp; Faculty
            </span>
            <h1 className="!text-4xl leading-[1.08] sm:!text-5xl">
              Learn Sanskrit shlokas by <span className="text-emerald">understanding</span>, not just repeating.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-fade">
              A joyful, botanical study companion with interactive verses, memory tricks, herb flashcards, chanting practice, and Google Classroom–style faculty dashboards.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link className="btn !px-7 !py-3" href="/login">
                <Icon name="shield" className="size-5" />
                Log in to MEDHYA
                <Icon name="arrow" className="size-4" />
              </Link>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-fade">
                Access issued by Super Admin
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-4 text-sm font-semibold text-forest">
              <span className="inline-flex items-center gap-1.5"><Icon name="check" className="size-4 text-emerald" /> 27 Chapters</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="check" className="size-4 text-emerald" /> 456 Shlokas</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="check" className="size-4 text-emerald" /> Live Batch Reports</span>
              <span className="inline-flex items-center gap-1.5"><Icon name="check" className="size-4 text-emerald" /> Mobile &amp; Desktop Ready</span>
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
                    <p className="text-sm font-medium text-ink">Daily streak, XP rings &amp; gentle reminders keep you smiling.</p>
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
              <span className="pill pill-sage mb-2">Interactive Modules</span>
              <h2 className="!mb-0 !text-3xl">Everything you need in one serene space</h2>
            </div>
            <Link href="/login" className="text-sm font-bold text-emerald hover:underline">Log in to explore →</Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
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
