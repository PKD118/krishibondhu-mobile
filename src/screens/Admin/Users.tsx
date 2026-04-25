/**
 * Admin Users — paginated list with client-side search.
 * Search matches displayName / phone / email substring.
 */
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, View } from "react-native";
import { ChevronRight, Search } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { useAllUsers } from "@/lib/queries/users";
import { useLocaleStore, t } from "@/lib/i18n";
import { districtLabel } from "@/lib/data/districts";
import { formatDate } from "@/lib/utils/format";
import { colors } from "@/design/tokens";
import type { AppUser } from "@/types/user";

export interface AdminUsersProps {
  onUserPress: (uid: string) => void;
}

const ROLE_TONE: Record<AppUser["role"], "info" | "success" | "warning"> = {
  buyer: "info",
  seller: "success",
  admin: "warning",
};

export function AdminUsersScreen({ onUserPress }: AdminUsersProps) {
  const { data, isLoading, refetch, isRefetching } = useAllUsers();
  const [search, setSearch] = useState("");
  const locale = useLocaleStore((s) => s.locale);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data;
    return data.filter((u) =>
      [u.displayName, u.phone, u.email]
        .filter(Boolean)
        .some((s) => String(s).toLowerCase().includes(q))
    );
  }, [data, search]);

  const isEmpty = !isLoading && filtered.length === 0;
  const emptyTitle = search
    ? t("admin.users.searchEmpty")
    : t("admin.users.empty");

  return (
    <Screen>
      <View className="px-5 pb-2 pt-2">
        <View className="flex-row items-center justify-between">
          <Wordmark size="sm" />
          <LanguageToggle />
        </View>
        <Display className="mt-3 text-harvest" style={{ fontSize: 26 }}>
          {t("admin.users.title")}
        </Display>
      </View>

      <View className="px-5 pb-2">
        <Input
          placeholder={t("admin.users.search")}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
          leadingIcon={<Search size={16} color={colors.forest70} />}
        />
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color={colors.harvest} />
        </View>
      ) : isEmpty ? (
        <View className="flex-1">
          <EmptyState title={emptyTitle} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(u) => u.uid}
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 24, gap: 10 }}
          onRefresh={refetch}
          refreshing={isRefetching}
          renderItem={({ item }) => (
            <Row user={item} onPress={() => onUserPress(item.uid)} locale={locale} />
          )}
        />
      )}
    </Screen>
  );
}

function Row({
  user,
  onPress,
  locale,
}: {
  user: AppUser;
  onPress: () => void;
  locale: "bn" | "en";
}) {
  const roleTone = ROLE_TONE[user.role] ?? "info";
  const roleLabel =
    user.role === "buyer"
      ? t("admin.users.roleBuyer")
      : user.role === "seller"
      ? t("admin.users.roleSeller")
      : t("admin.users.roleAdmin");
  const initial = user.displayName?.charAt(0)?.toUpperCase() || "?";

  return (
    <Pressable onPress={onPress} accessibilityRole="button">
      <Card className="flex-row items-center gap-3">
        <View
          className="h-12 w-12 items-center justify-center rounded-full bg-harvest/10"
          style={{ overflow: "hidden" }}
        >
          <Text weight="bold" forceLatin className="text-base text-harvest">
            {initial}
          </Text>
        </View>
        <View className="flex-1 gap-1">
          <Text weight="semibold" className="text-base text-forest" numberOfLines={1}>
            {user.displayName || (locale === "bn" ? "নাম নেই" : "No name")}
          </Text>
          <View className="flex-row items-center gap-2">
            <Badge label={roleLabel} tone={roleTone} />
            {user.district ? (
              <Text className="text-xs text-forest-70" numberOfLines={1}>
                {districtLabel(user.district, locale)}
              </Text>
            ) : null}
          </View>
          <Text forceLatin className="text-xs text-forest-40" numberOfLines={1}>
            {user.phone || user.email || "—"}
          </Text>
        </View>
        <View className="items-end gap-1">
          <Text className="text-[10px] uppercase tracking-wider text-forest-40">
            {t("profile.memberSince")}
          </Text>
          <Text forceLatin className="text-xs text-forest-70">
            {user.createdAt ? formatDate(user.createdAt, locale) : "—"}
          </Text>
          <ChevronRight size={16} color={colors.forest70} />
        </View>
      </Card>
    </Pressable>
  );
}
