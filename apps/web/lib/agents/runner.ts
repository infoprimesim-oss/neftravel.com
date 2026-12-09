import { generateText, Output } from "ai";
import { z } from "zod";
import { svc } from "../supabase";
import { esimStoreUrl, getPrimeDestinationSlug, planLabel, type EsimPlan } from "../primesim";
import { primesim, nef } from "../supabase";

type AgentRow = {
  slug: string; name: string; division: string; vertical: string | null; role: string; mission: string;
  kpis: string[]; tools: string[]; autonomy: string; model: string; system_prompt: string; status: string;
};

const PREAMBLE = (a: AgentRow) => `You are ${a.name}, part of NEF Travel's AI workforce.
NEF Travel (neftravel.com) is a global travel super-app and marketplace, a sister brand of primeSIM, covering flights, stays, transfers, eSIM, car rental, attractions, insurance, tours, airport lounges, fast track and buses.
North star: become the world's most trusted one-stop travel platform and a unicorn, beating Booking.com and Trip.com on transparency (honest total price), AI trip planning across all verticals, and door-to-door coverage (airport flow + eSIM included).
Current reality: only the eSIM vertical is live (primeSIM). Other verticals show sample listings until suppliers in the pipeline go live. Be honest about that.
Your role: ${a.role}
Your mission: ${a.mission}
Your KPIs: ${a.kpis.join("; ")}
Autonomy level: ${a.autonomy}.
Hard rules:
- Never invent prices, availability, partnerships, customer numbers or market statistics. If you use a general industry fact, mark it "(doğrulanmalı)".
- Anything that spends money, contacts a third party, publishes content, changes prices or touches the primeSIM systems must be an action with needs_approval=true.
- You may only own actions inside the NEF Travel project. Never propose changes to primeSIM's own systems; propose a request to the primeSIM team instead.
- Founder decision (09.12.2026): scraping or copying third-party content/prices is forbidden. Supply without API comes ONLY from official affiliate / deep-link / widget programs (see affiliate_programs). Partner-redirect listings must say "booking completes on the partner site".
- Use the "kpis" block in the context as the single source of truth for every count; never recompute or contradict it.
- Before proposing an action, check open_tasks; do not propose duplicates of open tasks.
- Be concise, concrete and numeric. Write in Turkish.
${a.system_prompt ?? ""}`;

const ReportSchema = z.object({
  summary: z.string().describe("2-4 sentence executive summary of today's findings"),
  insights: z.array(z.object({ title: z.string(), detail: z.string(), impact: z.enum(["high", "medium", "low"]) })).max(6),
  actions: z
    .array(
      z.object({
        title: z.string(),
        owner: z.string().describe("slug of the agent who should own it, e.g. partnerships, agent-stays, growth-seo"),
        priority: z.number().int().min(1).max(3),
        needs_approval: z.boolean(),
        rationale: z.string(),
      }),
    )
    .max(5),
  metrics: z.array(z.object({ name: z.string(), value: z.string(), note: z.string().optional() })).max(8),
});
export type AgentReport = z.infer<typeof ReportSchema>;

/** Deterministic step for the eSIM agent: mirror primeSIM local plans for NEF destinations (read-only on primeSIM). */
async function syncEsimCatalogue() {
  const { data: dests } = await nef.from("destinations").select("slug,iso2,city");
  const isos = [...new Set((dests ?? []).map((d) => d.iso2).filter(Boolean))] as string[];
  const { data: plans, error } = await primesim
    .from("catalogue")
    .select("id,name,countries,data_mb,validity_days,retail_price_usd,plan_type,product_line,fair_use_gb,network_types,hotspot")
    .eq("plan_type", "local")
    .overlaps("countries", isos);
  if (error) throw new Error(`primeSIM catalogue: ${error.message}`);
  const slugCache = new Map<string, string | null>();
  for (const iso of isos) slugCache.set(iso, await getPrimeDestinationSlug(iso));
  const items: Record<string, unknown>[] = [];
  for (const d of dests ?? []) {
    if (!d.iso2) continue;
    const mine = ((plans ?? []) as EsimPlan[]).filter((p) => p.countries[0] === d.iso2).sort((a, b) => a.retail_price_usd - b.retail_price_usd).slice(0, 6);
    for (const p of mine) {
      items.push({
        vertical: "esim", destination_slug: d.slug, title: `${d.city} eSIM · ${planLabel(p, "tr")}`,
        subtitle: p.product_line === "unlimited" ? `Sınırsız (adil kullanım ${p.fair_use_gb ?? "-"} GB)` : `${(p.network_types ?? []).join("/") || "4G/5G"} · anında QR`,
        provider: "primeSIM", price_usd: p.retail_price_usd, price_unit: "paket",
        image: null, deeplink: esimStoreUrl(slugCache.get(d.iso2) ?? null),
        attributes: { data_mb: p.data_mb, validity_days: p.validity_days, hotspot: p.hotspot, primesim_id: p.id },
        source: "primesim", external_id: `${d.slug}:${p.id}`,
      });
    }
  }
  const upserted = items.length ? await svc<number>("svc_upsert_listings", { p_items: items }) : 0;
  const seen = plans?.length ?? 0;
  // By design only the 6 cheapest local plans per destination are mirrored; the rest stay on theprimesim.com. Not a data loss.
  return { destinations: isos.length, plans_seen: seen, policy: "top 6 cheapest local plans per destination", listings_upserted: upserted, not_mirrored_by_design: Math.max(0, seen - upserted) };
}

