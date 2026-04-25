import { Pressable, ScrollView, View } from "react-native";
import { ChevronLeft } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { AuthForm } from "@/components/features/AuthForm";
import { colors } from "@/design/tokens";
import { t } from "@/lib/i18n";

export interface AuthScreenProps {
  onSuccess: () => void;
  onSwitch: () => void; // login ↔ signup
  onBack: () => void;
}

export function BuyerLoginScreen({ onSuccess, onSwitch, onBack }: AuthScreenProps) {
  return (
    <Screen>
      <View className="flex-row items-center justify-between px-5 pt-2">
        <Pressable onPress={onBack} accessibilityRole="button" className="-ml-2 p-2">
          <ChevronLeft size={22} color={colors.forest} />
        </Pressable>
        <Wordmark size="sm" />
        <LanguageToggle />
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled">
        <View className="gap-1">
          <Display className="text-harvest" style={{ fontSize: 28 }}>
            {t("auth.loginTitle")}
          </Display>
          <Text className="text-sm text-forest-70">{t("role.buyer.body")}</Text>
        </View>
        <AuthForm role="buyer" mode="login" onSuccess={onSuccess} />
        <Pressable onPress={onSwitch} accessibilityRole="button" className="self-center pt-1">
          <Text weight="semibold" className="text-sm text-harvest">
            {t("auth.noAccount")} {t("auth.signupCta")}
          </Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}
