import { Heartbeat } from "@/components/live";
import type { NavItem } from "@/components/nav";
import { Shell } from "@/components/shell";
import { requireUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n-server";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [user, { lang, t }] = await Promise.all([requireUser(), getI18n()]);
  if (user.role === "faculty") {
    const links: NavItem[] = [
      { href: "/faculty", label: t.navOverview, icon: "home" },
      { href: "/learn", label: t.navChapters, icon: "book" },
      { href: "/herbs", label: t.navHerbs, icon: "leaf" },
      { href: "/classify", label: t.navClassify, icon: "layers" },
    ];
    return (
      <Shell name={user.full_name} roleLabel={user.is_superadmin ? t.superadmin : t.faculty} lang={lang} logoutLabel={t.logout} links={links} tabs={links}>
        {children}
      </Shell>
    );
  }
  const links: NavItem[] = [
    { href: "/dashboard", label: t.navToday, icon: "home" },
    { href: "/learn", label: t.navChapters, icon: "book" },
    { href: "/herbs", label: t.navHerbs, icon: "leaf" },
    { href: "/classify", label: t.navClassify, icon: "layers" },
    { href: "/tests", label: t.navTests, icon: "test" },
    { href: "/assignments", label: t.navHomework, icon: "work" },
    { href: "/progress", label: t.navProgress, icon: "chart" },
  ];
  const tabs: NavItem[] = [
    { href: "/dashboard", label: t.navToday, icon: "home" },
    { href: "/learn", label: t.navLearn, icon: "book" },
    { href: "/tests", label: t.navTests, icon: "test" },
    { href: "/assignments", label: t.navTasks, icon: "work" },
    { href: "/more", label: t.navMore, icon: "more" },
  ];
  return (
    <Shell name={user.full_name} roleLabel={t.student} lang={lang} logoutLabel={t.logout} links={links} tabs={tabs}>
      <Heartbeat />
      {children}
    </Shell>
  );
}
