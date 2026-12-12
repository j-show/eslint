import { defineConfig } from 'oxlint';

import browser from './browser.mjs';
import { projectGroups } from './import-groups.mjs';

export default defineConfig({
  extends: [browser],
  plugins: ['vue'],
  rules: { 'vue/no-dupe-keys': 'off' },
  overrides: [
    {
      files: ['**/*.{ts,vue}'],
      rules: {
        'jshow/sort-import': [
          'error',
          {
            groups: [
              ['^vue', '^@vue'],
              ['^element', '^@element'],
              ...projectGroups
            ]
          }
        ]
      }
    }
  ]
});