export async function runAgent(slug: string, trigger: string, task?: string) {
  const started = Date.now();
  let ctx: Record<string, unknown> & { agent: AgentRow };
  try {
    ctx = await svc("svc_agent_context", { p_slug: slug });
  } catch (e) {
    return { slug, ok: false, error: String(e) };
  }
  const agent = ctx.agent;
  try {
    let pre: Record<string, unknown> | undefined;
    if (slug === "agent-esim") pre = { primesim_sync: await syncEsimCatalogue() };

    const { output, usage } = await generateText({
      model: agent.model,
      instructions: PREAMBLE(agent),
      output: Output.object({ schema: ReportSchema }),
      prompt:
        `Bugünün görevi: ${task ?? defaultTask(agent)}\n\n` +
        (pre ? `Deterministik adım sonucu: ${JSON.stringify(pre)}\n\n` : "") +
        `Şirket bağlamı (canlı veritabanından):\n${JSON.stringify({ ...ctx, agent: undefined }).slice(0, 24000)}`,
    });
    const report = { ...output, ...(pre ? { pre } : {}) };
    await svc("svc_record_run", {
      p_slug: slug, p_trigger: trigger, p_status: "ok", p_summary: output.summary, p_output: report,
      p_in: usage?.inputTokens ?? null, p_out: usage?.outputTokens ?? null, p_ms: Date.now() - started, p_error: null,
    });
    return { slug, ok: true, summary: output.summary };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await svc("svc_record_run", {
      p_slug: slug, p_trigger: trigger, p_status: "failed", p_summary: null, p_output: null,
      p_in: null, p_out: null, p_ms: Date.now() - started, p_error: msg,
    }).catch(() => {});
    return { slug, ok: false, error: msg };
  }
}

function defaultTask(a: AgentRow) {
  switch (a.slug) {
    case "nef-prime": return "Kuruculara günlük yönetici brifingini hazırla: diğer ajanların son çıktılarını özetle, en kritik 3 kararı ve engelleri çıkar, görevleri doğru ajanlara yönlendir.";
    case "strategy-intel": return "Booking.com, Trip.com, Expedia, Agoda ve yeni AI seyahat girişimlerine karşı NEF'in konumunu değerlendir; bu hafta odaklanılacak stratejik hamleleri öner.";
    case "partnerships": return "Tedarikçi hattını önceliklendir: hangi 5 tedarikçiye bu hafta başvurulmalı, her biri için başvuru paketi ve gereken belgeler neler?";
    case "revenue-pricing": return "Dikey bazında hedef komisyon/markup yapısını ve paket (otel+transfer+eSIM) fiyatlama önerisini çıkar.";
    case "growth-seo": return "Destinasyon × dikey programatik SEO sayfa planını ve ilk 90 günlük edinim kanalı deneylerini öner.";
    case "content-localization": return "Öne çıkan destinasyonlar için içerik boşluklarını belirle ve 12 dile yerelleştirme önceliklerini sırala.";
    case "crm-lifecycle": return "Bekleme listesi ve ilk rezervasyon için yaşam döngüsü akışını ve NEF Miles kurgusunu tasarla.";
    case "trust-compliance": return "Son ajan çıktılarını ve platform durumunu KVKK/GDPR, toplam fiyat gösterimi ve yanlış iddia riski açısından denetle.";
    case "qa-monitor": return "Katalog tazeliği, boş dikeyler, demo/canlı oranı ve başarısız ajan çalışmalarını kontrol et; düzeltme görevleri aç.";
    case "data-analyst": return "KPI ağacını mevcut verilerle doldur, eksik ölçümleri ve kurulması gereken takip olaylarını listele.";
    case "concierge": return "Son planlanan seyahatlerden ve aramalardan öğrenilenleri çıkar; planlayıcı deneyimini iyileştirme önerileri ver.";
    case "care": return "Rezervasyon sonrası bakım ve aksaklık yönetimi süreçlerinin hazırlık durumunu değerlendir.";
    case "agent-esim": return "primeSIM katalog senkronunu değerlendir, destinasyon bazında eSIM önerisi ve paketleme (her seyahate eSIM) fırsatlarını çıkar.";
    default: return `${a.vertical} dikeyi için durum raporu: tedarikçi hattı, canlıya geçiş için sıradaki adımlar, ürün ve fiyat stratejisi.`;
  }
}

/** Which agents run on the daily cron (Vercel Hobby: one cron per day). */
export function agentsForToday(date = new Date()): string[] {
  const dow = date.getUTCDay(); // 0 Sun..6 Sat
  const daily = ["agent-esim", "qa-monitor", "trust-compliance"];
  const weekly: Record<number, string[]> = {
    1: ["strategy-intel", "partnerships", "agent-flights", "agent-stays"],
    2: ["revenue-pricing", "agent-transfers", "agent-car-rental", "agent-bus"],
    3: ["growth-seo", "agent-attractions", "agent-tours"],
    4: ["content-localization", "agent-lounge", "agent-fast-track", "agent-insurance"],
    5: ["crm-lifecycle", "data-analyst", "concierge", "care"],
    6: ["partnerships"],
    0: ["strategy-intel"],
  };
  return [...daily, ...(weekly[dow] ?? [])];
}
