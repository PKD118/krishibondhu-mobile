/**
 * ফসল উৎসব · Harvest Festival — Locked design tokens
 * Mirrors tailwind.config.js + global.css for use in JS-side
 * (animations, color picks for SVGs, status bar bg, etc).
 */

export const colors = {
  harvest: "#2D6A4F",
  amber: "#F4A261",
  clay: "#C97B5C",
  paper: "#FFFBF3",
  paperShade: "#F5EFDC",
  forest: "#1B4332",
  forest70: "rgba(27, 67, 50, 0.70)",
  forest40: "rgba(27, 67, 50, 0.40)",
  hairline: "rgba(27, 67, 50, 0.10)",
  lime: "#95D5B2",
  destructive: "#C53B3B",
  white: "#FFFFFF",
} as const;

export const radii = {
  sm: 8,
  md: 12,
  card: 16,
  pill: 9999,
} as const;

export const shadows = {
  card: {
    shadowColor: "#2D6A4F",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 6,
  },
  soft: {
    shadowColor: "#1B4332",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  lift: {
    shadowColor: "#2D6A4F",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 24,
    elevation: 10,
  },
} as const;

export const fonts = {
  // English / UI
  jakarta: "JakartaSans",
  jakartaMedium: "JakartaSans-Medium",
  jakartaSemibold: "JakartaSans-SemiBold",
  jakartaBold: "JakartaSans-Bold",
  // Display
  serif: "DMSerif",
  // Bangla
  bn: "HindSiliguri",
  bnMedium: "HindSiliguri-Medium",
  bnSemibold: "HindSiliguri-SemiBold",
  bnBold: "HindSiliguri-Bold",
} as const;

export const motion = {
  fast: 150,
  base: 220,
  slow: 320,
  pressScale: 0.98,
  swipeThreshold: 60,
} as const;
