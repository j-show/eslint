import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import { afterAll } from 'vitest';

import forbidImport from '../../src/rules/forbid-import';
import { testRun } from '../utils';

const workspace = fs.mkdtempSync(
  path.join(os.tmpdir(), 'jshow-forbid-import-')
);
const app = path.join(workspace, 'app');
const filename = path.join(app, 'src/main.ts');
afterAll(() => fs.rmSync(workspace, { recursive: true, force: true }));

for (const dir of [
  'app/src',
  'app/nested',
  'app-other/src',
  'node_modules/@scope/lib'
]) {
  fs.mkdirSync(path.join(workspace, dir), { recursive: true });
}
for (const dir of [
  'app',
  'app/nested',
  'app-other',
  'node_modules/@scope/lib'
]) {
  fs.writeFileSync(
    path.join(workspace, dir, 'package.json'),
    JSON.stringify(
      dir === 'app'
        ? {
            name: 'my-app',
            dependencies: { 'decimal.js': '*' },
            imports: { '#private': './src/local.ts' }
          }
        : { name: path.basename(dir) }
    )
  );
}
fs.writeFileSync(path.join(app, 'src/local.ts'), '');
fs.writeFileSync(path.join(workspace, 'app-other/src/remote.ts'), '');
fs.symlinkSync(
  path.join(workspace, 'app-other'),
  path.join(app, 'linked'),
  'junction'
);
fs.writeFileSync(
  path.join(workspace, 'base.json'),
  JSON.stringify({
    compilerOptions: {
      paths: {
        '@/*': ['./app/src/*'],
        '#local': ['./app/src/local'],
        '#source': ['./app/src/local.ts'],
        '@inside/*': ['./app/src/*', './app/generated/*'],
        '@other/*': ['./app-other/src/*'],
        '@fallback/*': ['./app/missing/*', './app-other/src/*'],
        '@first/*': ['./app/src/*', './app-other/src/*'],
        '@scope/lib/*': ['./app-other/src/*']
      }
    }
  })
);
fs.writeFileSync(
  path.join(app, 'tsconfig.json'),
  JSON.stringify({ files: [], references: [{ path: './tsconfig.app.json' }] })
);
fs.writeFileSync(
  path.join(app, 'tsconfig.app.json'),
  '{ /* inherited paths */ "extends": "../base.json", "include": ["src"] }'
);

const valid = (code: string) => ({ filename, code });
const invalid = (code: string, messageId: string) => ({
  filename,
  code,
  errors: [{ messageId }]
});

testRun(forbidImport.name, forbidImport.rule, {
  valid: [
    {
      filename: 'src/generated/deep/client.ts',
      code: "import './client.ts'; import '../../../external'; import '#unknown';",
      options: [{ ignoreFiles: ['**/*.spec.ts', './src/generated/**'] }]
    },
    {
      filename,
      code: "export * from '@other/remote';",
      options: [{ ignoreFiles: [path.join(app, 'src', '*.{js,ts}')] }]
    },
    valid("import './local';"),
    valid("import '../package.json' with { type: 'json' };"),
    valid("import './App.vue';"),
    valid("import type { T } from '@/local';"),
    valid("import '#local';"),
    valid("import '#source';"),
    valid("import '@inside/pending';"),
    valid("import '@scope/lib';"),
    valid("import 'decimal.js';"),
    valid("import 'decimal.js/entry';"),
    valid("import './local.mts';"),
    valid("import './styles.css?file=.js';"),
    valid("import 'node:fs/promises';"),
    valid("import 'my-app';"),
    valid('void import(name);'),
    valid('void import(`./asset.svg?name=${name}.ts`);'),
    valid("const mod = './local'; void import(mod);"),
    { ...valid("import './local.js';"), options: [{ forbidExts: ['vue'] }] },
    { ...valid("import './local.ts';"), options: [{ forbidExts: [] }] }
  ],
  invalid: [
    {
      ...invalid("import './local.ts';", 'forbiddenExtension'),
      options: [{ ignoreFiles: [] }]
    },
    {
      filename: 'src/main.ts',
      code: "import './generated/client.ts';",
      options: [{ ignoreFiles: ['**/generated/**'] }],
      errors: [{ messageId: 'forbiddenExtension' }]
    },
    {
      filename: 'src/generated/deep/client.ts',
      code: "import '#unknown';",
      options: [{ ignoreFiles: ['src/generated/*.ts'] }],
      errors: [{ messageId: 'unknownAlias' }]
    },
    invalid("import './local.ts';", 'forbiddenExtension'),
    invalid("import type { T } from './local.js?raw';", 'forbiddenExtension'),
    invalid("type T = import('./local.ts').T;", 'forbiddenExtension'),
    invalid(
      "export { a } from '../../app-other/src/remote';",
      'outsidePackage'
    ),
    invalid('void import(`@other/remote`);', 'outsidePackage'),
    invalid("import '../linked/src/remote';", 'outsidePackage'),
    invalid("import '../nested/file';", 'outsidePackage'),
    invalid("import '@fallback/remote';", 'outsidePackage'),
    invalid("import '@first/local';", 'outsidePackage'),
    invalid("import '@scope/lib/remote';", 'outsidePackage'),
    invalid("import '@scope/lib/entry';", 'outsidePackage'),
    invalid("import '@/../../app-other/src/remote';", 'outsidePackage'),
    invalid("import '#unconfigured';", 'unknownAlias'),
    invalid("import '#private';", 'unknownAlias'),
    invalid('void import(`./views/${name}.ts?raw`);', 'forbiddenExtension'),
    invalid("const mod = '@other/remote'; void import(mod);", 'outsidePackage'),
    invalid("void import('./local' + '.ts');", 'forbiddenExtension'),
    invalid(
      "import 'decimal.js/../../app-other/src/remote';",
      'outsidePackage'
    ),
    invalid("import 'decimal.js/source.js';", 'forbiddenExtension'),
    invalid("import 'file:///%2Fbad';", 'outsidePackage'),
    invalid(
      `import '${pathToFileURL(path.join(workspace, 'app-other/src/remote'))}';`,
      'outsidePackage'
    ),
    {
      ...invalid("import '@other/remote';", 'outsidePackage'),
      options: [{ forbidExts: [] }]
    },
    invalid("import '~/local';", 'unknownAlias'),
    invalid("import 'src/local';", 'unknownAlias'),
    {
      ...invalid("import './Board.vue';", 'forbiddenExtension'),
      options: [{ forbidExts: ['.vue'] }]
    }
  ]
});
