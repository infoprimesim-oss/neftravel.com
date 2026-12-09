import { cookies, headers } from "next/headers";

export type Locale = "tr" | "en";

export async function getLocale(): Promise<Locale> {
  const c = (await cookies()).get("nef_lang")?.value;
  if (c === "tr" || c === "en") return c;
  const al = (await headers()).get("accept-language") ?? "";
  return al.toLowerCase().startsWith("tr") ? "tr" : "en";
}

export const t = {
  tr: {
    nav: { explore: "Keşfet", plan: "AI ile Planla", agents: "AI Ekibimiz", destinations: "Destinasyonlar", partner: "Partner Ol" },
    heroKicker: "Dünyanın ilk AI-native seyahat süper uygulaması",
    heroTitle: "Tüm yolculuğun.\nTek yer. Tek fiyat.",
    heroSub: "Uçak, konaklama, transfer, eSIM, lounge, fast track ve fazlası. 11 hizmeti tek sohbette planlayan, gerçek toplam fiyatı gösteren ve kapıdan kapıya yanında olan seyahat platformu.",
    askPlaceholder: "Örn: Mayısta eşimle 5 gün Tokyo, iş sınıfı uçuş, merkezi otel, havalimanı transferi ve eSIM",
    askCta: "Planımı oluştur",
    searchCta: "Ara",
    where: "Nereye?",
    allVerticals: "11 hizmet, tek platform",
    whyTitle: "Neden NEF?",
    whySub: "Bugünün devleri tek tek ürün satıyor. NEF, yolculuğun tamamını yönetiyor.",
    why: [
      ["Dürüst toplam fiyat", "Vergi, servis bedeli, depozito: ilk ekranda, sürprizsiz. Gizli ücret yok."],
      ["Tek yolculuk, tek ödeme", "Uçuştan tura kadar her şey tek sepette, tek seyahat cüzdanında."],
      ["İner inmez bağlantı", "primeSIM altyapısıyla her yolculuğa eSIM dahil; 190+ ülkede ilk dakikadan online."],
      ["Havalimanı akışı", "Fast track → lounge → uçuş → karşılama → transfer: kapıdan kapıya kesintisiz."],
      ["7/24 AI concierge", "Gecikme, iptal, değişiklik: AI ekibimiz sorunu sen fark etmeden çözer."],
      ["NEF Miles", "Her hizmette aynı sadakat puanı; eSIM'den otele kadar her harcama kazandırır."],
    ],
    featured: "Öne çıkan destinasyonlar",
    from: "başlayan",
    perNight: "gece",
    demo: "Örnek fiyat",
    live: "Canlı",
    soon: "Yakında",
    agentsTitle: "23 kişilik AI ekibi, 7/24 çalışıyor",
    agentsSub: "Her hizmet dikeyinin kendi uzman ajanı, üstünde strateji, büyüme, güven ve operasyon ajanları. İnsan onayı gereken her karar için onay akışı.",
    meetAgents: "Ekibi tanı",
    waitlistTitle: "Erken erişim listesine katıl",
    waitlistSub: "Lansman fırsatları, kurucu üye NEF Miles bonusu ve ilk AI planlayıcı erişimi.",
    email: "E-posta adresin",
    join: "Katıl",
    joined: "Listedesin! Lansmanda ilk sen haberdar olacaksın.",
    footer: "NEF Travel, primeSIM iştirakidir.",
    bookEsim: "primeSIM'de satın al",
    view: "Görüntüle",
    buildTrip: "Bu rotayı AI ile planla",
    bestMonths: "En iyi dönem",
    dailyBudget: "Günlük ortalama bütçe",
    planTitle: "NEF Concierge",
    planSub: "Yolculuğunu anlat; uçak, otel, transfer, eSIM ve deneyimleri tek planda birleştireyim.",
    demoNote: "Şu an eSIM canlı (primeSIM). Diğer hizmetlerde gösterilen fiyatlar örnektir; partner entegrasyonları aktif olduğu oranda gerçek zamanlı fiyatlara geçilir.",
  },
  en: {
    nav: { explore: "Explore", plan: "Plan with AI", agents: "Our AI Team", destinations: "Destinations", partner: "Partner with us" },
    heroKicker: "The world's first AI-native travel super-app",
    heroTitle: "Your whole journey.\nOne place. One price.",
    heroSub: "Flights, stays, transfers, eSIM, lounges, fast track and more. A travel platform that plans all 11 services in one conversation, shows the real total price, and stays with you door to door.",
    askPlaceholder: "e.g. 5 days in Tokyo in May for two, business class, central hotel, airport transfer and eSIM",
    askCta: "Build my plan",
    searchCta: "Search",
    where: "Where to?",
    allVerticals: "11 services, one platform",
    whyTitle: "Why NEF?",
    whySub: "Today's giants sell products one by one. NEF runs the whole trip.",
    why: [
      ["Honest total price", "Taxes, fees, deposits: on the first screen, no surprises. No hidden charges."],
      ["One trip, one checkout", "From flight to tour, everything in one cart and one travel wallet."],
      ["Connected on landing", "eSIM included in every trip via primeSIM, online from minute one in 190+ countries."],
      ["Airport flow", "Fast track → lounge → flight → meet & greet → transfer: seamless door to door."],
      ["24/7 AI concierge", "Delays, cancellations, changes: our AI team fixes it before you notice."],
      ["NEF Miles", "One loyalty currency across every service, from eSIM to hotels."],
    ],
    featured: "Featured destinations",
    from: "from",
    perNight: "night",
    demo: "Sample price",
    live: "Live",
    soon: "Coming soon",
    agentsTitle: "A 23-agent AI team, working 24/7",
    agentsSub: "Every vertical has its own expert agent, with strategy, growth, trust and operations agents above them. Human approval flow for every sensitive decision.",
    meetAgents: "Meet the team",
    waitlistTitle: "Join the early-access list",
    waitlistSub: "Launch deals, founding-member NEF Miles bonus and first access to the AI planner.",
    email: "Your email",
    join: "Join",
    joined: "You're on the list! You'll be first to know at launch.",
    footer: "NEF Travel is a primeSIM company.",
    bookEsim: "Buy on primeSIM",
    view: "View",
    buildTrip: "Plan this trip with AI",
    bestMonths: "Best time",
    dailyBudget: "Avg. daily budget",
    planTitle: "NEF Concierge",
    planSub: "Describe your trip; I'll combine flights, stays, transfers, eSIM and experiences in one plan.",
    demoNote: "eSIM is live today (primeSIM). Prices shown for other services are samples; they switch to real-time prices as partner integrations go live.",
  },
} as const;

export type Dict = (typeof t)["tr"];
export const MONTHS = {
  tr: ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
};
