import { Link, router } from "expo-router";
import { useEffect, useState } from "react";
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { nef, type Destination, type Vertical } from "@/lib/supabase";
import { C, GLYPH } from "@/lib/theme";

export default function Explore() {
  const [verticals, setVerticals] = useState<Vertical[]>([]);
  const [dests, setDests] = useState<Destination[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    nef.from("verticals").select("slug,names,taglines,status").order("sort_order").then(({ data }) => setVerticals((data ?? []) as Vertical[]));
    nef.from("destinations").select("slug,city,country,hero_image,summary,is_featured").order("sort_order").then(({ data }) => setDests((data ?? []) as Destination[]));
  }, []);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.ivory }}>
      <View style={s.hero}>
        <SafeAreaView edges={["top"]}>
          <Text style={s.logo}>nef <Text style={s.logoSub}>TRAVEL</Text></Text>
          <Text style={s.title}>Tüm yolculuğun.{"\n"}Tek yer. Tek fiyat.</Text>
          <View style={s.ask}>
            <TextInput value={q} onChangeText={setQ} placeholder="Yolculuğunu anlat: 5 gün Tokyo, otel, eSIM…" placeholderTextColor="#98A2B3" style={s.input} multiline />
            <Pressable style={s.cta} onPress={() => router.push({ pathname: "/plan", params: { q } })}>
              <Text style={s.ctaText}>Planımı oluştur ✦</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>

      <Text style={s.h2}>11 hizmet, tek platform</Text>
      <View style={s.grid}>
        {verticals.map((v) => (
          <View key={v.slug} style={s.vcard}>
            <Text style={s.vglyph}>{GLYPH[v.slug] ?? "•"}</Text>
            <Text style={s.vname}>{v.names.tr}</Text>
            <Text style={[s.badge, v.status === "live" ? s.badgeLive : null]}>{v.status === "live" ? "● Canlı" : "Yakında"}</Text>
          </View>
        ))}
      </View>

      <Text style={s.h2}>Destinasyonlar</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}>
        {dests.map((d) => (
          <Link key={d.slug} href={{ pathname: "/destination/[slug]", params: { slug: d.slug } }} asChild>
            <Pressable>
              <ImageBackground source={{ uri: d.hero_image ?? undefined }} style={s.dest} imageStyle={{ borderRadius: 22 }}>
                <View style={s.destShade}>
                  <Text style={s.destCountry}>{d.country}</Text>
                  <Text style={s.destCity}>{d.city}</Text>
                </View>
              </ImageBackground>
            </Pressable>
          </Link>
        ))}
      </ScrollView>
      <Text style={s.note}>Şu an eSIM canlı (primeSIM). Diğer hizmetlerdeki fiyatlar örnektir.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.ink, padding: 20, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  logo: { color: C.ivory, fontSize: 30, fontFamily: "Georgia" },
  logoSub: { color: C.gold, fontSize: 10, letterSpacing: 3, fontWeight: "700" },
  title: { color: C.ivory, fontSize: 34, lineHeight: 38, marginTop: 18, fontFamily: "Georgia" },
  ask: { backgroundColor: C.white, borderRadius: 22, padding: 8, marginTop: 20 },
  input: { minHeight: 56, paddingHorizontal: 12, paddingTop: 10, fontSize: 15, color: C.ink },
  cta: { backgroundColor: C.ink, borderRadius: 999, paddingVertical: 14, alignItems: "center" },
  ctaText: { color: C.ivory, fontWeight: "700" },
  h2: { fontSize: 24, fontFamily: "Georgia", color: C.ink, marginTop: 28, marginBottom: 12, paddingHorizontal: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", paddingHorizontal: 12, gap: 8 },
  vcard: { width: "31%", backgroundColor: C.white, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: "#0000000D" },
  vglyph: { fontSize: 20, color: C.gold },
  vname: { fontWeight: "700", marginTop: 6, color: C.ink },
  badge: { fontSize: 10, color: C.mute, marginTop: 4 },
  badgeLive: { color: C.live, fontWeight: "700" },
  dest: { width: 200, height: 250, justifyContent: "flex-end" },
  destShade: { padding: 14, backgroundColor: "#0B122099", borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  destCountry: { color: C.gold2, fontSize: 10, letterSpacing: 2, fontWeight: "700", textTransform: "uppercase" },
  destCity: { color: C.ivory, fontSize: 26, fontFamily: "Georgia" },
  note: { color: C.mute, fontSize: 12, padding: 16, paddingBottom: 40 },
});
