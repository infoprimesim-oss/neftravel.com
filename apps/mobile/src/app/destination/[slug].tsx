import { router, Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { api } from "@/lib/config";
import { nef, type Destination, type Listing } from "@/lib/supabase";
import { C, GLYPH, money } from "@/lib/theme";

const ORDER = ["esim", "stays", "flights", "transfers", "attractions", "tours", "lounge", "fast-track", "car-rental", "bus"];
const NAMES: Record<string, string> = { esim: "eSIM", stays: "Konaklama", flights: "Uçak", transfers: "Transfer", attractions: "Turistik noktalar", tours: "Turlar", lounge: "Lounge", "fast-track": "Fast track", "car-rental": "Araç kiralama", bus: "Otobüs" };

export default function DestinationScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [dest, setDest] = useState<Destination | null>(null);
  const [items, setItems] = useState<Listing[]>([]);

  useEffect(() => {
    nef.from("destinations").select("slug,city,country,hero_image,summary,is_featured").eq("slug", slug).maybeSingle().then(({ data }) => setDest(data as Destination | null));
    nef.from("listings").select("id,vertical,title,subtitle,provider,price_usd,price_unit,rating,image,deeplink,is_demo,attributes")
      .eq("destination_slug", slug).eq("is_active", true).order("is_demo").order("price_usd").limit(80)
      .then(({ data }) => setItems((data ?? []) as Listing[]));
  }, [slug]);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ivory }}>
      <Stack.Screen options={{ title: dest?.city ?? "" }} />
      {dest?.hero_image && <Image source={{ uri: dest.hero_image }} style={{ width: "100%", height: 220 }} />}
      <View style={{ padding: 16, gap: 6 }}>
        <Text style={s.country}>{dest?.country}</Text>
        <Text style={s.city}>{dest?.city}</Text>
        <Text style={s.p}>{dest?.summary?.tr}</Text>
        <Pressable style={s.cta} onPress={() => router.push({ pathname: "/plan", params: { q: `${dest?.city} için 5 günlük seyahat planla: uçuş, otel, transfer, eSIM ve deneyimler.` } })}>
          <Text style={s.ctaText}>Bu rotayı AI ile planla ✦</Text>
        </Pressable>
      </View>
      {ORDER.map((v) => {
        const list = items.filter((i) => i.vertical === v).slice(0, 6);
        if (!list.length) return null;
        return (
          <View key={v} style={{ marginTop: 18 }}>
            <Text style={s.h2}>{GLYPH[v]} {NAMES[v]}{v === "esim" ? "  ● canlı" : ""}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
              {list.map((l) => {
                const live = !l.is_demo && !!l.deeplink;
                const partner = live && l.attributes?.mode === "partner";
                return (
                  <Pressable key={l.id} disabled={!live} onPress={() => Linking.openURL(api(`/api/out?l=${l.id}`))} style={s.card}>
                    {l.image ? <Image source={{ uri: l.image }} style={s.img} /> : <View style={[s.img, { backgroundColor: C.ink, alignItems: "center", justifyContent: "center" }]}><Text style={{ color: C.gold, fontSize: 28 }}>{GLYPH[v]}</Text></View>}
                    <View style={{ padding: 10, gap: 4 }}>
                      <Text numberOfLines={2} style={s.title}>{l.title}</Text>
                      <Text style={s.price}>{money(l.price_usd)}<Text style={s.unit}> / {l.price_unit}</Text></Text>
                      <Text style={[s.tag, live && { color: partner ? C.sea : C.live }]}>{partner ? "Partner sitesinde tamamlanır ↗" : live ? "● Satın al" : "Örnek ilan · rezervasyon yapılamaz"}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        );
      })}
      <Text style={[s.p, { padding: 16, fontSize: 12 }]}>eSIM dışındaki fiyatlar örnektir; partner entegrasyonları aktif oldukça gerçek fiyatlara geçilir.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  country: { color: C.sea, fontSize: 11, letterSpacing: 2, fontWeight: "700", textTransform: "uppercase" },
  city: { fontSize: 40, fontFamily: "Georgia", color: C.ink },
  p: { color: C.mute, fontSize: 15, lineHeight: 22 },
  cta: { backgroundColor: C.gold, borderRadius: 999, padding: 14, alignItems: "center", marginTop: 8 },
  ctaText: { color: C.ink, fontWeight: "700" },
  h2: { fontSize: 18, fontWeight: "700", color: C.ink, paddingHorizontal: 16, marginBottom: 10 },
  card: { width: 180, backgroundColor: C.white, borderRadius: 18, overflow: "hidden", borderWidth: 1, borderColor: "#0000000D" },
  img: { width: "100%", height: 100 },
  title: { fontWeight: "600", color: C.ink },
  price: { fontWeight: "800", color: C.ink, fontSize: 16 },
  unit: { fontWeight: "400", color: C.mute, fontSize: 12 },
  tag: { fontSize: 11, color: C.mute, fontWeight: "600" },
});
