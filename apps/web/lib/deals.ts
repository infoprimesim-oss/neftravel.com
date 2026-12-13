import { cache } from "react";
import { getDestinations } from "./data";
import { cheapestFares, type Fare } from "./travelpayouts";

export type Deal = { slug: string; city: string; country: string; image: string | null; iata: string; fare: Fare; seen_month: string };

const month = (offset: number) => {
  const d = new Date();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + offset);
  return d.toISOString().slice(0, 7);
};

/** Real cheapest one-way fares from an origin to each NEF destination (Aviasales cache, this month and next). Cached 6 hours. */
export const getDeals = cache(async (origin = "IST"): Promise<Deal[]> => {
  if (!process.env.TRAVELPAYOUTS_TOKEN) return [];
  const dests = (await getDestinations()).filter((d: any) => d.iata && d.iata !== origin);
  const months = [month(0), month(1)];
  const rows = await Promise.all(
    dests.map(async (d: any) => {
      const results = await Promise.all(months.map((m) => cheapestFares(origin, d.iata, m, "try", 1, 21600).catch(() => null)));
      const fares = results.flatMap((r) => (r?.json?.data ?? []) as Fare[]).filter((f) => f.price > 0);
      if (!fares.length) return null;
      const fare = fares.sort((a, b) => a.price - b.price)[0];
      return { slug: d.slug, city: d.city, country: d.country, image: d.hero_image, iata: d.iata, fare, seen_month: fare.departure_at.slice(0, 7) } as Deal;
    }),
  );
  return rows.filter((x): x is Deal => !!x).sort((a, b) => a.fare.price - b.fare.price);
});
