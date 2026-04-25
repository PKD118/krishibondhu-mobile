/**
 * Splash — DM Serif wordmark + sprout unfurl + tagline fade.
 * Auto-advances after ~1.8s; `onDone` is called once the animation completes.
 */
import { useEffect } from "react";
import { View } from "react-native";
import { MotiView } from "moti";
import { Display, Text } from "@/components/ui/Text";
import { Screen } from "@/components/ui/Screen";
import { SproutMark } from "@/components/features/SproutMark";
import { useLocaleStore, t } from "@/lib/i18n";

export function SplashScreen({ onDone }: { onDone: () => void }) {
  const { hydrate } = useLocaleStore();
  const locale = useLocaleStore((s) => s.locale);

  useEffect(() => {
    hydrate();
    const timer = setTimeout(onDone, 1800);
    return () => clearTimeout(timer);
  }, [hydrate, onDone]);

  return (
    <Screen edges={[]} bg="paper">
      <View className="flex-1 items-center justify-center px-8">
        <MotiView
          from={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", damping: 12, stiffness: 120 }}
        >
          <SproutMark size={64} />
        </MotiView>
        <MotiView
          from={{ opacity: 0, translateY: 12 }}
          animate={{ opacity: 1, translateY: 0 }}
          transition={{ type: "timing", duration: 600, delay: 200 }}
          className="mt-4 items-center"
        >
          <Display
            className="text-harvest"
            style={{ fontSize: 44, lineHeight: 50 }}
          >
            {locale === "bn" ? "কৃষিবন্ধু" : "Krishibondhu"}
          </Display>
        </MotiView>
        <MotiView
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ type: "timing", duration: 600, delay: 700 }}
          className="mt-3"
        >
          <Text weight="medium" className="text-amber" style={{ fontSize: 16 }}>
            {t("app.tagline")}
          </Text>
        </MotiView>
      </View>
    </Screen>
  );
}
