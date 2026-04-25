/**
 * Pick + compress + base64 a set of product photos.
 *
 * Hard cap: 5 photos, each ≤ 150 KB after compression. Oversized images are
 * shown as an inline error with a hint to crop tighter.
 */
import { useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { Camera, Plus, X } from "lucide-react-native";
import { Text } from "@/components/ui/Text";
import { colors } from "@/design/tokens";
import {
  compressToBase64,
  ImageTooLargeError,
  MAX_IMAGES_PER_PRODUCT,
} from "@/lib/utils/image";
import { t } from "@/lib/i18n";

export interface TImageUploader {
  value: string[];
  onChange: (next: string[]) => void;
  /** Optional override of the cap. */
  max?: number;
}

export function ImageUploader({ value, onChange, max = MAX_IMAGES_PER_PRODUCT }: TImageUploader) {
  const [busy, setBusy] = useState(false);

  const remaining = max - value.length;

  async function pick() {
    if (remaining <= 0) {
      Alert.alert(
        t("common.error"),
        `${max} ${t("seller.form.images")}`
      );
      return;
    }
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t("common.error"), "Permission denied");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: remaining,
      quality: 1,
    });
    if (result.canceled) return;
    setBusy(true);
    const accepted: string[] = [];
    for (const asset of result.assets ?? []) {
      try {
        const { dataUri } = await compressToBase64(asset.uri);
        accepted.push(dataUri);
      } catch (err) {
        if (err instanceof ImageTooLargeError) {
          Alert.alert(
            t("common.error"),
            `Image too large after compression (${Math.round(err.byteLength / 1024)} KB). Try a tighter crop.`
          );
        } else {
          Alert.alert(t("common.error"), String(err));
        }
      }
    }
    if (accepted.length) onChange([...value, ...accepted]);
    setBusy(false);
  }

  function remove(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <View className="gap-2">
      <Text weight="medium" className="text-sm text-forest-70">
        {t("seller.form.images")}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
        {value.map((uri, idx) => (
          <View key={idx} className="relative">
            <View
              className="overflow-hidden rounded-xl"
              style={{ width: 96, height: 96, backgroundColor: "#F5EFDC" }}
            >
              <Image source={{ uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
            </View>
            <Pressable
              onPress={() => remove(idx)}
              className="absolute -right-1 -top-1 h-7 w-7 items-center justify-center rounded-full bg-destructive"
              accessibilityLabel={t("common.delete")}
            >
              <X size={14} color={colors.paper} />
            </Pressable>
          </View>
        ))}
        {remaining > 0 ? (
          <Pressable
            onPress={pick}
            disabled={busy}
            accessibilityRole="button"
            className="items-center justify-center rounded-xl border-2 border-dashed border-hairline bg-paper-shade/40"
            style={{ width: 96, height: 96, opacity: busy ? 0.6 : 1 }}
          >
            {busy ? (
              <Camera size={20} color={colors.harvest} />
            ) : (
              <>
                <Plus size={22} color={colors.harvest} />
                <Text className="mt-1 text-xs text-forest-70">{t("seller.form.addPhoto")}</Text>
              </>
            )}
          </Pressable>
        ) : null}
      </ScrollView>
      <Text className="text-xs text-forest-40">{t("seller.form.imagesHint")}</Text>
    </View>
  );
}
