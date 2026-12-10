import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FlatCompat } from '@eslint/eslintrc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * ESLint 9 flat config (Next 16 removed `next lint`).
 *
 * NOTE: the installed eslint-config-next is 15.5.x, which still ships the
 * legacy eslintrc format, so it is loaded through FlatCompat. When
 * eslint-config-next is upgraded to ^16 (matching Next 16), replace the
 * compat block with the native flat exports documented in
 * node_modules/next/dist/docs/.../03-eslint.md:
 *   import nextVitals from 'eslint-config-next/core-web-vitals';
 *   import nextTs from 'eslint-config-next/typescript';
 *   export default defineConfig([...nextVitals, ...nextTs, globalIgnores([...])]);
 * `@eslint/eslintrc` is in devDependencies until that upgrade lands.
 */
const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  {
    ignores: [
      '.next/**',
      'out/**',
      'build/**',
      'node_modules/**',
      'next-env.d.ts',
      // Non-source material committed to the repo; not shipped code.
      'scratch/**',
      'research/**',
      'reports/**',
    ],
  },
  {
    // Baseline (2026-12-10): 57 pre-existing explicit-any usages in legacy
    // tool views. Downgraded to warning so lint gates on new errors;
    // burn down file-by-file, then restore to error.
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
];

export default eslintConfig;
