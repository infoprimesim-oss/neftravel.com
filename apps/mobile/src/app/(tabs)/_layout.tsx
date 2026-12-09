import { Tabs } from "expo-router/tabs";
import { Text, type ColorValue } from "react-native";
import { C } from "@/lib/theme";

const icon = (g: string) => ({ color }: { color: ColorValue }) => <Text style={{ color, fontSize: 18 }}>{g}</Text>;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: C.ink },
        headerTintColor: C.ivory,
        tabBarStyle: { backgroundColor: C.ink, borderTopColor: C.ink2 },
        tabBarActiveTintColor: C.gold,
        tabBarInactiveTintColor: "#8A93A6",
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Keşfet", headerShown: false, tabBarIcon: icon("◎") }} />
      <Tabs.Screen name="plan" options={{ title: "AI Planla", tabBarIcon: icon("✦") }} />
      <Tabs.Screen name="trips" options={{ title: "Seyahatlerim", tabBarIcon: icon("✈") }} />
      <Tabs.Screen name="account" options={{ title: "Hesap", tabBarIcon: icon("☰") }} />
    </Tabs>
  );
}
