import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator, Platform, Pressable, ScrollView, StatusBar as RNStatusBar,
  StyleSheet, Switch, Text, View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  ADVICE, CITY, PROFILES, bestAndWorst, category, getData, predictSlots,
} from "./aqiData";

const BG = "#F6F4EF", INK = "#1B2A2F", MUTED = "#5B6B70", TEAL = "#0F6B5C";

const Card = ({ children, style }) => <View style={[s.card, style]}>{children}</View>;

function Today({ data, onRefresh }) {
  const c = category(data.aqi);
  const { worst } = bestAndWorst(predictSlots(data));
  return (
    <ScrollView contentContainerStyle={s.page}>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.muted}>{data.live ? "Live data" : "Offline sample data"}</Text>
          <Text style={s.h2}>{CITY}</Text>
        </View>
        <Pressable onPress={onRefresh} style={s.iconBtn} accessibilityLabel="Refresh">
          <Text style={{ fontSize: 22 }}>🔄</Text>
        </Pressable>
      </View>
      <View style={[s.hero, { backgroundColor: c.bg }]}>
        <Text style={[s.heroSmall, { color: c.fg }]}>Air Quality Index</Text>
        <Text style={[s.heroNum, { color: c.fg }]}>{data.aqi}</Text>
        <Text style={[s.heroLabel, { color: c.fg }]}>{c.label}</Text>
      </View>
      <View style={s.row}>
        <Card style={{ flex: 1 }}>
          <Text style={s.muted}>PM2.5</Text>
          <Text style={s.stat}>{Math.round(data.pm25)} µg/m³</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={s.muted}>PM10</Text>
          <Text style={s.stat}>{Math.round(data.pm10)} µg/m³</Text>
        </Card>
      </View>
      <Card style={{ backgroundColor: TEAL }}>
        <Text style={[s.tip, { color: "#fff" }]}>Peak expected around {worst.hour}</Text>
        <Text style={{ color: "#fff", fontSize: 13, marginTop: 4 }}>
          AQI may reach {worst.value}. Plan outdoor activity for a cleaner time.
        </Text>
      </Card>
    </ScrollView>
  );
}

