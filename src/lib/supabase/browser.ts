import { createBrowserClient } from "@supabase/ssr";
import { supabaseKey, supabaseUrl } from "@/lib/env";

/** Used by the dashboard. What it may do is decided by the Row Level Security rules in the database. */
export const createBrowserSupabase = () => createBrowserClient(supabaseUrl, supabaseKey);
