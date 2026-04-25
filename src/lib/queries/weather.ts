/**
 * OpenWeatherMap — current + 3-day forecast for a district.
 *
 * Key is exposed via EXPO_PUBLIC_OWM_KEY → app.config.ts → expoConfig.extra.owmKey.
 * Cached 30 min per district (TanStack Query staleTime).
 */
import { useQuery } from "@tanstack/react-query";
import { getDistrict } from "@/lib/data/districts";

export interface WeatherCurrent {
  temp: number;
  feelsLike: number;
  humidity: number;
  windKmh: number;
  description: string;
  iconCode: string;
}

export interface WeatherDay {
  /** Forecast date in ms. */
  ts: number;
  tempMax: number;
  tempMin: number;
  description: string;
  iconCode: string;
}

export interface DistrictWeather {
  current: WeatherCurrent;
  forecast: WeatherDay[];
}

function getKey(): string | undefined {
  // EXPO_PUBLIC_* env vars are inlined at bundle time by Expo's CLI, so this
  // works without expo-constants. The `extra` field in app.config.ts is
  // documented but unused here — keep things simple.
  return process.env.EXPO_PUBLIC_OWM_KEY;
}

async function fetchWeather(districtCode: string, locale: "bn" | "en"): Promise<DistrictWeather | null> {
  const d = getDistrict(districtCode);
  const key = getKey();
  if (!d || !key) return null;

  const lang = locale === "bn" ? "bn" : "en";
  const baseParams = `lat=${d.lat}&lon=${d.lng}&units=metric&lang=${lang}&appid=${key}`;

  const [currentRes, forecastRes] = await Promise.all([
    fetch(`https://api.openweathermap.org/data/2.5/weather?${baseParams}`),
    fetch(`https://api.openweathermap.org/data/2.5/forecast?${baseParams}&cnt=24`),
  ]);

  if (!currentRes.ok || !forecastRes.ok) return null;

  const cur = await currentRes.json();
  const fc = await forecastRes.json();

  const current: WeatherCurrent = {
    temp: Math.round(cur.main?.temp ?? 0),
    feelsLike: Math.round(cur.main?.feels_like ?? 0),
    humidity: Math.round(cur.main?.humidity ?? 0),
    windKmh: Math.round((cur.wind?.speed ?? 0) * 3.6),
    description: String(cur.weather?.[0]?.description ?? ""),
    iconCode: String(cur.weather?.[0]?.icon ?? "01d"),
  };

  // Group 3-hour buckets into days, take min/max + the noon-bucket icon.
  const byDay = new Map<string, { tempMax: number; tempMin: number; entries: any[] }>();
  for (const item of fc.list ?? []) {
    const ts = item.dt * 1000;
    const dayKey = new Date(ts).toISOString().slice(0, 10);
    const existing = byDay.get(dayKey);
    const max = item.main?.temp_max ?? item.main?.temp ?? 0;
    const min = item.main?.temp_min ?? item.main?.temp ?? 0;
    if (existing) {
      existing.tempMax = Math.max(existing.tempMax, max);
      existing.tempMin = Math.min(existing.tempMin, min);
      existing.entries.push(item);
    } else {
      byDay.set(dayKey, { tempMax: max, tempMin: min, entries: [item] });
    }
  }
  const todayKey = new Date().toISOString().slice(0, 10);
  const forecast: WeatherDay[] = [...byDay.entries()]
    .filter(([k]) => k !== todayKey)
    .slice(0, 3)
    .map(([k, v]) => {
      const noon = v.entries.find((e: any) => new Date(e.dt * 1000).getHours() >= 12) ?? v.entries[0];
      return {
        ts: new Date(`${k}T12:00:00Z`).getTime(),
        tempMax: Math.round(v.tempMax),
        tempMin: Math.round(v.tempMin),
        description: String(noon?.weather?.[0]?.description ?? ""),
        iconCode: String(noon?.weather?.[0]?.icon ?? "01d"),
      };
    });

  return { current, forecast };
}

export function useDistrictWeather(districtCode: string | undefined, locale: "bn" | "en") {
  return useQuery({
    queryKey: ["weather", districtCode, locale],
    queryFn: () => (districtCode ? fetchWeather(districtCode, locale) : Promise.resolve(null)),
    enabled: !!districtCode,
    staleTime: 1000 * 60 * 30,
  });
}
