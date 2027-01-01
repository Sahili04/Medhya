import type { NavItem } from "@/components/nav";
import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth";
import { getI18n } from "@/lib/i18n-server";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const [user, { lang, t }] = await Promise.all([requireRole("faculty"), getI18n()]);
  const links: NavItem[] = [
    { href: "/faculty", label: t.navOverview, icon: "home" },
    { href: "/faculty/classes", label: t.navBatches, icon: "building" },
    { href: "/faculty/daily", label: t.navDaily, icon: "clock" },
    { href: "/faculty/assignments", label: t.navHomework, icon: "work" },
    { href: "/faculty/tests", label: t.navTests, icon: "test" },
    { href: "/faculty/content", label: t.navContent, icon: "book" },
    { href: "/faculty/report", label: t.navReports, icon: "chart" },
    ...(user.is_superadmin ? [{ href: "/faculty/access", label: t.navAccess, icon: "shield" as const }] : []),
  ];
  const tabs: NavItem[] = [
    { href: "/faculty", label: t.navOverview, icon: "home" },
    { href: "/faculty/classes", label: t.navBatches, icon: "building" },
    ...(user.is_superadmin
      ? [{ href: "/faculty/access", label: t.navAccess, icon: "shield" as const }]
      : [{ href: "/faculty/daily", label: t.navDaily, icon: "clock" as const }]),
    { href: "/faculty/tests", label: t.navTests, icon: "test" },
    { href: "/faculty/more", label: t.navMore, icon: "more" },
  ];
  return (
    <Shell name={user.full_name} roleLabel={user.is_superadmin ? t.superadmin : t.faculty} lang={lang} logoutLabel={t.logout} links={links} tabs={tabs}>
      {children}
    </Shell>
  );
}
