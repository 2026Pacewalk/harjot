import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminSidebar, type NavGroup } from "@/components/admin/sidebar";
import { can, requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { logout } from "../actions/auth";

export const metadata: Metadata = {
  title: "Collaboration Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const newLeads = can(user.role, "leads") ? await db.lead.count({ where: { status: "new", isSpam: false } }) : 0;

  const groups: NavGroup[] = [
    {
      title: "Overview",
      items: [
        { href: "/admin", label: "Dashboard" },
        { href: "/admin/account", label: "My Account" },
      ],
    },
    ...(can(user.role, "leads") ? [{ title: "Sales", items: [{ href: "/admin/leads", label: "Leads", badge: newLeads }, { href: "/admin/media-kit", label: "Media Kit" }] }] : []),
    ...(can(user.role, "content")
      ? [
          {
            title: "Portfolio",
            items: [
              { href: "/admin/projects", label: "Projects" },
              { href: "/admin/videos", label: "Videos" },
              { href: "/admin/categories", label: "Categories" },
              { href: "/admin/industries", label: "Industries" },
              { href: "/admin/landing-pages", label: "Landing Pages" },
            ],
          },
          {
            title: "Profiles & proof",
            items: [
              { href: "/admin/profiles/harjot", label: "Harjot Profile" },
              { href: "/admin/profiles/property1313", label: "Property1313" },
              { href: "/admin/profiles/pacewalk", label: "PACEWALK" },
              { href: "/admin/statistics", label: "Statistics" },
              { href: "/admin/results", label: "Campaign Results" },
              { href: "/admin/testimonials", label: "Testimonials" },
              { href: "/admin/brands", label: "Brands" },
            ],
          },
          {
            title: "Website",
            items: [
              { href: "/admin/content", label: "Page Content" },
              { href: "/admin/faqs", label: "FAQs" },
              { href: "/admin/media", label: "Media Library" },
              { href: "/admin/seo", label: "SEO" },
            ],
          },
        ]
      : []),
    ...(can(user.role, "commercial") ? [{ title: "Commercial", items: [{ href: "/admin/packages", label: "Packages" }] }] : []),
    ...(can(user.role, "settings")
      ? [
          {
            title: "System",
            items: [
              { href: "/admin/settings", label: "Settings" },
              ...(can(user.role, "users") ? [{ href: "/admin/users", label: "Users" }] : []),
              { href: "/admin/email-log", label: "Email Log" },
            ],
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-dvh bg-ivory lg:flex">
      <AdminSidebar groups={groups} user={{ name: user.name, role: user.role }} logoutAction={logout} />
      <main id="main" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
