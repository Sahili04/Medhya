import type { NavItem } from "@/components/nav";
import { Shell } from "@/components/shell";
import { requireRole } from "@/lib/auth";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("faculty");
  const links: NavItem[] = [
    { href: "/faculty", label: "Overview", icon: "home" },
    { href: "/faculty/classes", label: "Batches", icon: "building" },
    { href: "/faculty/daily", label: "Daily", icon: "clock" },
    { href: "/faculty/assignments", label: "Homework", icon: "work" },
    { href: "/faculty/tests", label: "Tests", icon: "test" },
    { href: "/faculty/content", label: "Content", icon: "book" },
    { href: "/faculty/report", label: "Reports", icon: "chart" },
    ...(user.is_superadmin ? [{ href: "/faculty/access", label: "Access", icon: "shield" as const }] : []),
  ];
  const tabs: NavItem[] = [
    { href: "/faculty", label: "Home", icon: "home" },
    { href: "/faculty/classes", label: "Batches", icon: "building" },
    ...(user.is_superadmin ? [{ href: "/faculty/access", label: "Access", icon: "shield" as const }] : [{ href: "/faculty/daily", label: "Daily", icon: "clock" as const }]),
    { href: "/faculty/tests", label: "Tests", icon: "test" },
    { href: "/faculty/more", label: "More", icon: "more" },
  ];
  return (
    <Shell name={user.full_name} roleLabel={user.is_superadmin ? "Super Admin" : "Faculty"} links={links} tabs={tabs}>
      {children}
    </Shell>
  );
}
