import { View } from "react-native";
import { Text } from "./Text";
import { Sprout } from "lucide-react-native";
import { colors } from "@/design/tokens";

export interface TEmptyState {
  title: string;
  body?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function EmptyState({ title, body, icon, className = "" }: TEmptyState) {
  return (
    <View className={`items-center justify-center px-6 py-12 ${className}`}>
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-full bg-harvest/10">
        {icon ?? <Sprout size={28} color={colors.harvest} strokeWidth={2.2} />}
      </View>
      <Text weight="semibold" className="text-center text-base text-forest">
        {title}
      </Text>
      {body ? (
        <Text className="mt-1 text-center text-sm text-forest-70">{body}</Text>
      ) : null}
    </View>
  );
}
