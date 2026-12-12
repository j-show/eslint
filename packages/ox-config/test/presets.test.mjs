import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  mkdir,
  mkdtemp,
  readFile,
  rm,
  symlink,
  writeFile
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(
  new URL('bin/oxlint', import.meta.resolve('oxlint/package.json'))
);
const project = async (t, preset, rules = {}) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'jshow-oxlint-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await mkdir(path.join(dir, 'node_modules'));
  await symlink(
    path.resolve(import.meta.dirname, '..'),
    path.join(dir, 'node_modules', 'oxlint-config-jshow'),
    'junction'
  );
  await writeFile(
    path.join(dir, 'package.json'),
    '{"name":"consumer","type":"module"}'
  );
  await writeFile(
    path.join(dir, 'oxlint.config.ts'),
    `import preset from 'oxlint-config-jshow${preset}';\nexport default { extends: [preset], rules: ${JSON.stringify(rules)} };\n`
  );
  return dir;
};

const lint = (dir, file, status, ...args) => {
  const result = spawnSync(
    process.execPath,
    [cli, '-f', 'json', ...args, file],
    {
      cwd: dir,
      encoding: 'utf8'
    }
  );
  assert.equal(result.status, status, result.stderr + result.stdout);
  return JSON.parse(result.stdout).diagnostics.map(issue => issue.code);
};

test('the default preset runs the five jShow rules without enabling forbid-import', async t => {
  const dir = await project(t, '');
  await writeFile(
    path.join(dir, 'main.ts'),
    [
      "import { z } from './z.ts';",
      "import { a } from './a';",
      "export { z } from './z';",
      "export { a } from './a';",
      'const unused = 1;',
      'export class View { value = 1; }'
    ].join('\n')
  );
  assert.deepEqual(
    new Set(lint(dir, 'main.ts', 1)),
    new Set([
      'jshow(sort-import)',
      'jshow(sort-export)',
      'jshow(unused-import)',
      'jshow(unused-variable)',
      'jshow(explicit-member-accessibility)'
    ])
  );
});

test('the TypeScript preset supports plugin options and fixes', async t => {
  const dir = await project(t, '/typescript', {
    'jshow/forbid-import': ['error', { forbidExts: ['jsx'] }]
  });
  await writeFile(path.join(dir, 'main.ts'), "import './x.jsx';\n");
  assert.deepEqual(lint(dir, 'main.ts', 1), ['jshow(forbid-import)']);
  await writeFile(
    path.join(dir, 'main.ts'),
    "import './x.ts';\nexport { z } from './z';\nexport { a } from './a';\n"
  );
  assert.deepEqual(lint(dir, 'main.ts', 0, '--fix'), []);
  assert.match(
    await readFile(path.join(dir, 'main.ts'), 'utf8'),
    /export \{ a \}[^\n]+\nexport \{ z \}/
  );
});

test('runtime presets inherit browser and Node globals and enable native rules', async t => {
  for (const [preset, file, code, rule] of [
    ['/browser', 'main.js', 'alert(window.location);', 'eslint(no-alert)'],
    [
      '/node',
      'main.js',
      'export const cwd = process.cwd();\nexport const mod = require("path");',
      'eslint(no-restricted-globals)'
    ],
    [
      '/react',
      'main.tsx',
      "import { useState } from 'react';\nexport const View = () => { if (window.name) useState(0); return <div />; };",
      'react-hooks(rules-of-hooks)'
    ],
    [
      '/react',
      'list.tsx',
      'export const List = () => [1, 2].map(n => <li>{n}</li>);',
      'react(jsx-key)'
    ]
  ]) {
    const dir = await project(t, preset, { 'no-undef': 'error' });
    await writeFile(path.join(dir, file), code);
    const issues = lint(dir, file, 1);
    assert.ok(issues.includes(rule), `${preset}: ${issues}`);
    assert.ok(!issues.includes('eslint(no-undef)'), `${preset}: ${issues}`);
  }
});

test('Node reports the global require constructor once and allows a local binding', async t => {
  const dir = await project(t, '/node');
  await writeFile(
    path.join(dir, 'main.js'),
    "export const load = new require('fs');\nexport const build = require => new require();\n"
  );
  assert.deepEqual(lint(dir, 'main.js', 1), ['eslint(no-restricted-globals)']);
});

test('Vue checks script setup and preserves imports and variables used in templates', async t => {
  const dir = await project(t, '/vue');
  const file = path.join(dir, 'App.vue');
  const code =
    '<script setup lang="ts">\nimport Child from "./Child.vue";\nconst text = "Hi";\n</script>\n<template><Child>{{ text }}</Child></template>\n';
  await writeFile(file, code);
  assert.deepEqual(lint(dir, 'App.vue', 0, '--fix'), []);
  assert.equal(await readFile(file, 'utf8'), code);
  await writeFile(file, code.replace('const text', 'export const text'));
  assert.ok(lint(dir, 'App.vue', 1).includes('vue(no-export-in-script-setup)'));
});
