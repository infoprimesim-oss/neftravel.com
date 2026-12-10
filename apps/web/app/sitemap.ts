import type { MetadataRoute } from "next";
import { getDestinations, getVerticals } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

// Refresh hourly so newly live/partner verticals appear quickly.
export const revalidate = 3600;

// Only indexable pages: vertical pages that are still demo/planned are noindex and stay out of the sitemap.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [d, v] = await Promise.all([getDestinations(), getVerticals()]);
  const now = new Date();
  return [
    { url: SITE_URL, priority: 1, changeFrequency: "daily", lastModified: now },
    { url: `${SITE_URL}/plan`, priority: 0.9, changeFrequency: "weekly" },
    { url: `${SITE_URL}/agents`, changeFrequency: "weekly" },
    { url: `${SITE_URL}/partners`, changeFrequency: "weekly" },
    ...v
      .filter((x) => x.status === "live" || x.status === "partner")
      .map((x) => ({ url: `${SITE_URL}/v/${x.slug}`, priority: 0.8, changeFrequency: "daily" as const, lastModified: now })),
    ...d.map((x) => ({ url: `${SITE_URL}/d/${x.slug}`, priority: 0.8, changeFrequency: "daily" as const, lastModified: now })),
  ];
}
