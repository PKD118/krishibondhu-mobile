/**
 * 3-slide onboarding with gesture-driven swipe.
 * Slides shown left-to-right; each frame includes harvest blob + illustration +
 * DM Serif title + body + amber pill CTA on the last slide.
 */
import { useState } from "react";
import { Dimensions, Pressable, View } from "react-native";
import { MotiView } from "moti";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { ChevronRight } from "lucide-react-native";
import { Screen } from "@/components/ui/Screen";
import { Display, Text } from "@/components/ui/Text";
import { Button } from "@/components/ui/Button";
import { LanguageToggle } from "@/components/features/LanguageToggle";
import { HarvestBlob } from "@/components/features/HarvestBlob";
import {
  CashDelivery,
  FarmerHandshake,
  FarmerWithBasket,
} from "@/components/features/OnboardingIllustration";
import { Wordmark } from "@/components/features/Wordmark";
import { colors, motion } from "@/design/tokens";
import { useLocaleStore, t } from "@/lib/i18n";
import { storage, StorageKeys } from "@/lib/storage/storage";

const SCREEN_W = Dimensions.get("window").width;

interface SlideDef {
  titleKey: string;
  bodyKey: string;
  Illustration: (props: { size?: number }) => React.ReactNode;
}

const SLIDES: SlideDef[] = [
  { titleKey: "onboarding.slide1.title", bodyKey: "onboarding.slide1.body", Illustration: FarmerWithBasket },
  { titleKey: "onboarding.slide2.title", bodyKey: "onboarding.slide2.body", Illustration: FarmerHandshake },
  { titleKey: "onboarding.slide3.title", bodyKey: "onboarding.slide3.body", Illustration: CashDelivery },
];

export function OnboardingScreen({ onDone }: { onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const translateX = useSharedValue(0);
  const locale = useLocaleStore((s) => s.locale);

  function goTo(next: number) {
    const clamped = Math.max(0, Math.min(SLIDES.length - 1, next));
    translateX.value = withSpring(-clamped * SCREEN_W, { damping: 22, stiffness: 200 });
    setIndex(clamped);
  }

  function finish() {
    storage.set(StorageKeys.hasOnboarded, true).catch(() => {});
    onDone();
  }

  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .onUpdate((e) => {
      translateX.value = -index * SCREEN_W + e.translationX;
    })
    .onEnd((e) => {
      const traveled = e.translationX;
      const next =
        traveled < -motion.swipeThreshold ? index + 1 : traveled > motion.swipeThreshold ? index - 1 : index;
      runOnJS(goTo)(next);
    });

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // Page change animation
  return (
    <Screen edges={["top", "bottom"]}>
      <View className="flex-row items-center justify-between px-5 pt-2">
        <Wordmark size="sm" />
        <View className="flex-row items-center gap-2">
          <LanguageToggle />
          {index < SLIDES.length - 1 ? (
            <Pressable onPress={finish} accessibilityRole="button" className="px-2 py-2">
              <Text weight="medium" className="text-sm text-forest-70">
                {t("common.skip")}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>

      <GestureDetector gesture={pan}>
        <View className="flex-1 overflow-hidden">
          <Animated.View
            style={[{ flexDirection: "row", width: SCREEN_W * SLIDES.length, flex: 1 }, trackStyle]}
          >
            {SLIDES.map((slide, i) => {
              const Illustration = slide.Illustration;
              return (
                <View key={i} style={{ width: SCREEN_W }} className="items-center justify-center px-6">
                  <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{
                      opacity: index === i ? 1 : 0.4,
                      translateY: index === i ? 0 : 8,
                    }}
                    transition={{ type: "timing", duration: 280 }}
                  >
                    <HarvestBlob width={280} height={250}>
                      <Illustration size={170} />
                    </HarvestBlob>
                  </MotiView>
                  <View className="mt-6 items-center">
                    <Display
                      className="text-center text-harvest"
                      style={{ fontSize: 28, lineHeight: 32 }}
                    >
                      {t(slide.titleKey)}
                    </Display>
                    <Text
                      className="mt-3 text-center text-base text-forest-70"
                      style={{ lineHeight: locale === "bn" ? 26 : 22 }}
                    >
                      {t(slide.bodyKey)}
                    </Text>
                  </View>
                </View>
              );
            })}
          </Animated.View>
        </View>
      </GestureDetector>

      {/* Pagination dots */}
      <View className="flex-row items-center justify-center gap-2 px-6 pb-2">
        {SLIDES.map((_, i) => {
          const active = i === index;
          return (
            <View
              key={i}
              className={`h-2 rounded-full transition-all ${active ? "w-6 bg-amber" : "w-2 bg-hairline"}`}
            />
          );
        })}
      </View>

      <View className="px-6 pb-8 pt-3">
        <Button
          label={index === SLIDES.length - 1 ? t("onboarding.getStarted") : t("common.next")}
          onPress={() => (index === SLIDES.length - 1 ? finish() : goTo(index + 1))}
          trailingIcon={
            index === SLIDES.length - 1 ? null : <ChevronRight size={18} color={colors.forest} />
          }
        />
      </View>
    </Screen>
  );
}
