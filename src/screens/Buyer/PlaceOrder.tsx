import { useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, Minus, Plus } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PhoneInput } from "@/components/features/PhoneInput";
import { DistrictPicker } from "@/components/features/DistrictPicker";
import { useProduct } from "@/lib/queries/products";
import { usePlaceOrder } from "@/lib/queries/orders";
import { useAuth } from "@/lib/auth/hooks";
import { useLocaleStore, t, tError, pickLang } from "@/lib/i18n";
import { placeOrderSchema, type PlaceOrderValues } from "@/lib/utils/validators";
import { colors } from "@/design/tokens";
import { formatNumber, formatPrice } from "@/lib/utils/format";
import { UNIT_LABELS } from "@/lib/data/categories";

export interface BuyerPlaceOrderProps {
  productId: string;
  onBack: () => void;
  onPlaced: () => void;
}

export function BuyerPlaceOrderScreen({ productId, onBack, onPlaced }: BuyerPlaceOrderProps) {
  const { data: product } = useProduct(productId);
  const { appUser } = useAuth();
  const placeOrder = usePlaceOrder();
  const locale = useLocaleStore((s) => s.locale);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PlaceOrderValues>({
    resolver: zodResolver(placeOrderSchema),
    defaultValues: {
      quantity: 1,
      addressLine1: "",
      district: appUser?.district ?? "",
      phone: appUser?.phone?.replace(/\D/g, "").replace(/^880/, "") ?? "",
    },
  });

  const quantity = watch("quantity");
  const total = useMemo(() => (product ? product.pricePerUnit * quantity : 0), [product, quantity]);
  const unitLbl = product ? UNIT_LABELS[product.unit]?.[locale] ?? product.unit : "";

  async function onSubmit(values: PlaceOrderValues) {
    if (!product || !appUser) return;
    try {
      await placeOrder.mutateAsync({
        buyerId: appUser.uid,
        buyerName: appUser.displayName,
        sellerId: product.sellerId,
        sellerName: product.sellerName,
        productId: product.id,
        productName: product.name,
        productImage: product.images[0] ?? "",
        pricePerUnit: product.pricePerUnit,
        unit: product.unit,
        quantity: values.quantity,
        totalPrice: product.pricePerUnit * values.quantity,
        deliveryAddress: {
          line1: values.addressLine1,
          district: values.district,
          phone: `+880${values.phone.replace(/\D/g, "").replace(/^0+/, "").replace(/^880/, "")}`,
        },
      });
      Alert.alert(t("buyer.order.successTitle"), t("buyer.order.successBody"), [
        { text: t("common.ok"), onPress: onPlaced },
      ]);
    } catch (err) {
      Alert.alert(t("common.error"), String((err as Error)?.message ?? err));
    }
  }

  if (!product) {
    return <Screen />;
  }

  return (
    <Screen edges={["top"]}>
      <View className="flex-row items-center gap-3 px-5 pb-2 pt-2">
        <Pressable onPress={onBack} accessibilityRole="button" className="-ml-2 p-2">
          <ChevronLeft size={22} color={colors.forest} />
        </Pressable>
        <Display className="flex-1 text-harvest" style={{ fontSize: 22 }}>
          {t("buyer.order.title")}
        </Display>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40, gap: 16 }}
        keyboardShouldPersistTaps="handled"
      >
        <Card className="gap-3">
          <Text weight="semibold" className="text-base text-forest" numberOfLines={2}>
            {pickLang(product.name, locale)}
          </Text>
          <View className="flex-row items-baseline gap-2">
            <Text weight="bold" forceLatin className="text-xl text-harvest">
              {formatPrice(product.pricePerUnit, locale)}
            </Text>
            <Text weight="medium" className="text-sm text-forest-70">/ {unitLbl}</Text>
          </View>

          <View className="mt-1">
            <Text weight="medium" className="mb-2 text-sm text-forest-70">
              {t("buyer.order.quantity")}
            </Text>
            <Controller
              control={control}
              name="quantity"
              render={({ field: { value, onChange } }) => (
                <View className="flex-row items-center gap-3">
                  <Pressable
                    onPress={() => onChange(Math.max(1, value - 1))}
                    accessibilityLabel="−1"
                    className="h-10 w-10 items-center justify-center rounded-full bg-paper-shade"
                  >
                    <Minus size={16} color={colors.forest} />
                  </Pressable>
                  <Text weight="bold" forceLatin className="min-w-[40px] text-center text-2xl text-forest">
                    {formatNumber(value, locale)}
                  </Text>
                  <Pressable
                    onPress={() => onChange(Math.min(product.quantityAvailable, value + 1))}
                    accessibilityLabel="+1"
                    className="h-10 w-10 items-center justify-center rounded-full bg-amber"
                  >
                    <Plus size={16} color={colors.forest} />
                  </Pressable>
                  <Text className="ml-2 text-sm text-forest-70">{unitLbl}</Text>
                </View>
              )}
            />
            {errors.quantity ? (
              <Text className="mt-1 text-xs text-destructive">{tError(errors.quantity.message as string)}</Text>
            ) : null}
          </View>
        </Card>

        <View className="gap-3">
          <Text weight="semibold" className="text-base text-forest">
            {t("buyer.order.address")}
          </Text>
          <Controller
            control={control}
            name="addressLine1"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t("buyer.order.addressLine")}
                error={tError(errors.addressLine1?.message)}
              />
            )}
          />
          <Controller
            control={control}
            name="district"
            render={({ field: { value, onChange } }) => (
              <DistrictPicker
                value={value}
                onChange={onChange}
                error={tError(errors.district?.message)}
              />
            )}
          />
          <Controller
            control={control}
            name="phone"
            render={({ field: { value, onChange, onBlur } }) => (
              <PhoneInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t("auth.phonePlaceholder")}
                error={tError(errors.phone?.message)}
              />
            )}
          />
        </View>

        <Card className="gap-2">
          <Text weight="semibold" className="text-base text-forest">
            {t("buyer.order.summary")}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-forest-70">
              {pickLang(product.name, locale)} × {formatNumber(quantity, locale)} {unitLbl}
            </Text>
            <Text weight="medium" forceLatin className="text-sm text-forest">
              {formatPrice(total, locale)}
            </Text>
          </View>
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-forest-70">{t("buyer.order.delivery")}</Text>
            <Text weight="medium" forceLatin className="text-sm text-forest">
              {t("common.free")}
            </Text>
          </View>
          <View className="mt-1 flex-row items-baseline justify-between border-t border-hairline pt-2">
            <Text weight="semibold" className="text-base text-forest">
              {t("buyer.order.total")}
            </Text>
            <Text weight="bold" forceLatin className="text-xl text-harvest">
              {formatPrice(total, locale)}
            </Text>
          </View>
          <View className="mt-1">
            <Badge label={t("buyer.order.payment")} tone="warning" />
          </View>
        </Card>

        <Button
          label={t("buyer.order.submit")}
          loading={placeOrder.isPending}
          onPress={handleSubmit(onSubmit)}
        />
      </ScrollView>
    </Screen>
  );
}
