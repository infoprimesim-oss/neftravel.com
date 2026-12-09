import { convertToModelMessages, createUIMessageStreamResponse, isStepCount, streamText, toUIMessageStream, tool, type UIMessage } from "ai";
import { z } from "zod";
import { CONCIERGE_MODEL, SITE_URL } from "@/lib/env";
import { getDestinations, getListings, getLivePrograms, getVerticals, listingMode } from "@/lib/data";
import { getEsimPlans, planLabel } from "@/lib/primesim";
import { svc } from "@/lib/supabase";

export const maxDuration = 120;

const VERTICALS = ["flights", "stays", "transfers", "esim", "car-rental", "attractions", "insurance", "tours", "lounge", "fast-track", "bus"] as const;

export async function POST(req: Request) {
  const body: { messages: UIMessage[]; locale?: string } = await req.json();
  const locale = body.locale === "en" ? "en" : "tr";
  const messages = (body.messages ?? []).slice(-24); // bound context size per request
  const [dests, verts] = await Promise.all([getDestinations(), getVerticals()]);
  const destList = dests.map((d) => `${d.slug} (${d.city}, ${d.country}${d.iso2 ? ", " + d.iso2 : ""})`).join("; ");
  const vertStatus = verts.map((v) => `${v.slug}: ${v.status}${v.live_partner ? " via " + v.live_partner : ""}`).join("; ");

  const result = streamText({
    model: CONCIERGE_MODEL,
    instructions: `You are NEF Concierge, the AI trip planner of NEF Travel (neftravel.com), a global travel super-app (a primeSIM company).
You plan whole trips across 11 services: flights, stays, transfers, eSIM, car rental, attractions, insurance, tours, airport lounges, fast track, buses.
Answer in ${locale === "en" ? "English" : "Turkish"} unless the user writes in another language; then use theirs.
Style: warm, premium, concise. Use short sections and bullet lists. Ask at most one clarifying question, and only if dates/destination are totally missing; otherwise assume sensible defaults and say so.
Method:
1. Identify destination(s), dates/length, travellers, budget and style.
2. Use search_listings for the relevant verticals (stays, flights, transfers, attractions, tours, lounge, fast-track, car-rental, bus) and get_esim_plans for connectivity. Every trip should include an eSIM recommendation and an "airport flow" (fast track/lounge/transfer) suggestion when it fits.
3. Build a day-by-day plan, then call save_trip ONCE with the final plan so the traveller gets a shareable link.
4. Show an honest estimated total (sum of items, per person or total, clearly labelled).
Honesty rules (critical):
- Vertical status today: ${vertStatus}. eSIM (primeSIM) is bookable live. Listings with mode="demo" are SAMPLE listings: say "örnek ilan / sample listing" and never claim they are bookable or guaranteed.
- partner_links are official affiliate partners (e.g. Booking.com, Trip.com): you may recommend them, and you must say the booking and payment complete on the partner's site and that prices are confirmed there.
- Never invent prices, hotels, flight numbers or availability that tools did not return. If a destination is not in the catalogue, still give general advice but say live inventory isn't available yet.
- Insurance: describe cover types only, no regulated advice.
Known destinations: ${destList}.`,
    messages: await convertToModelMessages(messages),
    stopWhen: isStepCount(8),
    tools: {
      search_listings: tool({
        description: "Search NEF marketplace listings for a vertical, optionally in a destination. Returns up to 4 options with price, rating and is_demo flag.",
        inputSchema: z.object({ vertical: z.enum(VERTICALS), destination: z.string().optional().describe("destination slug, e.g. tokyo") }),
        execute: async ({ vertical, destination }) => {
          const rows = await getListings({ vertical, destination, limit: 4 });
          svc("svc_log_search", { p_vertical: vertical, p_query: { destination, via: "concierge" }, p_locale: locale }).catch(() => {});
          const programs = (await getLivePrograms()).filter((p) => p.verticals.includes(vertical));
          const partner_links = programs.map((p) => ({ partner: p.name, note: "booking completes on the partner site", link: `${SITE_URL}/api/out?p=${p.slug}&v=${vertical}${destination ? `&d=${destination}` : ""}` }));
          const listings = rows.map((r) => ({ id: r.id, vertical: r.vertical, title: r.title, subtitle: r.subtitle, provider: r.provider, price_usd: r.price_usd, price_unit: r.price_unit, rating: r.rating, image: r.image, mode: listingMode(r), is_demo: r.is_demo, link: r.deeplink && !r.is_demo ? `${SITE_URL}/api/out?l=${r.id}` : null }));
          return { listings, partner_links };
        },
      }),
      get_esim_plans: tool({
        description: "Live eSIM data plans from primeSIM for a country (ISO-2 code). Always use for connectivity.",
        inputSchema: z.object({ iso2: z.string().length(2), trip_days: z.number().int().optional() }),
        execute: async ({ iso2, trip_days }) => {
          const { plans, storeUrl } = await getEsimPlans(iso2, 10);
          const fit = trip_days ? plans.filter((p) => p.validity_days >= trip_days) : plans;
          return { store_url: storeUrl, plans: (fit.length ? fit : plans).slice(0, 4).map((p) => ({ name: planLabel(p, locale === "en" ? "en" : "tr"), price_usd: Number(p.retail_price_usd), validity_days: p.validity_days, unlimited: p.data_mb == null })) };
        },
      }),
      save_trip: tool({
        description: "Save the final itinerary and get a shareable link. Call once, at the end.",
        inputSchema: z.object({
          title: z.string(),
          destination: z.string().optional(),
          travellers: z.number().int().optional(),
          days: z.array(z.object({ day: z.number().int(), title: z.string(), items: z.array(z.object({ time: z.string().optional(), vertical: z.string(), title: z.string(), note: z.string().optional(), est_price_usd: z.number().optional() })) })),
          estimated_total_usd: z.number().optional(),
          notes: z.array(z.string()).optional(),
        }),
        execute: async (plan) => {
          const prompt = messages.filter((m) => m.role === "user").map((m) => m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ")).join("\n").slice(0, 1500);
          const code = await svc<string>("svc_save_trip", { p_title: plan.title, p_prompt: prompt, p_locale: locale, p_plan: plan });
          return { share_url: `${SITE_URL}/trip/${code}`, code };
        },
      }),
    },
  });

  return createUIMessageStreamResponse({ stream: toUIMessageStream({ stream: result.stream }) });
}
