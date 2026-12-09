import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { C } from "@/lib/theme";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerStyle: { backgroundColor: C.ink }, headerTintColor: C.ivory, contentStyle: { backgroundColor: C.ivory } }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="destination/[slug]" options={{ title: "" }} />
      </Stack>
    </>
  );
}
