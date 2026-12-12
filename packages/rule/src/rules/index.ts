import type { TSESLint } from '@typescript-eslint/utils';

import type { ESLint } from 'eslint';

import explicitMemberAccessibility from './explicit-member-accessibility';
import forbidImport from './forbid-import';
import sortExport from './sort-export';
import sortImport from './sort-import';
import unusedImport from './unused-import';
import unusedVariable from './unused-variable';

type ESLintRule = NonNullable<ESLint.Plugin['rules']>[string];

type NamedRule<
  Message extends string,
  Options extends readonly unknown[]
> = TSESLint.RuleModule<Message, Options> & { name: string };

/** 保留规则的选项和消息类型，同时支持 ESLint 的 create 上下文。 */
type PluginRule<
  Message extends string,
  Options extends readonly unknown[]
> = NamedRule<Message, Options> & Pick<ESLintRule, 'create'>;

const asPluginRule = <
  Message extends string,
  Options extends readonly unknown[]
>(
  rule: NamedRule<Message, Options>
): PluginRule<Message, Options> => rule as PluginRule<Message, Options>;

/** 发布给 ESLint 的规则清单。 */
export const rules = {
  [explicitMemberAccessibility.name]: asPluginRule(
    explicitMemberAccessibility.rule
  ),
  [forbidImport.name]: asPluginRule(forbidImport.rule),
  [sortExport.name]: asPluginRule(sortExport.rule),
  [sortImport.name]: asPluginRule(sortImport.rule),
  [unusedImport.name]: asPluginRule(unusedImport.rule),
  [unusedVariable.name]: asPluginRule(unusedVariable.rule)
};
