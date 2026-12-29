import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { Setup } from "@/components/admin/Setup";
import { Wordmark } from "@/components/Wordmark";
import { getAccess } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const access = await getAccess();
  if (access.state === "no-supabase") return <Setup />;
  if (access.state !== "signed-out") redirect("/admin");
  return (
    <main className="mx-auto grid min-h-svh w-full max-w-md content-center gap-10 p-5">
      <Wordmark className="w-full" />
      <h1 className="display text-[1.75rem]">Dashboard</h1>
      <LoginForm />
    </main>
  );
}
