import { ActivityIndicator, View } from "react-native";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  CloudFog,
  Cloudy,
  CloudSnow,
  CloudLightning,
  type LucideIcon,
} from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";
import { useDistrictWeather } from "@/lib/queries/weather";
import { useLocaleStore, t } from "@/lib/i18n";
import { colors } from "@/design/tokens";
import { districtLabel } from "@/lib/data/districts";
import { format } from "date-fns";
import { bn as bnLocale } from "date-fns/locale";

const ICON_MAP: Record<string, LucideIcon> = {
  "01": Sun,
  "02": Cloud,
  "03": Cloudy,
  "04": Cloudy,
  "09": CloudDrizzle,
  "10": CloudRain,
  "11": CloudLightning,
  "13": CloudSnow,
  "50": CloudFog,
};

function pickIcon(code: string): LucideIcon {
  return ICON_MAP[code.slice(0, 2)] ?? Sun;
}

export function WeatherWidget({ districtCode }: { districtCode: string }) {
  const locale = useLocaleStore((s) => s.locale);
  const { data, isLoading, error } = useDistrictWeather(districtCode, locale);

  if (isLoading) {
    return (
      <Card className="flex-row items-center gap-3">
        <ActivityIndicator color={colors.harvest} />
        <Text className="text-sm text-forest-70">{t("common.loading")}</Text>
      </Card>
    );
  }
  if (error || !data) {
    return null; // weather is non-critical
  }

  const Icon = pickIcon(data.current.iconCode);
  return (
    <Card>
      <View className="flex-row items-start justify-between">
        <View className="flex-1">
          <Text weight="medium" className="text-xs uppercase tracking-wider text-forest-40">
            {t("weather.title")}
          </Text>
          <Text weight="semibold" className="mt-0.5 text-sm text-forest-70">
            {districtLabel(districtCode, locale)}
          </Text>
          <View className="mt-2 flex-row items-end gap-1.5">
            <Text weight="bold" forceLatin className="text-3xl text-forest">
              {data.current.temp}°
            </Text>
            <Text weight="medium" className="mb-1 text-sm text-forest-70 capitalize">
              {data.current.description}
            </Text>
          </View>
          <View className="mt-1 flex-row gap-3">
            <Text className="text-xs text-forest-70">
              {t("weather.feelsLike")} {data.current.feelsLike}°
            </Text>
            <Text className="text-xs text-forest-70">
              {t("weather.humidity")} {data.current.humidity}%
            </Text>
          </View>
        </View>
        <View className="h-14 w-14 items-center justify-center rounded-full bg-amber/20">
          <Icon size={28} color={colors.harvest} strokeWidth={2.2} />
        </View>
      </View>
      {data.forecast.length > 0 ? (
        <View className="mt-3 flex-row gap-2 border-t border-hairline pt-3">
          {data.forecast.map((d) => {
            const FcIcon = pickIcon(d.iconCode);
            const dateStr =
              locale === "bn"
                ? format(new Date(d.ts), "E", { locale: bnLocale })
                : format(new Date(d.ts), "EEE");
            return (
              <View key={d.ts} className="flex-1 items-center gap-1">
                <Text weight="medium" className="text-xs text-forest-70">{dateStr}</Text>
                <FcIcon size={20} color={colors.harvest} strokeWidth={2.2} />
                <View className="flex-row gap-1">
                  <Text weight="semibold" forceLatin className="text-xs text-forest">{d.tempMax}°</Text>
                  <Text forceLatin className="text-xs text-forest-40">{d.tempMin}°</Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}
