import type { Linter } from 'eslint';

import type globals from 'globals';

type PresetName = 'typescript' | 'browser' | 'node' | 'react' | 'vue';

declare const config: Record<PresetName, Linter.Config[]> & {
  prettier: (cwd: string, defaultConfig?: object) => Promise<Linter.Config[]>;
  globals: typeof globals;
};
export default config;
export { config as 'module.exports' };
