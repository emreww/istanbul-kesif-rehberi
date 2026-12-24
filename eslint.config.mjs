import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["**/*.{js,jsx,mjs,ts,tsx}"],
    rules: {
      // Türkçe metinde kesme işareti çok geçiyor; kaçışlamak okunurluğu bozuyor
      "react/no-unescaped-entities": "off",
      // Mevcut kodda yaygın; yeni kodda uyarı olarak görünsün, derlemeyi durdurmasın
      "@typescript-eslint/no-explicit-any": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Yerel araç klasörleri
    ".*/**",
  ]),
]);

export default eslintConfig;
