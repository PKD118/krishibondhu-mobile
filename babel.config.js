module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    // Reanimated 4 moved the babel plugin to react-native-worklets.
    // Must remain LAST in the plugins array.
    plugins: ["react-native-worklets/plugin"],
  };
};
