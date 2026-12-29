import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { hasSupabase, supabaseKey, supabaseUrl } from "@/lib/env";

export async function createServerSupabase() {
  const store = await cookies();
  return createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Pages cannot write cookies. src/proxy.ts keeps the session fresh instead.
        }
      },
    },
  });
}

export type Access = { state: "no-supabase" } | { state: "signed-out" } | { state: "not-admin"; email: string } | { state: "admin"; email: string };

/** Who is asking? Confirmed with Supabase on every request, never read from the cookie alone. */
export async function getAccess(): Promise<Access> {
  if (!hasSupabase) return { state: "no-supabase" };
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  if (!data.user) return { state: "signed-out" };
  const email = data.user.email ?? "";
  const { data: admin } = await db.rpc("is_admin");
  return { state: admin === true ? "admin" : "not-admin", email };
}
