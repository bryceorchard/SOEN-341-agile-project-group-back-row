// ESLint flat config for the backend (#207). Coding standards: docs/CONTRIBUTING.md.
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['node_modules/', 'coverage/', 'data/', 'uploads/'] },
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.node },
    },
    rules: {
      // Express error handlers need all four parameters, so unused ones are prefixed with "_".
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrors: 'none' }],
      eqeqeq: ['error', 'always'],
      'no-var': 'error',
      'prefer-const': 'error',
      'no-throw-literal': 'error',
      'no-console': ['warn', { allow: ['warn', 'error'] }],
      // A non-breaking space inside a regex character class is deliberate (e.g. trimming
      // trailing whitespace from extracted resume text); everywhere else it is still an error.
      'no-irregular-whitespace': ['error', { skipRegExps: true }],
    },
  },
  {
    // CLI scripts (migrate, seed, AI evaluation) report progress on stdout.
    files: ['db/**/*.js', 'scripts/**/*.js', 'src/server.js'],
    rules: { 'no-console': 'off' },
  },
];