function Forecast({ data }) {
  const slots = predictSlots(data);
  const peak = Math.max(...slots.map((x) => x.value), 1);
  const { best, worst } = bestAndWorst(slots);
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.h1}>AQI Forecast</Text>
      <Card>
        <Text style={s.tip}>Predicted AQI, every 3 hours</Text>
        <View style={s.bars}>
          {slots.map((x) => (
            <View key={x.hour} style={s.barCol}>
              <Text style={s.barVal}>{x.value}</Text>
              <View style={{ width: 20, height: Math.max(8, (130 * x.value) / peak),
                backgroundColor: category(x.value).bg, borderRadius: 6 }} />
              <Text style={s.barHour}>{x.hour}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Card>
        <Text style={s.muted}>Best time to go outside</Text>
        <Text style={s.big}>{best.hour}</Text>
        <Text style={s.muted}>Lowest expected AQI: {best.value}</Text>
      </Card>
      <Card>
        <Text style={s.muted}>Worst time</Text>
        <Text style={s.big}>{worst.hour}</Text>
        <Text style={s.muted}>Peak expected AQI: {worst.value}</Text>
      </Card>
    </ScrollView>
  );
}

function Health({ data, profile, setProfile, alertOn, setAlertOn }) {
  return (
    <ScrollView contentContainerStyle={s.page}>
      <Text style={s.muted}>Based on today's AQI: {data.aqi}</Text>
      <Text style={s.h1}>Health Advice</Text>
      <View style={[s.row, { flexWrap: "wrap" }]}>
        {PROFILES.map((p) => (
          <Pressable key={p} onPress={() => setProfile(p)}
            style={[s.chip, profile === p && { backgroundColor: TEAL }]}>
            <Text style={[s.chipText, profile === p && { color: "#fff" }]}>{p}</Text>
          </Pressable>
        ))}
      </View>
      <Card>
        {ADVICE[profile].map((t, i) => (
          <View key={t} style={[s.row, { alignItems: "flex-start", marginTop: i ? 14 : 0 }]}>
            <Text style={{ color: TEAL, fontWeight: "700" }}>{i + 1}.</Text>
            <Text style={{ flex: 1, color: INK, fontSize: 14, lineHeight: 20 }}>{t}</Text>
          </View>
        ))}
      </Card>
      <Card>
        <View style={s.row}>
          <Text style={[s.tip, { flex: 1, marginBottom: 0 }]}>Alert me when AQI is high</Text>
          <Switch value={alertOn} onValueChange={setAlertOn} trackColor={{ true: TEAL }} />
        </View>
      </Card>
    </ScrollView>
  );
}

const TABS = [
  { key: "today", label: "Today", icon: "🏠" },
  { key: "forecast", label: "Forecast", icon: "📊" },
  { key: "health", label: "Health", icon: "❤️" },
];

export default function App() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("today");
  const [profile, setProfile] = useState("General");
  const [alertOn, setAlertOn] = useState(true);

  const load = useCallback(async () => { setData(await getData()); }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <View style={s.root}>
      <StatusBar style="dark" />
      {!data ? (
        <View style={s.center}><ActivityIndicator size="large" color={TEAL} /></View>
      ) : tab === "today" ? (
        <Today data={data} onRefresh={load} />
      ) : tab === "forecast" ? (
        <Forecast data={data} />
      ) : (
        <Health data={data} profile={profile} setProfile={setProfile}
          alertOn={alertOn} setAlertOn={setAlertOn} />
      )}
      <View style={s.nav}>
        {TABS.map((t) => (
          <Pressable key={t.key} style={s.navBtn} onPress={() => setTab(t.key)}>
            <Text style={{ fontSize: 22, opacity: tab === t.key ? 1 : 0.55 }}>{t.icon}</Text>
            <Text style={[s.navText, { color: tab === t.key ? TEAL : MUTED }]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const top = Platform.OS === "android" ? (RNStatusBar.currentHeight || 24) + 12 : 56;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: BG },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },
  page: { padding: 20, paddingTop: top, gap: 16 },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  card: { backgroundColor: "#fff", borderRadius: 20, padding: 16 },
  muted: { color: MUTED, fontSize: 13 },
  h1: { color: INK, fontSize: 24, fontWeight: "700" },
  h2: { color: INK, fontSize: 22, fontWeight: "700" },
  stat: { color: INK, fontSize: 20, fontWeight: "700", marginTop: 2 },
  big: { color: INK, fontSize: 22, fontWeight: "700", marginVertical: 2 },
  tip: { color: INK, fontSize: 15, fontWeight: "600", marginBottom: 8 },
  iconBtn: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  hero: { borderRadius: 20, padding: 24, alignItems: "center" },
  heroSmall: { fontSize: 13, fontWeight: "600" },
  heroNum: { fontSize: 80, fontWeight: "700", lineHeight: 90 },
  heroLabel: { fontSize: 18, fontWeight: "700", textAlign: "center" },
  bars: { flexDirection: "row", alignItems: "flex-end", height: 190, gap: 2 },
  barCol: { flex: 1, height: 190, alignItems: "center", justifyContent: "flex-end", gap: 4 },
  barVal: { fontSize: 12, fontWeight: "600", color: INK },
  barHour: { fontSize: 10, color: MUTED },
  chip: { backgroundColor: "#fff", borderRadius: 999, paddingHorizontal: 16, paddingVertical: 12 },
  chipText: { fontSize: 13, fontWeight: "600", color: INK },
  nav: { flexDirection: "row", backgroundColor: "#fff", paddingBottom: 14, paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#E4E0D6" },
  navBtn: { flex: 1, minHeight: 48, alignItems: "center", justifyContent: "center", gap: 2 },
  navText: { fontSize: 12, fontWeight: "600" },
});
