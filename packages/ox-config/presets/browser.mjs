import { defineConfig } from 'oxlint';

import typescript from './typescript.mjs';

export default defineConfig({
  extends: [typescript],
  overrides: [{ files: ['**/*'], env: { browser: true } }],
  rules: { 'no-alert': 'error' }
});
