"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "./icons";

export type NavItem = { href: string; label: string; icon: IconName };

const isActive = (path: string, href: string) =>
  href === "/faculty" || href === "/dashboard" ? path === href : path.startsWith(href);

/** Desktop: Centered floating pill navigation bar with icons. */
export function Nav({ links }: { links: NavItem[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="nav-pill-shell hidden items-center gap-0.5 lg:flex">
      {links.map((item) => {
        const active = isActive(path, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-sm font-semibold transition ${
              active
                ? "bg-forest text-white shadow-[0_6px_14px_-6px_rgba(24,59,42,0.65)]"
                : "text-fade hover:bg-mint hover:text-forest"
            }`}
          >
            <Icon name={item.icon} className="size-4" strokeWidth={active ? 2.2 : 1.8} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/** Tablet: Centered pill bar tucked neatly below top row. */
export function TabletNav({ links }: { links: NavItem[] }) {
  const path = usePathname();
  return (
    <div className="mt-2 hidden justify-center sm:flex lg:hidden">
      <nav aria-label="Main tablet" className="nav-pill-shell inline-flex max-w-full items-center gap-0.5 overflow-x-auto">
        {links.map((item) => {
          const active = isActive(path, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold transition ${
                active ? "bg-forest text-white" : "text-fade hover:bg-mint hover:text-forest"
              }`}
            >
              <Icon name={item.icon} className="size-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Phone: Centered floating bottom pill bar within thumb reach. */
export function Tabs({ tabs }: { tabs: NavItem[] }) {
  const path = usePathname();
  return (
    <nav
      aria-label="Sections"
      className="no-print fixed inset-x-3 bottom-3 z-20 mx-auto flex max-w-md items-center justify-around rounded-full border border-rule bg-white/95 px-2 py-1.5 shadow-[0_14px_34px_-10px_rgba(24,59,42,0.34)] backdrop-blur-md pb-[max(0.375rem,env(safe-area-inset-bottom))] sm:hidden"
    >
      {tabs.map((item) => {
        const active = isActive(path, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-full py-1.5 text-[11px] font-bold transition ${
              active ? "bg-forest text-white" : "text-fade hover:text-forest"
            }`}
          >
            <Icon name={item.icon} className="size-[1.15rem]" strokeWidth={active ? 2.2 : 1.8} />
            <span className="leading-none">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
