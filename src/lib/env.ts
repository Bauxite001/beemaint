export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** False until .env.local is filled in. The website then shows the demonstration content. */
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);
export const MEDIA_BUCKET = "media";
