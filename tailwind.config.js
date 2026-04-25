/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Direction 1 — ফসল উৎসব / Harvest Festival, locked palette
        harvest: "#2D6A4F",
        amber: "#F4A261",
        clay: "#C97B5C",
        paper: "#FFFBF3",
        "paper-shade": "#F5EFDC",
        forest: "#1B4332",
        "forest-70": "rgba(27, 67, 50, 0.70)",
        "forest-40": "rgba(27, 67, 50, 0.40)",
        hairline: "rgba(27, 67, 50, 0.10)",
        lime: "#95D5B2",
        destructive: "#C53B3B",
      },
      fontFamily: {
        sans: ["JakartaSans"],
        "sans-medium": ["JakartaSans-Medium"],
        "sans-semibold": ["JakartaSans-SemiBold"],
        "sans-bold": ["JakartaSans-Bold"],
        serif: ["DMSerif"],
        bn: ["HindSiliguri"],
        "bn-medium": ["HindSiliguri-Medium"],
        "bn-semibold": ["HindSiliguri-SemiBold"],
        "bn-bold": ["HindSiliguri-Bold"],
      },
      borderRadius: {
        card: "16px",
        pill: "9999px",
      },
      boxShadow: {
        card: "0 8px 24px -8px rgba(45, 106, 79, 0.18)",
        soft: "0 1px 3px rgba(27, 67, 50, 0.06)",
        lift: "0 12px 32px -8px rgba(45, 106, 79, 0.22)",
      },
    },
  },
  plugins: [],
};
