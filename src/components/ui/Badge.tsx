import { View } from "react-native";
import { Text } from "./Text";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "destructive";

export interface TBadge {
  label: string;
  tone?: BadgeTone;
  className?: string;
}

const TONES: Record<BadgeTone, { bg: string; text: string }> = {
  neutral:     { bg: "bg-paper-shade", text: "text-forest-70" },
  info:        { bg: "bg-harvest/15", text: "text-harvest" },
  success:     { bg: "bg-lime/40", text: "text-forest" },
  warning:     { bg: "bg-amber/30", text: "text-forest" },
  destructive: { bg: "bg-destructive/15", text: "text-destructive" },
};

export function Badge({ label, tone = "neutral", className = "" }: TBadge) {
  const { bg, text } = TONES[tone];
  return (
    <View className={`self-start rounded-pill px-2.5 py-1 ${bg} ${className}`}>
      <Text weight="semibold" className={`text-xs ${text}`}>
        {label}
      </Text>
    </View>
  );
}
