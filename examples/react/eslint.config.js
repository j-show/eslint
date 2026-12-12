import { fixupConfigRules } from '@eslint/compat';

import prettierConfig from 'eslint-config-jshow/prettier';
import reactConfig from 'eslint-config-jshow/react';

export default [
  {
    ignores: ['dist', 'build', 'coverage', 'public', 'static', 'test']
  },
  ...fixupConfigRules(reactConfig),
  ...(await prettierConfig(import.meta.dirname))
];
