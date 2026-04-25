import { View } from "react-native";
import { Card } from "@/components/ui/Card";
import { Text } from "@/components/ui/Text";

export interface TKpiCard {
  label: string;
  value: string;
  caption?: string;
  icon?: React.ReactNode;
  tone?: "harvest" | "amber" | "clay";
  className?: string;
}

const TONE: Record<NonNullable<TKpiCard["tone"]>, string> = {
  harvest: "bg-harvest/10",
  amber: "bg-amber/20",
  clay: "bg-clay/15",
};

export function KpiCard({ label, value, caption, icon, tone = "harvest", className = "" }: TKpiCard) {
  return (
    <Card className={`flex-1 gap-2 ${className}`}>
      <View className="flex-row items-center justify-between">
        <Text weight="medium" className="text-xs uppercase tracking-wider text-forest-40">
          {label}
        </Text>
        {icon ? (
          <View className={`h-8 w-8 items-center justify-center rounded-full ${TONE[tone]}`}>
            {icon}
          </View>
        ) : null}
      </View>
      <Text weight="bold" forceLatin className="text-2xl text-forest">
        {value}
      </Text>
      {caption ? (
        <Text className="text-xs text-forest-70">{caption}</Text>
      ) : null}
    </Card>
  );
}
