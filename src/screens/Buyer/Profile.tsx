import { Alert, ScrollView, View } from "react-native";
import { LogOut, MapPin, Phone, Mail, Calendar } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { Wordmark } from "@/components/features/Wordmark";
import { useAuth } from "@/lib/auth/hooks";
import { useLocaleStore, t } from "@/lib/i18n";
import { districtLabel } from "@/lib/data/districts";
import { formatDate } from "@/lib/utils/format";
import { colors } from "@/design/tokens";

export function BuyerProfileScreen() {
  const { appUser, signOut } = useAuth();
  const locale = useLocaleStore((s) => s.locale);
  if (!appUser) return null;

  function handleLogout() {
    Alert.alert(t("profile.logout"), t("profile.logoutConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("profile.logout"), style: "destructive", onPress: () => signOut() },
    ]);
  }

  return (
    <Screen>
      <View className="px-5 pb-2 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16, paddingTop: 12 }}>
        <View className="items-center pt-2">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-harvest/15">
            <Display className="text-harvest" style={{ fontSize: 28 }}>
              {appUser.displayName.charAt(0).toUpperCase()}
            </Display>
          </View>
          <Display className="mt-3 text-harvest" style={{ fontSize: 22 }}>
            {appUser.displayName}
          </Display>
          <Text className="mt-1 text-sm text-forest-70">{t(`admin.users.role${cap(appUser.role)}`)}</Text>
        </View>
        <Card className="gap-3">
          {appUser.phone ? (
            <Row icon={<Phone size={16} color={colors.harvest} />} label={t("profile.phone")} value={appUser.phone} />
          ) : null}
          {appUser.email ? (
            <Row icon={<Mail size={16} color={colors.harvest} />} label={t("profile.email")} value={appUser.email} />
          ) : null}
          <Row
            icon={<MapPin size={16} color={colors.harvest} />}
            label={t("profile.district")}
            value={districtLabel(appUser.district, locale)}
          />
          <Row
            icon={<Calendar size={16} color={colors.harvest} />}
            label={t("profile.memberSince")}
            value={formatDate(appUser.createdAt, locale)}
          />
        </Card>
        <Button
          label={t("profile.logout")}
          variant="secondary"
          leadingIcon={<LogOut size={16} color={colors.forest} />}
          onPress={handleLogout}
        />
      </ScrollView>
    </Screen>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-harvest/10">{icon}</View>
      <View className="flex-1">
        <Text className="text-xs text-forest-70 uppercase tracking-wide">{label}</Text>
        <Text weight="medium" className="text-base text-forest" numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
