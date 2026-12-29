import { SettingsForm } from "@/components/admin/SettingsForm";
import { AdminTitle } from "@/components/admin/ui";
import demo from "@/content/demo.json";
import { adminRows } from "@/lib/admin-rows";
import { hasSupabase } from "@/lib/env";
import { createServerSupabase } from "@/lib/supabase/server";
import type { Project, Settings } from "@/lib/types";

export default async function WebsitePage() {
  if (!hasSupabase) return null;
  const db = await createServerSupabase();
  const [{ data, error }, projects] = await Promise.all([
    db.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    adminRows<Project>("projects"),
  ]);
  if (error) throw new Error(`Could not read the website text: ${error.message}`);
  const settings = { ...demo.settings, ...(data?.data ?? {}) } as Settings;
  return (
    <>
      <AdminTitle title="Website text" />
      <SettingsForm settings={settings} projects={projects.map(({ id, title }) => ({ id, title }))} />
    </>
  );
}
