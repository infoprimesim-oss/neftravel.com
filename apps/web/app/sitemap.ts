import type { MetadataRoute } from "next";
import { getDestinations, getVerticals } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

export const revalidate = 86400;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [d, v] = await Promise.all([getDestinations(), getVerticals()]);
  return [
    { url: SITE_URL, priority: 1 },
    { url: `${SITE_URL}/plan`, priority: 0.9 },
    { url: `${SITE_URL}/agents` },
    { url: `${SITE_URL}/partners` },
    ...v.map((x) => ({ url: `${SITE_URL}/v/${x.slug}`, priority: 0.8 })),
    ...d.map((x) => ({ url: `${SITE_URL}/d/${x.slug}`, priority: 0.8 })),
  ];
}
