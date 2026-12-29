"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createBrowserSupabase } from "@/lib/supabase/browser";

const LINKS = [
  ["/admin", "Projects"],
  ["/admin/categories", "Categories"],
  ["/admin/designers", "Designers"],
  ["/admin/services", "Services"],
  ["/admin/details", "Details gallery"],
  ["/admin/before-after", "Before and after"],
  ["/admin/testimonials", "Testimonials"],
  ["/admin/website", "Website text"],
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-wrap gap-x-5 lg:flex-col">
      {LINKS.map(([href, label]) => {
        const current = href === "/admin" ? pathname === href || pathname.startsWith("/admin/projects") : pathname === href;
        return (
          <Link key={href} href={href} aria-current={current ? "page" : undefined} className="py-2 underline-offset-[0.35em] hover:underline aria-[current=page]:underline">
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SignOut() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="link py-2 text-left"
      onClick={async () => {
        await createBrowserSupabase().auth.signOut();
        router.replace("/admin/login");
        router.refresh();
      }}
    >
      Sign out
    </button>
  );
}
