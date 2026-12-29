import "server-only";
import { cache } from "react";
import { createClient } from "@supabase/supabase-js";
import demo from "@/content/demo.json";
import { hasSupabase, supabaseKey, supabaseUrl } from "./env";
import type { SiteContent } from "./types";

const demoContent = demo as unknown as SiteContent;

async function loadFromSupabase(): Promise<SiteContent> {
  const db = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false } });

  async function rows<K extends Exclude<keyof SiteContent, "settings">>(table: K) {
    const { data, error } = await db.from(table).select("*").order("sort");
    if (error) {
      throw new Error(
        `Could not read "${table}" from Supabase (${error.message}). Check .env.local, and that supabase/migrations/0001_schema.sql has been run.`,
      );
    }
    return data as SiteContent[K];
  }

  const [settings, categories, designers, projects, services, details, testimonials, before_after] = await Promise.all([
    db.from("site_settings").select("data").eq("id", 1).maybeSingle(),
    rows("categories"),
    rows("designers"),
    rows("projects"),
    rows("services"),
    rows("details"),
    rows("testimonials"),
    rows("before_after"),
  ]);
  if (settings.error) throw new Error(`Could not read the website text from Supabase (${settings.error.message}).`);

  return {
    settings: { ...demoContent.settings, ...(settings.data?.data ?? {}) },
    categories,
    designers,
    projects,
    services,
    details,
    testimonials,
    before_after,
  };
}

/** Everything the public website shows. Drafts are removed here as well as by the database rules. */
export const getContent = cache(async (): Promise<SiteContent> => {
  const content = hasSupabase ? await loadFromSupabase() : demoContent;
  return {
    ...content,
    projects: content.projects.filter((p) => p.published && p.images.length > 0),
    services: content.services.filter((s) => s.published),
    details: content.details.filter((d) => d.published && d.image),
    testimonials: content.testimonials.filter((t) => t.published),
    before_after: content.before_after.filter((b) => b.published && b.before_image && b.after_image),
  };
});
