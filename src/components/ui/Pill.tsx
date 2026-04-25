import { Pressable, View, type PressableProps } from "react-native";
import * as Haptics from "expo-haptics";
import { Text } from "./Text";

export interface TPill extends Omit<PressableProps, "children"> {
  label: string;
  active?: boolean;
  leadingIcon?: React.ReactNode;
  className?: string;
  size?: "sm" | "md";
}

export function Pill({
  label,
  active = false,
  leadingIcon,
  className = "",
  size = "md",
  onPress,
  ...rest
}: TPill) {
  const padding = size === "sm" ? "px-3 py-1.5" : "px-4 py-2";
  return (
    <Pressable
      onPress={(e) => {
        Haptics.selectionAsync().catch(() => {});
        onPress?.(e);
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      className={className}
      {...rest}
    >
      <View
        className={`flex-row items-center gap-1.5 rounded-pill border ${padding} ${
          active
            ? "border-transparent bg-harvest"
            : "border-hairline bg-paper-shade/60"
        }`}
      >
        {leadingIcon ? <View>{leadingIcon}</View> : null}
        <Text
          weight={active ? "semibold" : "medium"}
          className={`text-sm ${active ? "text-paper" : "text-forest-70"}`}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
