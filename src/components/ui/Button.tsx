import { ActivityIndicator, Pressable, View, type PressableProps } from "react-native";
import * as Haptics from "expo-haptics";
import { MotiView } from "moti";
import { Text } from "./Text";
import { colors } from "@/design/tokens";

type Variant = "primary" | "secondary" | "ghost" | "destructive";
type Size = "md" | "lg";

export interface TButton extends Omit<PressableProps, "children"> {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  className?: string;
}

const VARIANT_BG: Record<Variant, string> = {
  primary: "bg-amber",
  secondary: "bg-paper-shade",
  ghost: "bg-transparent",
  destructive: "bg-destructive",
};

const VARIANT_TEXT: Record<Variant, string> = {
  primary: "text-forest",
  secondary: "text-forest",
  ghost: "text-harvest",
  destructive: "text-paper",
};

const VARIANT_BORDER: Record<Variant, string> = {
  primary: "border-transparent",
  secondary: "border-hairline",
  ghost: "border-transparent",
  destructive: "border-transparent",
};

const SIZE_PADDING: Record<Size, string> = {
  md: "px-5 py-3",
  lg: "px-6 py-4",
};

export function Button({
  label,
  variant = "primary",
  size = "lg",
  loading = false,
  disabled,
  fullWidth = true,
  leadingIcon,
  trailingIcon,
  className = "",
  onPress,
  ...rest
}: TButton) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={(e) => {
        if (!isDisabled) {
          Haptics.selectionAsync().catch(() => {});
        }
        onPress?.(e);
      }}
      className={`${fullWidth ? "w-full" : "self-start"} ${className}`}
      {...rest}
    >
      {({ pressed }) => (
        <MotiView
          animate={{ scale: pressed && !isDisabled ? 0.98 : 1 }}
          transition={{ type: "timing", duration: 120 }}
          className={`flex-row items-center justify-center rounded-pill border ${VARIANT_BG[variant]} ${VARIANT_BORDER[variant]} ${SIZE_PADDING[size]} ${isDisabled ? "opacity-50" : ""}`}
        >
          {loading ? (
            <ActivityIndicator color={variant === "primary" ? colors.forest : colors.harvest} />
          ) : (
            <View className="flex-row items-center justify-center gap-2">
              {leadingIcon ? <View>{leadingIcon}</View> : null}
              <Text weight="semibold" className={`text-base ${VARIANT_TEXT[variant]}`}>
                {label}
              </Text>
              {trailingIcon ? <View>{trailingIcon}</View> : null}
            </View>
          )}
        </MotiView>
      )}
    </Pressable>
  );
}
