import "server-only";
import type { Row, Table } from "./admin-data";
import { hasSupabase } from "./env";
import { createServerSupabase } from "./supabase/server";

/** Every row the signed-in person may see, hidden ones included. */
export async function adminRows<T = Row>(table: Table): Promise<T[]> {
  if (!hasSupabase) return [];
  const { data, error } = await (await createServerSupabase()).from(table).select("*").order("sort");
  if (error) throw new Error(`Could not read ${table}: ${error.message}`);
  return data as T[];
}
