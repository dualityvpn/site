import globals from 'globals';
import pluginJs from '@eslint/js';
import tseslint from 'typescript-eslint';
import pluginReact from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import eslintConfigPrettier from 'eslint-config-prettier';

const eslintConfig = [
  // Build output and generated files are not linted.
  {
    ignores: [
      '.next/**',
      'next-env.d.ts',
      'playwright-report/**',
      'test-results/**',
      '.assets-cache/**',
      'deps/placeholders/**',
    ],
  },
  { files: ['**/*.{js,mjs,cjs,ts,jsx,tsx}'] },
  { languageOptions: { globals: globals.browser } },
  pluginJs.configs.recommended,
  ...tseslint.configs.recommended,
  pluginReact.configs.flat.recommended,
  // The classic hook rules; v7's React Compiler rules are not enabled.
  {
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  eslintConfigPrettier,

  // Override specific rules
  {
    rules: {
      'react/react-in-jsx-scope': 'off', // Disable this rule
    },
  },

  // next-intl's request configuration and what it imports never import i18n/routing: routing's
  // createNavigation reads the request configuration, so the import closes a cycle, and with the
  // asynchronous duality-config in it the production build rendered the landing pages with
  // undefined components (HTTP 500). The locale list comes from i18n/locales.
  {
    files: ['src/i18n/request.ts', 'src/lib/i18n/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['./routing', '@/i18n/routing', '**/i18n/routing'],
              message: 'i18n/routing reads this module through next-intl: import the locales from i18n/locales.',
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
