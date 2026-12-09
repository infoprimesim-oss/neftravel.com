import { useState } from "react";
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { api } from "@/lib/config";
import { C } from "@/lib/theme";

// Faz 1: paylaşılan plan kodunu aç. Faz 2: hesapla senkron seyahat cüzdanı (rezervasyonlar, eSIM QR, biniş kartları).
export default function Trips() {
  const [code, setCode] = useState("");
  return (
    <View style={s.wrap}>
      <Text style={s.h1}>Seyahatlerim</Text>
      <Text style={s.p}>AI Concierge ile oluşturduğun planlar burada toplanacak. Şimdilik bir plan kodu ile açabilirsin.</Text>
      <TextInput value={code} onChangeText={setCode} autoCapitalize="none" placeholder="Plan kodu (ör. 5c09beae9c)" placeholderTextColor="#98A2B3" style={s.input} />
      <Pressable style={s.btn} onPress={() => /^[a-f0-9]{6,12}$/.test(code) && Linking.openURL(api(`/trip/${code}`))}>
        <Text style={s.btnText}>Planı aç</Text>
      </Pressable>
      <View style={s.card}>
        <Text style={s.cardTitle}>Yakında: Seyahat cüzdanı</Text>
        <Text style={s.p}>Tüm rezervasyonlar, eSIM QR kodları, biniş kartları ve NEF Miles tek ekranda.</Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: C.ivory, padding: 20, gap: 12 },
  h1: { fontSize: 32, fontFamily: "Georgia", color: C.ink },
  p: { color: C.mute, fontSize: 15, lineHeight: 22 },
  input: { backgroundColor: C.white, borderRadius: 14, padding: 14, fontSize: 15, borderWidth: 1, borderColor: "#0000001A", color: C.ink },
  btn: { backgroundColor: C.ink, borderRadius: 999, padding: 14, alignItems: "center" },
  btnText: { color: C.ivory, fontWeight: "700" },
  card: { backgroundColor: C.sand, borderRadius: 20, padding: 16, marginTop: 12, gap: 6 },
  cardTitle: { fontWeight: "700", color: C.ink },
});
