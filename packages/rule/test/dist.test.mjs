import assert from 'node:assert/strict';
import { access, cp, mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';

import pkg from '../package.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const dist = new URL('../dist/', import.meta.url);

for (const format of ['cjs', 'mjs']) {
  test(`the ${format} entry loads each rule using only its own format`, async t => {
    const directory = await mkdtemp(path.join(import.meta.dirname, '.entry-'));
    t.after(() => rm(directory, { recursive: true, force: true }));
    const filename = `index.${format}`;
    const entry = path.join(directory, filename);
    await cp(dist, directory, {
      recursive: true,
      filter: async file => {
        const ext = path.extname(file);
        if (!ext) return true;
        assert.notEqual(ext, '.js', file);
        if (ext !== `.${format}`) return false;
        assert.doesNotMatch(
          await readFile(file, 'utf8'),
          /catalog:|README_CN\.md/,
          file
        );
        return true;
      }
    });

    const load =
      format === 'cjs' ? require : file => import(pathToFileURL(file).href);
    const entryModule = await load(entry);
    const plugin = format === 'cjs' ? entryModule : entryModule.default;
    assert.deepEqual(plugin.meta, { name: pkg.name, version: pkg.version });
    for (const [name, rule] of Object.entries(plugin.rules)) {
      assert.equal(typeof rule.create, 'function', name);
      const { default: definition } = await load(
        path.join(directory, 'rules', `${name}.${format}`)
      );
      assert.equal(rule, definition.rule, name);
      await access(new URL(`rules/${name}.d.ts`, dist));
    }
  });
}
