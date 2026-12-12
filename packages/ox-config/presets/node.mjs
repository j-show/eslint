import { defineConfig } from 'oxlint';

import { projectGroups } from './import-groups.mjs';
import typescript from './typescript.mjs';

export default defineConfig({
  extends: [typescript],
  plugins: ['node'],
  overrides: [{ files: ['**/*'], env: { node: true } }],
  rules: {
    'node/no-path-concat': 'error',
    'no-restricted-globals': ['error', 'module', 'require'],
    'jshow/sort-import': [
      'error',
      {
        groups: [
          ['^node:'],
          ['^typescript-eslint$', '^@typescript-eslint/'],
          ['^eslint$', '^@eslint/'],
          ['^eslint-plugin', '^eslint-config'],
          ...projectGroups
        ]
      }
    ]
  }
});
