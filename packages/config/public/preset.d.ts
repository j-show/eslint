import type config from 'eslint-config-jshow';

declare const preset: typeof config.typescript;
export default preset;
export { preset as 'module.exports' };
