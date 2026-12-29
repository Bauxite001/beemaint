"use server";
import { revalidatePath } from "next/cache";
import { getAccess } from "@/lib/supabase/server";

/** Rebuilds the public pages straight after a change in the dashboard. */
export async function refreshWebsite() {
  if ((await getAccess()).state !== "admin") return;
  revalidatePath("/", "layout");
}
