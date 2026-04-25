import { forwardRef, useState } from "react";
import { TextInput, View, type TextInputProps } from "react-native";
import { Text } from "./Text";
import { colors } from "@/design/tokens";

export interface TInput extends TextInputProps {
  label?: string;
  error?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<TextInput, TInput>(function Input(
  {
    label,
    error,
    leadingIcon,
    trailingIcon,
    containerClassName = "",
    style,
    onFocus,
    onBlur,
    ...rest
  },
  ref
) {
  const [focused, setFocused] = useState(false);
  return (
    <View className={`gap-1.5 ${containerClassName}`}>
      {label ? (
        <Text weight="medium" className="text-sm text-forest-70">
          {label}
        </Text>
      ) : null}
      <View
        className={`flex-row items-center rounded-xl border px-4 ${
          error
            ? "border-destructive bg-paper"
            : focused
              ? "border-harvest bg-paper"
              : "border-hairline bg-paper-shade/40"
        }`}
        style={{ minHeight: 52 }}
      >
        {leadingIcon ? <View className="mr-2">{leadingIcon}</View> : null}
        <TextInput
          ref={ref}
          placeholderTextColor={colors.forest40}
          selectionColor={colors.harvest}
          className="flex-1 text-base text-forest"
          style={[{ fontFamily: "JakartaSans", paddingVertical: 12 }, style]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {trailingIcon ? <View className="ml-2">{trailingIcon}</View> : null}
      </View>
      {error ? (
        <Text className="text-xs text-destructive">{error}</Text>
      ) : null}
    </View>
  );
});
