/**
 * Reusable auth form for Buyer + Seller login/signup.
 * Handles phone vs email tab toggle, zod validation, error mapping, navigation
 * is delegated to the parent screen via `onSuccess`.
 */
import { useState } from "react";
import { Alert, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PhoneInput } from "./PhoneInput";
import { DistrictPicker } from "./DistrictPicker";
import { Tabs } from "@/components/ui/Tabs";
import { Text } from "@/components/ui/Text";
import {
  authErrorKey,
  useSignIn,
  useSignUp,
  type AuthMode,
} from "@/lib/auth/hooks";
import {
  loginByEmailSchema,
  loginByPhoneSchema,
  signupByEmailSchema,
  signupByPhoneSchema,
} from "@/lib/utils/validators";
import { t, tError } from "@/lib/i18n";

interface BaseProps {
  role: "buyer" | "seller";
  mode: "login" | "signup";
  onSuccess: () => void;
}

interface FormValues {
  identifier: string;
  password: string;
  displayName?: string;
  district?: string;
}

export function AuthForm({ role, mode, onSuccess }: BaseProps) {
  const [authMode, setAuthMode] = useState<AuthMode>("phone");
  const [submitting, setSubmitting] = useState(false);
  const signIn = useSignIn();
  const signUp = useSignUp();

  const schema =
    mode === "login"
      ? authMode === "phone" ? loginByPhoneSchema : loginByEmailSchema
      : authMode === "phone" ? signupByPhoneSchema : signupByEmailSchema;

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema as any),
    defaultValues: { identifier: "", password: "", displayName: "", district: "" },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      if (mode === "login") {
        await signIn({ mode: authMode, identifier: values.identifier, password: values.password });
      } else {
        await signUp({
          mode: authMode,
          identifier: values.identifier,
          password: values.password,
          displayName: values.displayName ?? "",
          district: values.district ?? "",
          role,
        });
      }
      onSuccess();
    } catch (err) {
      const key = authErrorKey(err);
      Alert.alert(t("common.error"), t(key));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View className="gap-4">
      <Tabs<AuthMode>
        items={[
          { value: "phone", label: t("auth.tabPhone") },
          { value: "email", label: t("auth.tabEmail") },
        ]}
        value={authMode}
        onChange={(v) => {
          setAuthMode(v);
          reset({ identifier: "", password: "", displayName: "", district: "" });
        }}
      />

      <Controller
        control={control}
        name="identifier"
        render={({ field: { value, onChange, onBlur } }) =>
          authMode === "phone" ? (
            <PhoneInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t("auth.phonePlaceholder")}
              error={tError(errors.identifier?.message)}
            />
          ) : (
            <Input
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={t("auth.emailPlaceholder")}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              error={tError(errors.identifier?.message)}
            />
          )
        }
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

      {mode === "signup" ? (
        <>
          <Controller
            control={control}
            name="displayName"
            render={({ field: { value, onChange, onBlur } }) => (
              <Input
                value={value ?? ""}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={t("auth.namePlaceholder")}
                error={tError(errors.displayName?.message)}
              />
            )}
          />
          <Controller
            control={control}
            name="district"
            render={({ field: { value, onChange } }) => (
              <DistrictPicker
                value={value ?? ""}
                onChange={onChange}
                error={tError(errors.district?.message)}
                placeholder={t("auth.districtPlaceholder")}
              />
            )}
          />
        </>
      ) : null}

      <Button
        label={mode === "login" ? t("auth.submitLogin") : t("auth.submitSignup")}
        onPress={handleSubmit(onSubmit as any)}
        loading={submitting}
      />

      <View className="flex-row items-center justify-center gap-1">
        <Text className="text-sm text-forest-70">
          {mode === "login" ? t("auth.noAccount") : t("auth.haveAccount")}
        </Text>
      </View>
    </View>
  );
}
