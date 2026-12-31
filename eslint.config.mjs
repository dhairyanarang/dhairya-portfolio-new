import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // the site ships its own sized webp and AVIF files and lazy-loads them by hand
      "@next/next/no-img-element": "off",
    },
  },
  {
    // the approved Notch prototype runtime, copied as is from the Notch repo
    files: ["app/work/notch/dc.ts", "app/work/notch/main.logic.ts", "app/work/notch/NotchProto.tsx"],
    rules: { "@typescript-eslint/no-explicit-any": "off", "@typescript-eslint/ban-ts-comment": "off", "react-hooks/exhaustive-deps": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
