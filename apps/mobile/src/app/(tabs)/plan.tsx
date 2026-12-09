import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { fetch as expoFetch } from "expo/fetch";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ScrollViewInstance } from "react-native";
import { api } from "@/lib/config";
import { C } from "@/lib/theme";

type TripOut = { share_url: string; code: string };
type EsimOut = { store_url: string; plans: { name: string; price_usd: number }[] };

export default function Plan() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [input, setInput] = useState("");
  const sent = useRef<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ fetch: expoFetch as unknown as typeof globalThis.fetch, api: api("/api/chat") }),
  });
  const busy = status === "submitted" || status === "streaming";
  const send = (text: string) => { if (text.trim()) sendMessage({ text }, { body: { locale: "tr" } }); };

  useEffect(() => { if (q && sent.current !== q) { sent.current = q; send(q); } }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.ivory }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })} contentContainerStyle={{ padding: 16, gap: 12 }}>
        {messages.length === 0 && <Text style={s.empty}>NEF Concierge uçuş, otel, transfer, eSIM ve deneyimleri tek planda birleştirir. Yolculuğunu anlat.</Text>}
        {messages.map((m) => (
          <View key={m.id} style={m.role === "user" ? s.user : s.bot}>
            {m.parts.map((p, i) => {
              if (p.type === "text") return <Text key={i} style={m.role === "user" ? s.userText : s.botText}>{p.text}</Text>;
              if (p.type === "tool-get_esim_plans" && p.state === "output-available") {
                const o = p.output as EsimOut;
                return (
                  <Pressable key={i} onPress={() => Linking.openURL(o.store_url)} style={s.esim}>
                    <Text style={s.esimTitle}>◉ primeSIM · canlı</Text>
                    {o.plans.map((pl) => <Text key={pl.name} style={s.botText}>{pl.name} · ${pl.price_usd.toFixed(2)}</Text>)}
                  </Pressable>
                );
              }
              if (p.type === "tool-save_trip" && p.state === "output-available") {
                const o = p.output as TripOut;
                return <Pressable key={i} onPress={() => Linking.openURL(o.share_url)} style={s.trip}><Text style={{ color: C.ivory, fontWeight: "700" }}>✦ Planın hazır · paylaşılabilir link</Text></Pressable>;
              }
              if (p.type.startsWith("tool-") && "state" in p && p.state !== "output-available") return <Text key={i} style={s.mute}>…</Text>;
              return null;
            })}
          </View>
        ))}
        {busy && <ActivityIndicator color={C.gold} />}
        {error && <Text style={{ color: "#B42318" }}>Bir hata oluştu, tekrar dene.</Text>}
      </ScrollView>
      <View style={s.bar}>
        <TextInput value={input} onChangeText={setInput} placeholder="Yolculuğunu anlat…" placeholderTextColor="#98A2B3" style={s.input} multiline />
        <Pressable disabled={busy || !input.trim()} onPress={() => { send(input); setInput(""); }} style={[s.send, (busy || !input.trim()) && { opacity: 0.3 }]}>
          <Text style={{ color: C.ivory, fontSize: 18 }}>↑</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  empty: { color: C.mute, fontSize: 15, lineHeight: 22 },
  user: { alignSelf: "flex-end", backgroundColor: C.ink, borderRadius: 20, borderBottomRightRadius: 6, padding: 12, maxWidth: "85%" },
  userText: { color: C.ivory, fontSize: 15 },
  bot: { alignSelf: "stretch", gap: 8 },
  botText: { color: C.ink, fontSize: 15, lineHeight: 22 },
  mute: { color: C.mute },
  esim: { backgroundColor: "#ECFDF5", borderRadius: 16, padding: 12, borderWidth: 1, borderColor: "#A7F3D0" },
  esimTitle: { color: "#065F46", fontWeight: "700", marginBottom: 4 },
  trip: { backgroundColor: C.ink, borderRadius: 16, padding: 14 },
  bar: { flexDirection: "row", alignItems: "flex-end", gap: 8, padding: 10, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: "#0000000D" },
  input: { flex: 1, maxHeight: 120, minHeight: 44, paddingHorizontal: 12, paddingTop: 12, fontSize: 15, color: C.ink },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.ink, alignItems: "center", justifyContent: "center" },
});
