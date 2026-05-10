import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { ImageUploader } from "@/components/features/ImageUploader";
import {
  productFormSchema,
  type ProductFormValues,
} from "@/lib/utils/validators";
import {
  useProduct,
  useCreateProduct,
  useUpdateProduct,
} from "@/lib/queries/products";
import { useAuth } from "@/lib/auth/hooks";
import { CATEGORIES, UNIT_LABELS } from "@/lib/data/categories";
import { useLocaleStore, t, tError } from "@/lib/i18n";
import { colors } from "@/design/tokens";
import type { ProductCategory, ProductUnit } from "@/types/product";

export interface SellerProductFormProps {
  productId?: string; // if set → edit
  onBack: () => void;
  onSaved: () => void;
}

const UNITS: ProductUnit[] = ["kg", "litre", "piece", "dozen", "bundle"];

/**
 * Parse a numeric string from a TextInput.
 * - Strips anything that isn't a digit or decimal point.
 * - Empty string → 0 (so the schema's `.positive()` / `.nonnegative()` fires the
 *   correct localized error instead of a "expected number" type error).
 */
function parseNumeric(s: string): number {
  const cleaned = s.replace(/[^\d.]/g, "");
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function SellerProductFormScreen({ productId, onBack, onSaved }: SellerProductFormProps) {
  const { appUser } = useAuth();
  const locale = useLocaleStore((s) => s.locale);
  const isEdit = !!productId;
  const existing = useProduct(productId);
  const create = useCreateProduct();
  const update = useUpdateProduct();
  const [images, setImages] = useState<string[]>([]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      nameBn: "",
      nameEn: "",
      descriptionBn: "",
      descriptionEn: "",
      category: "vegetables",
      pricePerUnit: 0,
      unit: "kg",
      quantityAvailable: 0,
    },
  });

  useEffect(() => {
    if (isEdit && existing.data) {
      reset({
        nameBn: existing.data.name.bn,
        nameEn: existing.data.name.en,
        descriptionBn: existing.data.description.bn,
        descriptionEn: existing.data.description.en,
        category: existing.data.category,
        pricePerUnit: existing.data.pricePerUnit,
        unit: existing.data.unit,
        quantityAvailable: existing.data.quantityAvailable,
      });
      setImages(existing.data.images);
    }
  }, [isEdit, existing.data, reset]);

  async function onSubmit(values: ProductFormValues) {
    if (!appUser) return;
    const base = {
      sellerId: appUser.uid,
      sellerName: appUser.displayName,
      sellerDistrict: appUser.district,
      name: { bn: values.nameBn, en: values.nameEn },
      description: { bn: values.descriptionBn, en: values.descriptionEn },
      category: values.category,
      pricePerUnit: Number(values.pricePerUnit),
      unit: values.unit,
      quantityAvailable: Number(values.quantityAvailable),
      images,
      status: (Number(values.quantityAvailable) > 0 ? "active" : "sold_out") as
        | "active"
        | "sold_out"
        | "draft",
    };
    try {
      if (isEdit && productId) {
        await update.mutateAsync({ id: productId, patch: base });
      } else {
        await create.mutateAsync(base);
      }
      onSaved();
    } catch (err) {
      Alert.alert(t("common.error"), String((err as Error)?.message ?? err));
    }
  }

  const submitting = create.isPending || update.isPending;

  return (
    <Screen edges={["top"]}>
      <View className="flex-row items-center gap-3 px-5 pb-2 pt-2">
        <Pressable onPress={onBack} accessibilityRole="button" className="-ml-2 p-2">
          <ChevronLeft size={22} color={colors.forest} />
        </Pressable>
        <Display className="flex-1 text-harvest" style={{ fontSize: 22 }}>
          {isEdit ? t("seller.form.editTitle") : t("seller.form.addTitle")}
        </Display>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <ImageUploader value={images} onChange={setImages} />

        <Card className="gap-3">
          <Controller
            control={control}
            name="nameBn"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={t("seller.form.nameBn")}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={tError(errors.nameBn?.message)}
              />
            )}
          />
          <Controller
            control={control}
            name="nameEn"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={t("seller.form.nameEn")}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="words"
                error={tError(errors.nameEn?.message)}
              />
            )}
          />
          <Controller
            control={control}
            name="descriptionBn"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={t("seller.form.descBn")}
                value={value ?? ""}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                style={{ paddingTop: 12, minHeight: 80 }}
                error={tError(errors.descriptionBn?.message)}
              />
            )}
          />
          <Controller
            control={control}
            name="descriptionEn"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={t("seller.form.descEn")}
                value={value ?? ""}
                onChangeText={onChange}
                onBlur={onBlur}
                multiline
                style={{ paddingTop: 12, minHeight: 80 }}
                error={tError(errors.descriptionEn?.message)}
              />
            )}
          />
        </Card>

        <Card className="gap-3">
          <Text weight="medium" className="text-sm text-forest-70">
            {t("seller.form.category")}
          </Text>
          <Controller
            control={control}
            name="category"
            render={({ field: { value, onChange } }) => (
              <View className="flex-row flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <Pill
                    key={c.code}
                    label={locale === "bn" ? c.bn : c.en}
                    active={value === c.code}
                    onPress={() => onChange(c.code as ProductCategory)}
                  />
                ))}
              </View>
            )}
          />

          <Controller
            control={control}
            name="pricePerUnit"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={t("seller.form.price")}
                value={value ? String(value) : ""}
                // Convert at the boundary: TextInput emits strings, schema wants numbers.
                onChangeText={(s) => onChange(parseNumeric(s))}
                onBlur={onBlur}
                keyboardType="numeric"
                error={tError(errors.pricePerUnit?.message)}
              />
            )}
          />

          <Text weight="medium" className="text-sm text-forest-70">
            {t("seller.form.unit")}
          </Text>
          <Controller
            control={control}
            name="unit"
            render={({ field: { value, onChange } }) => (
              <View className="flex-row flex-wrap gap-2">
                {UNITS.map((u) => (
                  <Pill
                    key={u}
                    label={UNIT_LABELS[u][locale]}
                    active={value === u}
                    onPress={() => onChange(u)}
                  />
                ))}
              </View>
            )}
          />

          <Controller
            control={control}
            name="quantityAvailable"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                label={t("seller.form.quantity")}
                value={value ? String(value) : ""}
                onChangeText={(s) => onChange(parseNumeric(s))}
                onBlur={onBlur}
                keyboardType="numeric"
                error={tError(errors.quantityAvailable?.message)}
              />
            )}
          />
        </Card>

        <Button label={t("seller.form.save")} loading={submitting} onPress={handleSubmit(onSubmit)} />
      </ScrollView>
    </Screen>
  );
}
