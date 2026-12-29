// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require("eslint-config-expo/flat");

module.exports = defineConfig([
  expoConfig,
  {
    files: ["src/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "JSXAttribute[name.name='style'] > JSXExpressionContainer > :matches(ArrowFunctionExpression, FunctionExpression)",
          message:
            "NativeWind drops a style given as a function: on the phone nothing of it is drawn. Use <Press> (components/ui/Press.tsx).",
        },
      ],
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "@expo/vector-icons",
              message:
                "The package's root puts all nineteen icon fonts in the APK (5 MB). Import from @expo/vector-icons/Ionicons.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: ["dist/*"],
  }
]);
