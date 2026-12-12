import { fixupConfigRules } from '@eslint/compat';

import prettierConfig from 'eslint-config-jshow/prettier';
import vueConfig from 'eslint-config-jshow/vue';

export default [
  {
    ignores: ['dist', 'build', 'coverage', 'public', 'static', 'test']
  },
  ...fixupConfigRules(vueConfig),
  ...(await prettierConfig(import.meta.dirname))
];
