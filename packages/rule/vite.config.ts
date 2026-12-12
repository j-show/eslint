import path from 'node:path';

import ts from 'typescript';
import dts from 'unplugin-dts/vite';
import { defineConfig } from 'vite';

import pkg from './package.json' with { type: 'json' };

const dependencies = Object.keys({
  ...pkg.dependencies,
  ...pkg.peerDependencies,
  ...pkg.devDependencies
});

const modules = {
  preserveModules: true,
  preserveModulesRoot: path.resolve(import.meta.dirname, 'src')
};

export default defineConfig({
  define: {
    __PLUGIN_META__: JSON.stringify({ name: pkg.name, version: pkg.version })
  },
  plugins: [
    dts({
      entryRoot: 'src',
      // Both runtime formats share the same declaration files.
      aliases: [
        { find: /^\.\/rules$/, replacement: './rules/index.d.ts' },
        { find: /^(\.{1,2}\/(?:[\w-]+\/)*[\w-]+)$/, replacement: '$1.d.ts' }
      ],
      // unplugin-dts emits named imports; direct .d.ts imports must be type-only.
      beforeWriteFile: (_file, content) => ({
        content: content.replace(
          /^import (?=\{[^}\n]*\} from '\.{1,2}\/[^'\n]+\.d\.ts';)/gm,
          'import type '
        )
      }),
      afterDiagnostic: diagnostics => {
        const error = diagnostics.find(
          issue => issue.category === ts.DiagnosticCategory.Error
        );
        if (error)
          throw new Error(
            ts.flattenDiagnosticMessageText(error.messageText, '\n')
          );
      }
    })
  ],
  build: {
    target: 'esnext',
    lib: {
      entry: path.resolve(import.meta.dirname, 'src/index.ts')
    },
    rolldownOptions: {
      external: id =>
        id.startsWith('node:') ||
        dependencies.some(name => id === name || id.startsWith(name + '/')),
      output: [
        {
          ...modules,
          format: 'es',
          entryFileNames: '[name].mjs',
          chunkFileNames: '[name]-[hash].mjs'
        },
        {
          ...modules,
          format: 'cjs',
          entryFileNames: '[name].cjs',
          exports: 'named',
          footer: chunk =>
            chunk.isEntry ? 'module.exports = exports.default;' : ''
        }
      ]
    }
  }
});
