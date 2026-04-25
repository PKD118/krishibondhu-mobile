import { useEffect } from "react";
import { Pressable, View } from "react-native";
import { MotiView } from "moti";
import { Text } from "@/components/ui/Text";
import { useLocaleStore, type AppLocale } from "@/lib/i18n";

export function LanguageToggle() {
  const { locale, setLocale, hydrate } = useLocaleStore();
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  const Item = ({ value, label }: { value: AppLocale; label: string }) => {
    const active = locale === value;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: active }}
        onPress={() => setLocale(value)}
        className="flex-1"
      >
        <MotiView
          animate={{ backgroundColor: active ? "#2D6A4F" : "rgba(0,0,0,0)" }}
          transition={{ type: "timing", duration: 180 }}
          className="items-center justify-center rounded-pill px-3 py-1.5"
        >
          <Text
            weight={active ? "semibold" : "medium"}
            className={`text-xs ${active ? "text-paper" : "text-forest-70"}`}
          >
            {label}
          </Text>
        </MotiView>
      </Pressable>
    );
  };

  return (
    <View className="flex-row rounded-pill border border-hairline bg-paper-shade/60 p-1" style={{ minWidth: 110 }}>
      <Item value="bn" label="বাংলা" />
      <Item value="en" label="EN" />
    </View>
  );
}
