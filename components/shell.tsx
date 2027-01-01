import { logout } from "@/app/actions/auth";
import type { Lang } from "@/lib/i18n";
import { LangSwitch } from "./lang-switch";
import { Nav, TabletNav, Tabs, type NavItem } from "./nav";
import { Logo } from "./ui";

export function Shell({
  name,
  roleLabel,
  lang = "en",
  logoutLabel = "Log out",
  links,
  tabs,
  children,
}: {
  name: string;
  roleLabel?: string;
  lang?: Lang;
  logoutLabel?: string;
  links: NavItem[];
  tabs: NavItem[];
  children: React.ReactNode;
}) {
  const initial = (name?.trim()[0] ?? "M").toUpperCase();
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-rule/80 bg-[#faf7f0]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex items-center justify-between gap-2.5">
            <div className="shrink-0">
              <Logo size="sm" />
            </div>

            {/* Centered floating pill navigation bar on desktop */}
            <Nav links={links} />

            {/* Language switcher + user badge & logout */}
            <div className="flex shrink-0 items-center gap-2">
              <LangSwitch lang={lang} compact />
              <form action={logout} className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-full border border-rule bg-white py-1 pl-1 pr-3 xl:flex">
                  <span className="flex size-7 items-center justify-center rounded-full bg-sage font-serif text-sm font-bold text-forest">{initial}</span>
                  <span className="max-w-24 truncate text-sm font-semibold text-forest">{name.split(" ")[0]}</span>
                  {roleLabel && <span className="pill pill-gold !px-2 !py-0.5 !text-[10px]">{roleLabel}</span>}
                </div>
                <button className="rounded-full border border-rule bg-white px-3 py-1.5 text-xs font-semibold text-fade transition hover:border-lotus hover:bg-lotus-soft hover:text-lotus cursor-pointer whitespace-nowrap sm:text-sm">
                  {logoutLabel}
                </button>
              </form>
            </div>
          </div>
          <TabletNav links={links} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 pb-28 sm:py-8 sm:pb-20">{children}</main>
      <Tabs tabs={tabs} />
    </div>
  );
}
