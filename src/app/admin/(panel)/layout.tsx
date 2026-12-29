import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminNav, SignOut } from "@/components/admin/AdminNav";
import { Setup } from "@/components/admin/Setup";
import { Wordmark } from "@/components/Wordmark";
import { getAccess } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const access = await getAccess();
  if (access.state === "no-supabase") return <Setup />;
  if (access.state === "signed-out") redirect("/admin/login");
  if (access.state === "not-admin") {
    return (
      <main className="mx-auto max-w-2xl px-5 py-20">
        <h1 className="display text-[2.75rem]">This account cannot manage the website</h1>
        <p className="mt-4 mb-6">
          You are signed in as {access.email}, which is not on the list of administrators. Run <code>supabase/add-admin.sql</code> for this email, or sign in with another account.
        </p>
        <SignOut />
      </main>
    );
  }
  return (
    <div className="lg:grid lg:min-h-svh lg:grid-cols-[17rem_1fr]">
      <div className="border-b border-spruce p-5 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-between lg:border-r lg:border-b-0 lg:p-8">
        <div>
          <Link href="/admin" aria-label="Dashboard">
            <Wordmark decorative className="mb-4 w-44 lg:mb-10 lg:w-full" />
          </Link>
          <AdminNav />
        </div>
        <div className="flex gap-x-5 lg:flex-col">
          <a href="/" target="_blank" rel="noopener" className="link py-2">
            See the website
          </a>
          <SignOut />
        </div>
      </div>
      <main className="min-w-0 p-5 pb-16 lg:p-12">{children}</main>
    </div>
  );
}
