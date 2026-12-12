import path from 'node:path';

import { defineConfig } from 'vite';

import pkg from './package.json' with { type: 'json' };

/**
 * 将相对路径解析为包根目录下的绝对路径，供多入口 `build.lib` 使用。
 *
 * @param p - 相对 `import.meta.dirname` 的路径片段
 * @returns 绝对路径
 */
const resolve = (p: string) => path.resolve(import.meta.dirname, p);

/**
 * 多入口映射：每个键对应发布子路径（如 `browser.mjs` / `browser.cjs`）。
 */
const inputs = {
  index: resolve('src/index.ts'),
  typescript: resolve('src/typescript.ts'),
  browser: resolve('src/browser.ts'),
  node: resolve('src/node.ts'),
  react: resolve('src/react.ts'),
  vue: resolve('src/vue.ts'),
  prettier: resolve('src/prettier.ts')
};

/**
 * 构建时不应打进 bundle 的依赖集合（peer、dependencies、devDependencies 并集）。
 *
 * 预设包以 Node 解析方式消费这些包，打进 bundle 会放大体积并易引发双实例问题。
 */
const externals = new Set<string>([
  ...Object.keys(pkg.peerDependencies ?? {}),
  ...Object.keys(pkg.dependencies ?? {}),
  ...Object.keys(pkg.devDependencies ?? {})
]);

/**
 * `eslint-config-jshow` 的 Vite library 构建配置：双格式输出。
 */
export default defineConfig({
  build: {
    target: 'esnext',
    lib: {
      entry: inputs
    },
    rolldownOptions: {
      external: Array.from(externals),
      output: [
        {
          format: 'es',
          entryFileNames: '[name].mjs',
          chunkFileNames: 'chunks/[hash].mjs'
        },
        {
          format: 'cjs',
          exports: 'named',
          entryFileNames: 'chunks/[name].cjs',
          chunkFileNames: 'chunks/[hash].cjs',
          plugins: [
            {
              name: 'commonjs-preset-entries',
              generateBundle() {
                for (const name of Object.keys(inputs)) {
                  this.emitFile({
                    type: 'asset',
                    fileName: `${name}.cjs`,
                    source: `module.exports = require('./chunks/${name}.cjs').default;\n`
                  });
                }
              }
            }
          ]
        }
      ]
    }
  }
});
