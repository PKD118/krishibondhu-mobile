import { Pressable, View } from "react-native";
import { ShoppingBasket, Tractor, ShieldCheck, ChevronRight } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Card } from "@/components/ui/Card";
import { Display, Text } from "@/components/ui/Text";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { colors } from "@/design/tokens";
import { t } from "@/lib/i18n";
import type { UserRole } from "@/types/user";

interface RoleDef {
  role: UserRole;
  Icon: typeof ShoppingBasket;
  tone: "amber" | "harvest" | "clay";
}

const ROLES: RoleDef[] = [
  { role: "buyer",  Icon: ShoppingBasket, tone: "amber" },
  { role: "seller", Icon: Tractor,        tone: "harvest" },
  { role: "admin",  Icon: ShieldCheck,    tone: "clay" },
];

const TONE_BG: Record<RoleDef["tone"], string> = {
  amber: "bg-amber/25",
  harvest: "bg-harvest/15",
  clay: "bg-clay/20",
};
const TONE_ICON: Record<RoleDef["tone"], string> = {
  amber: colors.amber,
  harvest: colors.harvest,
  clay: colors.clay,
};

export function RoleSelectScreen({ onPick }: { onPick: (role: UserRole) => void }) {
  return (
    <Screen>
      <View className="flex-row items-center justify-between px-5 pt-2">
        <Wordmark size="sm" />
        <LanguageToggle />
      </View>
      <View className="flex-1 px-6 pt-6">
        <Display
          className="text-harvest"
          style={{ fontSize: 28, lineHeight: 34 }}
        >
          {t("role.title")}
        </Display>
        <Text className="mt-2 text-base text-forest-70" style={{ lineHeight: 24 }}>
          {t("app.tagline")}
        </Text>

        <View className="mt-6 gap-3">
          {ROLES.map(({ role, Icon, tone }) => (
            <Pressable
              key={role}
              onPress={() => onPick(role)}
              accessibilityRole="button"
              accessibilityLabel={t(`role.${role}.title`)}
            >
              <Card className="flex-row items-center gap-4">
                <View className={`h-14 w-14 items-center justify-center rounded-2xl ${TONE_BG[tone]}`}>
                  <Icon size={26} color={TONE_ICON[tone]} strokeWidth={2.2} />
                </View>
                <View className="flex-1">
                  <Text weight="semibold" className="text-base text-forest">
                    {t(`role.${role}.title`)}
                  </Text>
                  <Text className="mt-0.5 text-xs text-forest-70" numberOfLines={2}>
                    {t(`role.${role}.body`)}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.forest40} />
              </Card>
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}
