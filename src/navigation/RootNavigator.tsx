/**
 * RootNavigator — top-level routing gate.
 *
 * Reads `useAuthStore()` + `hasOnboarded` flag and swaps the entire stack
 * based on auth/onboarding state. This makes the navigation graph
 * deterministic — there is no scenario where a buyer accidentally has
 * the seller stack on the stack underneath them.
 *
 * State machine:
 *   bootstrapping  → SplashScreen (auth listener attaching, locale hydrating)
 *   not onboarded  → OnboardingScreen
 *   unauthenticated → AuthStack
 *   loading (auth restoring) → SplashScreen
 *   authenticated  → role-based tabs
 */
import { useEffect, useState } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SplashScreen } from "@/screens/Splash";
import { OnboardingScreen } from "@/screens/Onboarding";
import { AuthStack } from "@/navigation/AuthStack";
import { BuyerTabs } from "@/navigation/BuyerTabs";
import { SellerTabs } from "@/navigation/SellerTabs";
import { AdminTabs } from "@/navigation/AdminTabs";
import { useAuthStore } from "@/lib/auth/store";
import { useLocaleStore } from "@/lib/i18n";
import { storage, StorageKeys } from "@/lib/storage/storage";
import { colors } from "@/design/tokens";

type RootParam = {
  Splash: undefined;
  Onboarding: undefined;
  Auth: undefined;
  BuyerHome: undefined;
  SellerHome: undefined;
  AdminHome: undefined;
};

const Stack = createNativeStackNavigator<RootParam>();

const NavTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.paper,
    card: colors.paper,
    text: colors.forest,
    primary: colors.harvest,
    border: colors.hairline,
    notification: colors.amber,
  },
};

export function RootNavigator() {
  // splash → minimum 1.4s + wait for auth listener
  const [splashDone, setSplashDone] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState<boolean | null>(null);

  const status = useAuthStore((s) => s.status);
  const appUser = useAuthStore((s) => s.appUser);
  const initialize = useAuthStore((s) => s.initialize);
  const hydrateLocale = useLocaleStore((s) => s.hydrate);

  // Bootstrap: locale + onboarded flag + Firebase auth listener
  useEffect(() => {
    let unsub: (() => void) | undefined;
    (async () => {
      await hydrateLocale();
      const onboarded = await storage.get<boolean>(StorageKeys.hasOnboarded);
      setHasOnboarded(!!onboarded);
      unsub = initialize();
    })();
    return () => {
      unsub?.();
    };
  }, [hydrateLocale, initialize]);

  // Pick the active route name based on the gate state.
  const route = pickRoute({ splashDone, hasOnboarded, status, role: appUser?.role });

  return (
    <NavigationContainer theme={NavTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false, animation: "fade" }}>
        {route === "Splash" ? (
          <Stack.Screen name="Splash">
            {() => <SplashScreen onDone={() => setSplashDone(true)} />}
          </Stack.Screen>
        ) : route === "Onboarding" ? (
          <Stack.Screen name="Onboarding">
            {() => <OnboardingScreen onDone={() => setHasOnboarded(true)} />}
          </Stack.Screen>
        ) : route === "Auth" ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : route === "BuyerHome" ? (
          <Stack.Screen name="BuyerHome" component={BuyerTabs} />
        ) : route === "SellerHome" ? (
          <Stack.Screen name="SellerHome" component={SellerTabs} />
        ) : (
          <Stack.Screen name="AdminHome" component={AdminTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function pickRoute({
  splashDone,
  hasOnboarded,
  status,
  role,
}: {
  splashDone: boolean;
  hasOnboarded: boolean | null;
  status: ReturnType<typeof useAuthStore.getState>["status"];
  role: string | undefined;
}): "Splash" | "Onboarding" | "Auth" | "BuyerHome" | "SellerHome" | "AdminHome" {
  // Block on splash until both the splash animation finishes AND auth has
  // resolved (idle/loading both indicate the listener hasn't decided yet).
  if (!splashDone || hasOnboarded === null || status === "idle" || status === "loading") {
    return "Splash";
  }
  if (!hasOnboarded) return "Onboarding";
  if (status === "unauthenticated") return "Auth";
  // status === "authenticated"
  if (role === "seller") return "SellerHome";
  if (role === "admin") return "AdminHome";
  return "BuyerHome";
}
