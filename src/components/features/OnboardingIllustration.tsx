/**
 * Onboarding slide illustrations — 3 stylized scenes that fit inside HarvestBlob.
 * Each is intentionally simple: solid shapes in clay, paper, and lime accents
 * so they can be replaced with proper 3D-leaning art later without rewiring.
 */
import Svg, { Circle, Path, Rect, G, Ellipse } from "react-native-svg";
import { colors } from "@/design/tokens";

interface IllustrationProps {
  size?: number;
}

/** Slide 1 — farmer with basket of produce. */
export function FarmerWithBasket({ size = 180 }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      {/* basket */}
      <Path
        d="M50 130h100l-12 50H62z"
        fill={colors.clay}
        stroke={colors.forest}
        strokeWidth={2}
      />
      {/* produce (rice bundles + veg) */}
      <Circle cx={75} cy={125} r={12} fill={colors.amber} />
      <Circle cx={100} cy={120} r={14} fill={colors.lime} />
      <Circle cx={125} cy={125} r={12} fill={colors.amber} />
      {/* farmer body */}
      <Path
        d="M85 120c0-15 5-30 15-30s15 15 15 30"
        fill={colors.paper}
        stroke={colors.forest}
        strokeWidth={2}
      />
      {/* head */}
      <Circle cx={100} cy={70} r={18} fill={colors.paper} stroke={colors.forest} strokeWidth={2} />
      {/* hat */}
      <Path
        d="M70 64h60l-15-18h-30z"
        fill={colors.amber}
        stroke={colors.forest}
        strokeWidth={2}
      />
      {/* arms holding basket */}
      <Path
        d="M85 110l-25 20M115 110l25 20"
        stroke={colors.forest}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </Svg>
  );
}

/** Slide 2 — handshake between farmer + buyer over a green field. */
export function FarmerHandshake({ size = 180 }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      {/* field */}
      <Path d="M0 150c40-10 80-10 100-10s60 0 100 10v50H0z" fill={colors.lime} />
      {/* paddy stalks */}
      {[40, 70, 130, 160].map((x, i) => (
        <Path
          key={i}
          d={`M${x} 150v-25`}
          stroke={colors.harvest}
          strokeWidth={2}
          strokeLinecap="round"
        />
      ))}
      {/* left figure (farmer) */}
      <Circle cx={70} cy={70} r={16} fill={colors.paper} stroke={colors.forest} strokeWidth={2} />
      <Path d="M55 65h30l-8-12h-14z" fill={colors.amber} stroke={colors.forest} strokeWidth={2} />
      <Path
        d="M65 95c-10 5-15 20-15 35"
        stroke={colors.forest}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      <Path d="M75 90l25 15" stroke={colors.forest} strokeWidth={3} strokeLinecap="round" />
      {/* right figure (buyer) */}
      <Circle cx={140} cy={75} r={16} fill={colors.paper} stroke={colors.forest} strokeWidth={2} />
      <Path
        d="M150 95c10 5 15 20 15 35"
        stroke={colors.forest}
        strokeWidth={3}
        fill="none"
        strokeLinecap="round"
      />
      <Path d="M135 95l-15 10" stroke={colors.forest} strokeWidth={3} strokeLinecap="round" />
      {/* handshake highlight */}
      <Circle cx={108} cy={108} r={9} fill={colors.amber} />
    </Svg>
  );
}

/** Slide 3 — paper bag + cash + delivery scooter trailing dust. */
export function CashDelivery({ size = 180 }: IllustrationProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200" fill="none">
      {/* paper bag */}
      <Path
        d="M55 90h60v70a10 10 0 0 1-10 10h-40a10 10 0 0 1-10-10z"
        fill={colors.paper}
        stroke={colors.forest}
        strokeWidth={2}
      />
      <Rect x={70} y={80} width={30} height={14} fill={colors.clay} stroke={colors.forest} strokeWidth={2} />
      {/* leaf peeking out */}
      <Path
        d="M85 90c5-12 18-15 25-12-3 12-13 18-25 12z"
        fill={colors.lime}
        stroke={colors.forest}
        strokeWidth={1.5}
      />
      {/* cash note */}
      <G transform="translate(120 110) rotate(-10)">
        <Rect x={0} y={0} width={50} height={28} rx={3} fill={colors.amber} stroke={colors.forest} strokeWidth={2} />
        <Circle cx={25} cy={14} r={6} fill={colors.paper} stroke={colors.forest} strokeWidth={1.5} />
      </G>
      {/* small motion dust */}
      <Ellipse cx={40} cy={170} rx={10} ry={3} fill={colors.forest40} opacity={0.4} />
      <Ellipse cx={62} cy={175} rx={6} ry={2} fill={colors.forest40} opacity={0.3} />
    </Svg>
  );
}
