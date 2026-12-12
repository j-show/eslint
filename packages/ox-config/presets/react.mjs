import { defineConfig } from 'oxlint';

import browser from './browser.mjs';
import { projectGroups } from './import-groups.mjs';

export default defineConfig({
  extends: [browser],
  plugins: ['react'],
  rules: {
    'react/rules-of-hooks': 'error',
    'react/exhaustive-deps': 'warn',
    'react/jsx-no-target-blank': 'warn'
  },
  overrides: [
    {
      files: ['**/*.{jsx,tsx}'],
      rules: {
        'jshow/sort-import': [
          'error',
          { groups: [['^react', '^styled-components'], ...projectGroups] }
        ]
      }
    }
  ]
});
