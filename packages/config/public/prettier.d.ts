import type config from 'eslint-config-jshow';

declare const prettier: typeof config.prettier;
export default prettier;
export { prettier as 'module.exports' };
