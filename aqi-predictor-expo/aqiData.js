// Data + prediction layer. Keep it separate from the UI so you can plug in your own ML model.
export const CITY = "Pune, Maharashtra";
const LAT = 18.5204;
const LON = 73.8567;

// Optional: address of your Python (FastAPI) model server, e.g. "http://192.168.1.5:8000".
// It must answer GET /forecast with {"hours": ["13:00", ...], "values": [142, 138, ...]}.
// Leave empty to use the free API's own forecast as a placeholder.
export const ML_API_URL = "";

const URL =
  "https://air-quality-api.open-meteo.com/v1/air-quality" +
  `?latitude=${LAT}&longitude=${LON}` +
  "&current=us_aqi,pm2_5,pm10&hourly=us_aqi&timezone=Asia%2FKolkata&forecast_days=2";

// US AQI bands (what the free API returns). Swap for CPCB bands if your guide wants them.
const BANDS = [
  [50, "Good", "#7BB661", "#1B2A2F"],
  [100, "Moderate", "#F2C14E", "#1B2A2F"],
  [150, "Unhealthy for sensitive groups", "#E8A33D", "#1B2A2F"],
  [200, "Unhealthy", "#D9622B", "#FFFFFF"],
  [300, "Very unhealthy", "#8E3B8F", "#FFFFFF"],
  [100000, "Hazardous", "#7A1F2B", "#FFFFFF"],
];

export function category(aqi) {
  const b = BANDS.find((x) => aqi <= x[0]) || BANDS[BANDS.length - 1];
  return { label: b[1], bg: b[2], fg: b[3] };
}

// Shown when the phone is offline so the app never crashes during a demo.
export const SAMPLE = {
  aqi: 142, pm25: 68, pm10: 112, live: false,
  hours: Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`),
  values: [142, 138, 132, 128, 124, 120, 118, 122, 130, 140, 150, 160,
           168, 172, 170, 164, 158, 154, 150, 148, 146, 144, 143, 142],
};

const withTimeout = (p, ms = 10000) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

export async function getData() {
  try {
    const res = await withTimeout(fetch(URL));
    const j = await res.json();
    const times = j.hourly.time;
    const nowHour = j.current.time.slice(0, 13) + ":00"; // e.g. 2026-12-15T10:00
    let start = times.indexOf(nowHour);
    if (start < 0) start = 0;
    const data = {
      aqi: Math.round(j.current.us_aqi),
      pm25: j.current.pm2_5,
      pm10: j.current.pm10,
      hours: times.slice(start, start + 24).map((t) => t.slice(11, 16)),
      values: j.hourly.us_aqi.slice(start, start + 24).map((v) => v ?? 0),
      live: true,
    };
    // Your ML part: if a model server is configured, use its forecast instead.
    if (ML_API_URL) {
      try {
        const m = await (await withTimeout(fetch(`${ML_API_URL}/forecast`))).json();
        if (m.values?.length) { data.values = m.values; data.hours = m.hours; }
      } catch (e) { /* keep the API forecast */ }
    }
    return data;
  } catch (e) {
    return SAMPLE;
  }
}

// Forecast every `step` hours (8 bars by default).
export function predictSlots(data, step = 3, count = 8) {
  const out = [];
  for (let i = 0; i < step * count; i += step) {
    if (i < data.values.length) out.push({ hour: data.hours[i], value: data.values[i] });
  }
  return out;
}

export function bestAndWorst(slots) {
  const best = slots.reduce((a, b) => (b.value < a.value ? b : a));
  const worst = slots.reduce((a, b) => (b.value > a.value ? b : a));
  return { best, worst };
}

export const PROFILES = ["General", "Asthma", "Elderly", "Children"];

export const ADVICE = {
  General: [
    "Wear an N95 mask if you will be outside for more than 30 minutes.",
    "Avoid jogging or cycling when the AQI is at its highest.",
    "Keep windows closed during peak hours.",
    "Drink water regularly and wash your face after being outdoors.",
  ],
  Asthma: [
    "Keep your inhaler with you whenever you go out.",
    "Skip outdoor exercise when the AQI is above 100.",
    "Use an air purifier indoors if you have one.",
    "See a doctor if you notice wheezing or chest tightness.",
  ],
  Elderly: [
    "Stay indoors during the worst hours of the day.",
    "Avoid walks in traffic-heavy areas.",
    "Wear an N95 mask if you must go out.",
    "Contact a doctor if you feel breathless or dizzy.",
  ],
  Children: [
    "Keep outdoor play short when the AQI is above 100.",
    "Prefer indoor activities on high-pollution days.",
    "Make sure children wear a well-fitted mask outside.",
    "Check the forecast before school sports or trips.",
  ],
};
