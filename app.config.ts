import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "KRISHIBANDHU",
  slug: "krishibondhu",
  scheme: "krishibondhu",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  newArchEnabled: true,
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#FFFBF3",
  },
  ios: {
    supportsTablet: false,
    bundleIdentifier: "com.krishibondhu.app",
    googleServicesFile: "./GoogleService-Info.plist",
    infoPlist: {
      NSPhotoLibraryUsageDescription:
        "ছবি নির্বাচন করতে অ্যাপটি আপনার ফটো লাইব্রেরিতে অ্যাক্সেস চায়।",
      NSCameraUsageDescription:
        "পণ্যের ছবি তুলতে অ্যাপটি ক্যামেরা ব্যবহার করতে চায়।",
    },
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#FFFBF3",
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    package: "com.krishibondhu.app",
    versionCode: 1,
    googleServicesFile: "./google-services.json",
  },
  web: {
    favicon: "./assets/favicon.png",
  },
  plugins: [
    "expo-localization",
    "expo-font",
    [
      "expo-image-picker",
      {
        photosPermission:
          "ছবি নির্বাচন করতে অ্যাপটি আপনার ফটো লাইব্রেরিতে অ্যাক্সেস চায়।",
        cameraPermission:
          "পণ্যের ছবি তুলতে অ্যাপটি ক্যামেরা ব্যবহার করতে চায়।",
      },
    ],
  ],
  owner: "biduyt118",
  extra: {
    owmKey: process.env.EXPO_PUBLIC_OWM_KEY,
    eas: {
      projectId: "d5921427-e67a-4aec-aa52-68dabc8d34cd",
    },
  },
};

export default config;
