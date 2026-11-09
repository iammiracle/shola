// ESLint flat config. Mirrors the rule sets of the Shopify React Router app
// template's .eslintrc.cjs (recommended + React + hooks + a11y + TypeScript +
// import), using the ESLint 10 compatible successors of the legacy plugins.
import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintReact from "@eslint-react/eslint-plugin";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y-x";
import { importX } from "eslint-plugin-import-x";
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript";
import prettier from "eslint-config-prettier";
import globals from "globals";

export default defineConfig(
  {
    ignores: [
      "node_modules/",
      "build/",
      "public/build/",
      ".react-router/",
      ".shopify/",
      "extensions/*/dist/",
      "app/types/",
    ],
  },

  // Base config
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.browser,
        shopify: "readonly",
      },
    },
  },

  // React
  {
    files: ["**/*.{jsx,tsx}"],
    extends: [
      eslintReact.configs["recommended-typescript"],
      reactHooks.configs.flat.recommended,
      jsxA11y.configs.recommended,
    ],
  },

  // TypeScript + imports
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      tseslint.configs.recommended,
      importX.flatConfigs.recommended,
      importX.flatConfigs.typescript,
    ],
    settings: {
      "import-x/internal-regex": "^~/",
      "import-x/resolver-next": [
        createTypeScriptImportResolver({ alwaysTryTypes: true }),
      ],
    },
  },

  // Node
  {
    files: [
      "eslint.config.js",
      "vite.config.{js,ts}",
      ".graphqlrc.{js,ts}",
      "**/*.server.{js,ts,tsx}",
    ],
    languageOptions: {
      globals: globals.node,
    },
  },

  prettier,
);
