import pkg from '../package.json' with { type: 'json' };

import { rules } from './rules';

interface PluginMeta {
  name: string;
  version: string;
}

declare const __PLUGIN_META__: PluginMeta;
const { name, version } =
  typeof __PLUGIN_META__ === 'undefined' ? pkg : __PLUGIN_META__;

/**
 * ESLint 插件主入口
 *
 * 所有自定义规则都会通过此入口暴露给 ESLint。
 * meta 信息会被 IDE/CLI 用于展示插件及版本号。
 *
 * @example
 * ```js
 * import jshowPlugin from 'eslint-plugin-jshow';
 *
 * export default [
 *   {
 *     plugins: {
 *       jshow: jshowPlugin
 *     },
 *     rules: {
 *       'jshow/explicit-member-accessibility': 'error'
 *     }
 *   }
 * ];
 * ```
 */
const jshow: {
  meta: PluginMeta;
  rules: typeof rules;
} = {
  meta: { name, version },
  rules
};

export default jshow;
export { jshow as 'module.exports' };
