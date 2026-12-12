import type { ESLint } from 'eslint';

import plugin, { 'module.exports' as commonjs } from 'eslint-plugin-jshow';

import { expectTypeOf } from 'vitest';

type RuleName =
  | 'explicit-member-accessibility'
  | 'forbid-import'
  | 'sort-export'
  | 'sort-import'
  | 'unused-import'
  | 'unused-variable';

expectTypeOf(commonjs).toEqualTypeOf(plugin);
// eslint-disable-next-line @typescript-eslint/consistent-type-imports -- Check the require condition alongside the ESM import.
type RequireExports = typeof import('eslint-plugin-jshow', {
  with: { 'resolution-mode': 'require' }
});
expectTypeOf<RequireExports['module.exports']>().toEqualTypeOf(plugin);
expectTypeOf(plugin).toExtend<ESLint.Plugin>();
expectTypeOf(plugin.meta).toEqualTypeOf<{ name: string; version: string }>();
expectTypeOf<keyof typeof plugin.rules>().toEqualTypeOf<RuleName>();

type SortImport = (typeof plugin.rules)['sort-import'];
type SortExport = (typeof plugin.rules)['sort-export'];
type ImportOptions = NonNullable<SortImport['defaultOptions']>[0];
type ExportOptions = NonNullable<SortExport['defaultOptions']>[0];

expectTypeOf<ImportOptions['autoFix']>().toEqualTypeOf<boolean | undefined>();
expectTypeOf<ExportOptions['autoFix']>().toEqualTypeOf<
  'always' | 'off' | undefined
>();
expectTypeOf<
  keyof SortImport['meta']['messages']
>().toEqualTypeOf<'importsNotSorted'>();

type ForbidImport = (typeof plugin.rules)['forbid-import'];
type ForbidOptions = NonNullable<ForbidImport['defaultOptions']>[0];
expectTypeOf<ForbidOptions['forbidExts']>().toEqualTypeOf<
  string[] | undefined
>();
expectTypeOf<ForbidOptions['ignoreFiles']>().toEqualTypeOf<
  string[] | undefined
>();
