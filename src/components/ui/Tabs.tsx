import { useMemo } from "react";
import { Pressable, View } from "react-native";
import { MotiView } from "moti";
import { Text } from "./Text";

export interface TabItem<T extends string> {
  value: T;
  label: string;
}

export interface TTabs<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (next: T) => void;
  className?: string;
}

export function Tabs<T extends string>({ items, value, onChange, className = "" }: TTabs<T>) {
  const activeIndex = useMemo(() => items.findIndex((i) => i.value === value), [items, value]);
  return (
    <View
      className={`relative flex-row rounded-pill border border-hairline bg-paper-shade/60 p-1 ${className}`}
    >
      {items.map((it, idx) => {
        const isActive = idx === activeIndex;
        return (
          <Pressable
            key={it.value}
            onPress={() => onChange(it.value)}
            className="flex-1"
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <MotiView
              animate={{
                backgroundColor: isActive ? "#2D6A4F" : "rgba(0,0,0,0)",
              }}
              transition={{ type: "timing", duration: 180 }}
              className="items-center justify-center rounded-pill px-4 py-2"
            >
              <Text
                weight={isActive ? "semibold" : "medium"}
                className={`text-sm ${isActive ? "text-paper" : "text-forest-70"}`}
              >
                {it.label}
              </Text>
            </MotiView>
          </Pressable>
        );
      })}
    </View>
  );
}
