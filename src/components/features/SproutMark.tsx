/**
 * Sprout SVG used in the wordmark + splash.
 * Two leaves, harvest-green stem, lime fill on leaves.
 */
import Svg, { Path } from "react-native-svg";
import { colors } from "@/design/tokens";

export function SproutMark({ size = 28 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <Path
        d="M16 28V14"
        stroke={colors.harvest}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
      <Path
        d="M16 16C12.5 16 8 13.5 8 8c5.5 0 8 3 8 7"
        fill={colors.lime}
        stroke={colors.harvest}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <Path
        d="M16 18c3.5 0 8-2 8-7-5.5 0-8 2.5-8 6"
        fill={colors.lime}
        stroke={colors.harvest}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </Svg>
  );
}
