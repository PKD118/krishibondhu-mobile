import { View } from "react-native";
import { Input, type TInput } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";

/**
 * BD phone input — non-editable +880 prefix on the left.
 * The wrapped value is stored as the user typed (without prefix); upstream
 * normalizers in phoneEmail.ts do the canonicalization.
 */
export function PhoneInput({ containerClassName = "", ...rest }: TInput) {
  return (
    <Input
      keyboardType="phone-pad"
      autoComplete="tel"
      maxLength={13}
      leadingIcon={
        <View className="-ml-1 mr-1">
          <Text weight="semibold" className="text-base text-forest-70">+880</Text>
        </View>
      }
      containerClassName={containerClassName}
      {...rest}
    />
  );
}
