/**
 * District picker — bottom-sheet style modal with search.
 * Used in signup, place-order, profile.
 */
import { useMemo, useState } from "react";
import { Modal, Pressable, ScrollView, TextInput, View } from "react-native";
import { Search, X, Check } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { colors } from "@/design/tokens";
import { DISTRICTS, districtLabel } from "@/lib/data/districts";
import { useLocaleStore, t } from "@/lib/i18n";

export interface TDistrictPicker {
  value: string;
  onChange: (code: string) => void;
  label?: string;
  error?: string;
  placeholder?: string;
}

export function DistrictPicker({
  value,
  onChange,
  label,
  error,
  placeholder,
}: TDistrictPicker) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const locale = useLocaleStore((s) => s.locale);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return DISTRICTS;
    return DISTRICTS.filter(
      (d) =>
        d.bn.toLowerCase().includes(needle) ||
        d.en.toLowerCase().includes(needle) ||
        d.code.toLowerCase().includes(needle)
    );
  }, [search]);

  const selectedLabel = value ? districtLabel(value, locale) : "";

  return (
    <View>
      {label ? (
        <Text weight="medium" className="mb-1.5 text-sm text-forest-70">{label}</Text>
      ) : null}
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        className={`flex-row items-center justify-between rounded-xl border px-4 ${
          error ? "border-destructive bg-paper" : "border-hairline bg-paper-shade/40"
        }`}
        style={{ minHeight: 52 }}
      >
        <Text
          className={`text-base ${selectedLabel ? "text-forest" : "text-forest-40"}`}
          weight={selectedLabel ? "medium" : "regular"}
        >
          {selectedLabel || placeholder || t("auth.districtPlaceholder")}
        </Text>
        <Search size={18} color={colors.forest70} />
      </Pressable>
      {error ? <Text className="mt-1 text-xs text-destructive">{error}</Text> : null}

      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <Pressable
          className="flex-1 bg-forest/40"
          onPress={() => setOpen(false)}
          accessibilityRole="button"
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            className="mt-auto rounded-t-3xl bg-paper px-5 pb-8 pt-5"
            style={{ maxHeight: "80%" }}
          >
            <View className="mb-4 flex-row items-center justify-between">
              <Text weight="semibold" className="text-lg text-forest">
                {t("auth.districtPlaceholder")}
              </Text>
              <Pressable onPress={() => setOpen(false)} className="-mr-2 p-2">
                <X size={20} color={colors.forest70} />
              </Pressable>
            </View>
            <Input
              placeholder={t("common.search")}
              value={search}
              onChangeText={setSearch}
              leadingIcon={<Search size={18} color={colors.forest70} />}
              autoFocus={false}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <ScrollView className="mt-3" keyboardShouldPersistTaps="handled">
              {filtered.map((d) => {
                const active = d.code === value;
                return (
                  <Pressable
                    key={d.code}
                    onPress={() => {
                      onChange(d.code);
                      setSearch("");
                      setOpen(false);
                    }}
                    className={`flex-row items-center justify-between rounded-xl px-4 py-3 ${
                      active ? "bg-harvest/10" : ""
                    }`}
                  >
                    <View>
                      <Text weight={active ? "semibold" : "medium"} className="text-base text-forest">
                        {locale === "bn" ? d.bn : d.en}
                      </Text>
                      <Text className="text-xs text-forest-40">
                        {locale === "bn" ? d.en : d.bn}
                      </Text>
                    </View>
                    {active ? <Check size={18} color={colors.harvest} /> : null}
                  </Pressable>
                );
              })}
              <View style={{ height: 24 }} />
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
