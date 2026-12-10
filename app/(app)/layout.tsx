import Link from "next/link";
import NavLinks from "@/app/components/nav-links";
import { redirect } from "next/navigation";
import LogoutButton from "@/app/components/logout-button";
import { getCurrentUser } from "@/app/lib/auth";
import {
  ALL_ROLES, VIEW_JOB_POSTINGS, REVIEW_APPLICATIONS, VIEW_APPLICATIONS, VIEW_COMPANIES, 
  CREATE_JOB_POSTINGS, VIEW_USERS, ROLE_LABELS, VIEW_PROFILE, type Role,
} from "@/app/lib/roles";


const ADMINS: Role[] = ["admin", "company_admin"];

const links: { href: string; label: string; roles?: Role[] }[] = [
  { href: "/dashboard", label: "Overview" },
  { href: "/profile", label: "My Profile", roles: VIEW_PROFILE },
  { href: "/job-postings", label: "Job Postings", roles: VIEW_JOB_POSTINGS },
  { href: "/applications", label: "Applications", roles: VIEW_APPLICATIONS },
  { href: "/job-postings/create-job-posting", label: "Create Job Postings", roles: CREATE_JOB_POSTINGS },
  { href: "/users", label: "Users", roles: VIEW_USERS },
  { href: "/companies", label: "Companies", roles: VIEW_COMPANIES },
  { href: "/review", label: "Review Applications", roles: REVIEW_APPLICATIONS },
  { href: "/settings", label: "Settings", roles: ALL_ROLES },
];

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const visibleLinks = links.filter((l) => !l.roles || l.roles.includes(user.role));

return (
  <div className="flex min-h-screen">
    <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4">
      <h2 className="mb-6 px-3 text-lg font-bold text-brand-700">Job Board</h2>
      <NavLinks links={visibleLinks.map(({ href, label }) => ({ href, label }))} />
      <div className="mt-auto border-t border-slate-200 pt-4">
        <LogoutButton />
      </div>
    </aside>

    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex items-center justify-end gap-3 border-b border-slate-200 bg-white px-8 py-4">
        <span className="badge bg-brand-50 text-brand-700">{ROLE_LABELS[user.role]}</span>
        <Link href="/profile" className="text-sm text-slate-700 hover:underline">
          Welcome, <span className="font-semibold">{user.firstName}</span>
        </Link>
      </header>
      <main className="flex-1 p-8">{children}</main>
    </div>
  </div>
);
}