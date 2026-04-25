/**
 * Curved harvest-green blob backdrop used in onboarding slides + role select.
 * Includes amber sun-rays in the upper right and an optional inner illustration.
 */
import { View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";
import { colors } from "@/design/tokens";

export interface THarvestBlob {
  width?: number;
  height?: number;
  children?: React.ReactNode;
}

export function HarvestBlob({ width = 320, height = 280, children }: THarvestBlob) {
  return (
    <View style={{ width, height, alignItems: "center", justifyContent: "center" }}>
      <View style={{ position: "absolute", inset: 0 }}>
        <Svg width={width} height={height} viewBox="0 0 320 280" fill="none">
          <Defs>
            <LinearGradient id="harvestGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.harvest} />
              <Stop offset="1" stopColor="#1f5440" />
            </LinearGradient>
          </Defs>
          {/* main blob */}
          <Path
            d="M160 18C246 18 304 70 304 140C304 220 246 270 160 270C74 270 16 220 16 140C16 70 74 18 160 18Z"
            fill="url(#harvestGrad)"
          />
          {/* amber sun */}
          <Circle cx={250} cy={62} r={22} fill={colors.amber} opacity={0.95} />
          {/* sun rays */}
          {[0, 1, 2, 3, 4].map((i) => {
            const angle = -45 + i * 22;
            const rad = (angle * Math.PI) / 180;
            const cx = 250 + Math.cos(rad) * 40;
            const cy = 62 + Math.sin(rad) * 40;
            return (
              <Circle
                key={i}
                cx={cx}
                cy={cy}
                r={4}
                fill={colors.amber}
                opacity={0.6}
              />
            );
          })}
        </Svg>
      </View>
      <View
        style={{ position: "absolute", inset: 0, alignItems: "center", justifyContent: "center" }}
      >
        {children}
      </View>
    </View>
  );
}
