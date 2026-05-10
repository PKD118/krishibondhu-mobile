import { ScrollView, View } from "react-native";
import {
  Wheat,
  Carrot,
  Apple,
  Fish,
  Milk,
  Flame,
  Bird,
  Sprout,
  Grid3X3,
  type LucideIcon,
} from "lucide-react-native";
import { Pill } from "@/components/ui/Pill";
import { CATEGORIES } from "@/lib/data/categories";
import type { ProductCategory } from "@/types/product";
import { useLocaleStore, t } from "@/lib/i18n";
import { colors } from "@/design/tokens";

const ICON_MAP: Record<string, LucideIcon> = {
  Wheat,
  Carrot,
  Apple,
  Fish,
  Milk,
  Flame,
  Bird,
  Sprout,
};

export interface TCategoryChips {
  value: ProductCategory | "all";
  onChange: (next: ProductCategory | "all") => void;
}

export function CategoryChips({ value, onChange }: TCategoryChips) {
  const locale = useLocaleStore((s) => s.locale);
  const items: Array<{ code: ProductCategory | "all"; label: string; icon: LucideIcon }> = [
    { code: "all", label: t("buyer.categoryAll"), icon: Grid3X3 },
    ...CATEGORIES.map((c) => ({
      code: c.code,
      label: locale === "bn" ? c.bn : c.en,
      icon: ICON_MAP[c.icon] ?? Grid3X3,
    })),
  ];
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="px-4"
      contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
    >
      {items.map((it) => {
        const active = it.code === value;
        const Icon = it.icon;
        return (
          <Pill
            key={it.code}
            label={it.label}
            active={active}
            onPress={() => onChange(it.code)}
            leadingIcon={
              <Icon size={14} color={active ? colors.paper : colors.forest70} strokeWidth={2.4} />
            }
          />
        );
      })}
      <View className="w-1" />
    </ScrollView>
  );
}
