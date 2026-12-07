import js from "@eslint/js"
import globals from "globals"
import tseslint from "typescript-eslint"
import { defineConfig } from "eslint/config"

export default defineConfig([
  // Diretórios ignorados pela análise
  {
    ignores: ["src/generated/prisma/**", "dist/**", "build/**"],
  },

  // Configurações para JavaScript e ambiente Node.js
  {
    files: ["src/**/*.{js,mjs,cjs,ts,mts,cts}"],
    plugins: { js },
    extends: ["js/recommended"],
    languageOptions: {
      globals: globals.node,
    },
  },

  // Configurações recomendadas para TypeScript
  tseslint.configs.recommended,

  // Personalização das regras de análise
  {
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
    },
  },
])
