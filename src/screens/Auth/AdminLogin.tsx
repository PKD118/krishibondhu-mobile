import { useState } from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronLeft, ShieldCheck } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Wordmark } from "@/components/features/Wordmark";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { colors } from "@/design/tokens";
import { useAdminSignIn, authErrorKey } from "@/lib/auth/hooks";
import { adminLoginSchema } from "@/lib/utils/validators";
import { t, tError } from "@/lib/i18n";

interface AdminLoginScreenProps {
  onSuccess: () => void;
  onBack: () => void;
}

interface FormValues {
  identifier: string;
  password: string;
}

export function AdminLoginScreen({ onSuccess, onBack }: AdminLoginScreenProps) {
  const [submitting, setSubmitting] = useState(false);
  const adminSignIn = useAdminSignIn();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: { identifier: "", password: "" },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      await adminSignIn(values.identifier, values.password);
      onSuccess();
    } catch (err) {
      const key = authErrorKey(err);
      Alert.alert(t("common.error"), t(key));
    } finally {
      setSubmitting(false);
    }
  }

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
        <View className="items-center pt-6">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-clay/20">
            <ShieldCheck size={28} color={colors.clay} strokeWidth={2.2} />
          </View>
          <Display className="mt-4 text-harvest" style={{ fontSize: 26 }}>
            {t("auth.adminTitle")}
          </Display>
          <Text className="mt-1 text-sm text-forest-70">
            {t("role.admin.body")}
          </Text>
        </View>

        <View className="mt-4 gap-3">
          <Controller
            control={control}
            name="identifier"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t("auth.adminEmailPlaceholder")}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                error={tError(errors.identifier?.message)}
              />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t("auth.passwordPlaceholder")}
                secureTextEntry
                autoCapitalize="none"
                error={tError(errors.password?.message)}
              />
            )}
          />
          <Button label={t("auth.submitLogin")} onPress={handleSubmit(onSubmit)} loading={submitting} />
        </View>
      </ScrollView>
    </Screen>
  );
}
