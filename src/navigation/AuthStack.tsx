/**
 * AuthStack — pre-login flow.
 * Stack: RoleSelect → {Buyer,Seller}{Login,Signup} | AdminLogin.
 *
 * On successful auth, the auth store flips status to "authenticated" and the
 * RootNavigator swaps in the role tabs — no manual navigation needed here.
 */
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { RoleSelectScreen } from "@/screens/RoleSelect";
import { BuyerLoginScreen } from "@/screens/Auth/BuyerLogin";
import { BuyerSignupScreen } from "@/screens/Auth/BuyerSignup";
import { SellerLoginScreen } from "@/screens/Auth/SellerLogin";
import { SellerSignupScreen } from "@/screens/Auth/SellerSignup";
import { AdminLoginScreen } from "@/screens/Auth/AdminLogin";
import type { UserRole } from "@/types/user";

export type AuthStackParamList = {
  RoleSelect: undefined;
  BuyerLogin: undefined;
  BuyerSignup: undefined;
  SellerLogin: undefined;
  SellerSignup: undefined;
  AdminLogin: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, animation: "slide_from_right" }}
      initialRouteName="RoleSelect"
    >
      <Stack.Screen name="RoleSelect">
        {({ navigation }) => (
          <RoleSelectScreen
            onPick={(role: UserRole) => {
              if (role === "buyer") navigation.navigate("BuyerLogin");
              else if (role === "seller") navigation.navigate("SellerLogin");
              else navigation.navigate("AdminLogin");
            }}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="BuyerLogin">
        {({ navigation }) => (
          <BuyerLoginScreen
            onSuccess={() => {
              /* root navigator swaps to authed stack */
            }}
            onSwitch={() => navigation.navigate("BuyerSignup")}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="BuyerSignup">
        {({ navigation }) => (
          <BuyerSignupScreen
            onSuccess={() => {}}
            onSwitch={() => navigation.navigate("BuyerLogin")}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="SellerLogin">
        {({ navigation }) => (
          <SellerLoginScreen
            onSuccess={() => {}}
            onSwitch={() => navigation.navigate("SellerSignup")}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="SellerSignup">
        {({ navigation }) => (
          <SellerSignupScreen
            onSuccess={() => {}}
            onSwitch={() => navigation.navigate("SellerLogin")}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>

      <Stack.Screen name="AdminLogin">
        {({ navigation }) => (
          <AdminLoginScreen
            onSuccess={() => {}}
            onBack={() => navigation.goBack()}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}
