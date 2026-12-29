import { refreshWebsite } from "@/app/admin/actions";
import { MEDIA_BUCKET } from "./env";
import { createBrowserSupabase } from "./supabase/browser";
import type { Photo } from "./types";

export type Table = "categories" | "designers" | "projects" | "services" | "details" | "testimonials" | "before_after";
export type Row = { id: string; sort: number } & Record<string, unknown>;

const MAX_SIDE = 2600;

function explain(error: { code?: string; message: string }) {
  if (error.code === "23505") return "Another item already uses this web address. Choose a different one.";
  if (error.code === "23514") return "Something is missing or not written in the expected way. Check the title and the web address.";
  if (error.code === "42501" || /row-level security|JWT/i.test(error.message)) return "Your sign-in has ended. Sign in again, then save.";
  if (/fetch|network/i.test(error.message)) return "The database could not be reached. Check your connection and try again.";
  return `This could not be saved (${error.message}).`;
}

/** Adds the row if it is new, changes it if it exists. Throws a readable message when it fails. */
export async function saveRow(table: Table, row: Row) {
  const { data, error } = await createBrowserSupabase().from(table).upsert(row).select("id");
  if (error) throw new Error(explain(error));
  if (!data?.length) throw new Error("Your sign-in has ended. Sign in again, then save.");
  await refreshWebsite();
}

export async function saveSettings(data: object) {
  const result = await createBrowserSupabase().from("site_settings").upsert({ id: 1, data }).select("id");
  if (result.error) throw new Error(explain(result.error));
  if (!result.data?.length) throw new Error("Your sign-in has ended. Sign in again, then save.");
  await refreshWebsite();
}

export async function deleteRow(table: Table, id: string, photos: string[]) {
  const { data, error } = await createBrowserSupabase().from(table).delete().eq("id", id).select("id");
  if (error) throw new Error(explain(error));
  if (!data?.length) throw new Error("Your sign-in has ended. Sign in again, then delete.");
  await deletePhotos(photos);
  await refreshWebsite();
}

/** Writes 1, 2, 3… to the rows whose position changed. */
export async function saveOrder(table: Table, rows: Row[]) {
  const db = createBrowserSupabase();
  const moved = rows.map((row, i) => ({ id: row.id, from: row.sort, to: i + 1 })).filter((row) => row.from !== row.to);
  const results = await Promise.all(moved.map((row) => db.from(table).update({ sort: row.to }).eq("id", row.id).select("id")));
  const failed = results.find((r) => r.error || !r.data?.length);
  if (failed) throw new Error(failed.error ? explain(failed.error) : "Your sign-in has ended. Sign in again.");
  await refreshWebsite();
}

/** Makes large camera photographs web-sized before uploading, and measures them. */
export async function uploadPhoto(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error(`"${file.name}" could not be opened. Use a JPG, PNG or WebP photograph. For iPhone HEIC photos, export them as JPG first.`);
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#e4e1db";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.86));
  if (!blob) throw new Error(`"${file.name}" could not be prepared for upload.`);

  const path = `photos/${crypto.randomUUID()}.jpg`;
  const { error } = await createBrowserSupabase()
    .storage.from(MEDIA_BUCKET)
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) throw new Error(`"${file.name}" could not be uploaded (${error.message}).`);
  return { path, alt: "", width: canvas.width, height: canvas.height, fx: 50, fy: 50 };
}

/** Demonstration photographs live in /public and are left alone. */
export async function deletePhotos(paths: string[]) {
  const uploaded = paths.filter((path) => path && !path.startsWith("/"));
  if (uploaded.length) await createBrowserSupabase().storage.from(MEDIA_BUCKET).remove(uploaded);
}

export function photoPaths(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(photoPaths);
  if (value && typeof value === "object") {
    if ("path" in value && typeof value.path === "string") return [value.path];
    return Object.values(value).flatMap(photoPaths);
  }
  return [];
}

export const slugify = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
