// The icon font, put in the app at build time beside the text faces
// (`expo-font` in app.json), so an icon is drawn on the first frame instead
// of after its font has been read.
//
// Our own few lines because Android names an embedded font after its file,
// and `@expo/vector-icons` asks for « ionicons » where its file is
// « Ionicons.ttf ». The file stays the package's: a copy in `assets/` would
// drift from its glyph map on the next upgrade.

const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("expo/config-plugins");

const FAMILY = "ionicons";

module.exports = function withIconFont(config) {
  return withDangerousMod(config, [
    "android",
    (modConfig) => {
      const source = path.join(
        path.dirname(
          require.resolve("@expo/vector-icons/package.json", {
            paths: [modConfig.modRequest.projectRoot],
          }),
        ),
        "build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf",
      );
      const fonts = path.join(
        modConfig.modRequest.platformProjectRoot,
        "app/src/main/assets/fonts",
      );
      fs.mkdirSync(fonts, { recursive: true });
      fs.copyFileSync(source, path.join(fonts, `${FAMILY}.ttf`));
      return modConfig;
    },
  ]);
};
