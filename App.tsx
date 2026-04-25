/**
 * App entry — wires global providers around the navigator:
 *   - GestureHandlerRootView: required by react-native-gesture-handler 2.x
 *     (drives the onboarding swipe).
 *   - SafeAreaProvider: drives `useSafeAreaInsets` in `<Screen>`.
 *   - QueryClientProvider: TanStack Query cache (Firestore reads + OWM weather).
 *   - StatusBar: paper background, forest-tinted icons.
 *   - "@/lib/firebase" import has init side effects — must be imported before
 *     any auth/firestore code runs.
 *   - "./global.css" wires NativeWind utility classes.
 *
 * Brand fonts (Plus Jakarta Sans / DM Serif Display / Hind Siliguri) are
 * referenced by name in `Text`/`Display`/`Input`. RN silently falls back to
 * the system font when a family is not registered, so the app renders fine
 * before the .ttf files are dropped into `src/assets/fonts/`. Add real fonts
 * by uncommenting the `useFonts` block and dropping the files in that folder.
 */
import "react-native-gesture-handler";
import "@/lib/firebase";
import "./global.css";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queries/queryClient";
import { RootNavigator } from "@/navigation/RootNavigator";
import { colors } from "@/design/tokens";

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.paper }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="dark" backgroundColor={colors.paper} translucent={false} />
          <RootNavigator />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
