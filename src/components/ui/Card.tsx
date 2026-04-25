import { View, type ViewProps } from "react-native";
import { shadows } from "@/design/tokens";

export interface TCard extends ViewProps {
  className?: string;
  /** Apply elevated card shadow. Default: true. */
  shadow?: boolean;
}

export function Card({ className = "", shadow = true, style, children, ...rest }: TCard) {
  return (
    <View
      className={`rounded-card bg-paper p-4 ${className}`}
      style={[shadow ? shadows.card : undefined, style]}
      {...rest}
    >
      {children}
    </View>
  );
}
