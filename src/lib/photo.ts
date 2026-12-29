import { MEDIA_BUCKET, supabaseUrl } from "./env";
import type { Photo } from "./types";

export function photoUrl(path: string) {
  if (path.startsWith("/") || path.startsWith("blob:")) return path;
  return `${supabaseUrl}/storage/v1/object/public/${MEDIA_BUCKET}/${path}`;
}

export const focus = (photo: Pick<Photo, "fx" | "fy">) => `${photo.fx}% ${photo.fy}%`;
