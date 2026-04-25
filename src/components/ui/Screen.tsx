import { View, type ViewProps } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";

export interface TScreen extends ViewProps {
  className?: string;
  edges?: Edge[];
  /** Background tone — defaults to paper. */
  bg?: "paper" | "harvest" | "paper-shade";
}

const BG: Record<NonNullable<TScreen["bg"]>, string> = {
  paper: "bg-paper",
  harvest: "bg-harvest",
  "paper-shade": "bg-paper-shade",
};

export function Screen({
  className = "",
  edges = ["top", "bottom"],
  bg = "paper",
  children,
  ...rest
}: TScreen) {
  return (
    <SafeAreaView className={`flex-1 ${BG[bg]}`} edges={edges}>
      <View className={`flex-1 ${className}`} {...rest}>
        {children}
      </View>
    </SafeAreaView>
  );
}
