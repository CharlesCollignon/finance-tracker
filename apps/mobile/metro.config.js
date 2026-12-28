// Expo's getDefaultConfig auto-detects the pnpm monorepo (watch folders +
// node_modules resolution), so we only layer NativeWind on top of it.
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, {
  input: "./src/global.css",
  // A rem is 16 here as it is on the web. NativeWind's own is 14 on a phone,
  // so every class drew an eighth smaller than its name: body copy at 14,
  // small words at 10.5, a 44-point target at 38.
  inlineRem: 16,
});
