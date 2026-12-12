import { defineConfig } from 'oxlint';
import react from 'oxlint-config-jshow/react';

export default defineConfig({
  extends: [react],
  ignorePatterns: ['node_modules/**', 'dist/**'],
  rules: { 'jshow/forbid-import': 'error' }
});
