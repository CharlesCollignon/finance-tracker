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
    },
  },
  {
    ignores: ["dist/*"],
  }
]);
