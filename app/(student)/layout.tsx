import { Heartbeat } from "@/components/live";
import type { NavItem } from "@/components/nav";
import { Shell } from "@/components/shell";
import { requireUser } from "@/lib/auth";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(); // Faculty may preview learning pages.
  if (user.role === "faculty") {
    const links: NavItem[] = [
      { href: "/faculty", label: "Overview", icon: "home" },
      { href: "/learn", label: "Chapters", icon: "book" },
      { href: "/herbs", label: "Herbs", icon: "leaf" },
      { href: "/classify", label: "Classify", icon: "layers" },
    ];
    return (
      <Shell name={user.full_name} roleLabel="Faculty" links={links} tabs={links}>
        {children}
      </Shell>
    );
  }
  const links: NavItem[] = [
    { href: "/dashboard", label: "Today", icon: "home" },
    { href: "/learn", label: "Chapters", icon: "book" },
    { href: "/herbs", label: "Herbs", icon: "leaf" },
    { href: "/classify", label: "Classify", icon: "layers" },
    { href: "/tests", label: "Tests", icon: "test" },
    { href: "/assignments", label: "Homework", icon: "work" },
    { href: "/progress", label: "Progress", icon: "chart" },
  ];
  const tabs: NavItem[] = [
    { href: "/dashboard", label: "Today", icon: "home" },
    { href: "/learn", label: "Learn", icon: "book" },
    { href: "/tests", label: "Tests", icon: "test" },
    { href: "/assignments", label: "Tasks", icon: "work" },
    { href: "/more", label: "More", icon: "more" },
  ];
  return (
    <Shell name={user.full_name} roleLabel="Student" links={links} tabs={tabs}>
      <Heartbeat />
      {children}
    </Shell>
  );
}
