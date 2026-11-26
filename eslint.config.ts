import globals from 'globals';
import tsParser from '@typescript-eslint/parser';
import love from 'eslint-config-love';
import jestPlugin from 'eslint-plugin-jest';

export default [
  {
    ...love,
    files: ['**/*.js', '**/*.ts'],
  },
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    rules: {
      'indent': 'off',
      'linebreak-style': 'off',
      'quotes': 'off',
      'semi': 'off',
      'no-console': 'off', // Stops complaining about putting messages in the console
      'no-param-reassign': ['error', { props: false }], // Allow modifying properties of function parameters (common in Express middleware and reducers)
      'no-negated-condition': 'off', // Allow negated conditions as they can improve readability in certain contexts
      // TypeScript declaration file best practices
      '@typescript-eslint/consistent-type-definitions': ['error', 'interface'],
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-extraneous-class': ['error', { allowStaticOnly: true }],
      '@typescript-eslint/no-namespace': 'off', // Allow namespaces for declaration files
      '@typescript-eslint/triple-slash-reference': [
        'error',
        { path: 'never', types: 'prefer-import', lib: 'never' }
      ],
      '@typescript-eslint/no-var-requires': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@eslint-community/eslint-comments/require-description': 'off',
      '@typescript-eslint/no-magic-numbers': 'off',
    },
  },
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off', // Sometimes needed in d.ts
      '@typescript-eslint/no-empty-interface': 'off', // Sometimes needed in d.ts
      '@typescript-eslint/no-namespace': 'off', // Namespaces are allowed in d.ts     
    },
  },
  {
    ignores: [
      'node_modules/*',
      'public/*',
      'tests/playwright/**/*.spec.ts', // E2E test specs in new Playwright structure
      'tests/playwright/fixtures/*', // Test fixtures
      'tests/playwright/factories/*', // Test factories and mock handlers
      'tests/playwright/pages/*', // Page object models
      'tests/playwright/utils/*', // Test utilities and helpers
      'tests/playwright/playwright.config.ts', // Playwright configuration file
      'tests/helpers/*', // Test helper utilities (if any remain)
      'eslint.config.js', // Parsing error this file was not found by the project service. Consider either including it in the `tsconfig.json` or including it in `allowDefaultProject`,
      'coverage', // Ignore the code coverage output from linter
      'scripts/e2e_coverage/*', // Route coverage analysis scripts
    ],
  },
  {
    files: ["**/*.test.ts"],
    plugins: {
      jest: jestPlugin,
    },
    languageOptions: {
      globals: {
        ...globals.jest,
      },
    },
  },
];
