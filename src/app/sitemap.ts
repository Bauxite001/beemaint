import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { siteUrl } from "@/lib/env";

export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects, designers } = await getContent();
  return [
    ...["", "/work", "/designers", "/services", "/contact"],
    ...projects.map((p) => `/work/${p.slug}`),
    ...designers.map((d) => `/designers/${d.slug}`),
  ].map((path) => ({ url: `${siteUrl}${path}` }));
}
