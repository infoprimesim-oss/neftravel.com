import { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "@/lib/config";
import { C } from "@/lib/theme";

export default function Account() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const join = async () => {
    setState("busy");
    const r = await fetch(api("/api/waitlist"), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, locale: "tr", source: "mobile" }) }).catch(() => null);
    setState(r?.ok ? "done" : "error");
  };
  return (
    <View style={s.wrap}>
      <Text style={s.h1}>Erken erişim</Text>
      <Text style={s.p}>Lansman fırsatları ve kurucu üye NEF Miles bonusu için listeye katıl. Hesap ve giriş Faz 2'de açılır.</Text>
      {state === "done" ? (
        <Text style={{ color: C.sea, fontWeight: "700" }}>Listedesin! ✦</Text>
      ) : (
        <>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="E-posta adresin" placeholderTextColor="#98A2B3" style={[s.input, state === "error" && { borderColor: "#F04438" }]} />
          <Pressable disabled={state === "busy"} style={s.btn} onPress={join}><Text style={s.btnText}>Katıl</Text></Pressable>
        </>
      )}
      <View style={{ marginTop: 24, gap: 14 }}>
        <Pressable onPress={() => Linking.openURL(api("/agents"))}><Text style={s.link}>AI ekibimiz →</Text></Pressable>
        <Pressable onPress={() => Linking.openURL(api("/partners"))}><Text style={s.link}>Partner ol →</Text></Pressable>
        <Pressable onPress={() => Linking.openURL("https://www.theprimesim.com")}><Text style={s.link}>primeSIM →</Text></Pressable>
      </View>
      <Text style={[s.p, { marginTop: "auto", fontSize: 12 }]}>NEF Travel, primeSIM iştirakidir.</Text>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.ivory, padding: 20, gap: 12 },
  h1: { fontSize: 32, fontFamily: "Georgia", color: C.ink },
  p: { color: C.mute, fontSize: 15, lineHeight: 22 },
  input: { backgroundColor: C.white, borderRadius: 14, padding: 14, fontSize: 15, borderWidth: 1, borderColor: "#0000001A", color: C.ink },
  btn: { backgroundColor: C.gold, borderRadius: 999, padding: 14, alignItems: "center" },
  btnText: { color: C.ink, fontWeight: "700" },
  link: { color: C.sea, fontWeight: "700", fontSize: 16 },
});
