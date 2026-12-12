import { defineConfig } from 'oxlint';

export default defineConfig({
  plugins: ['typescript'],
  categories: { correctness: 'error' },
  // Resolve from this package so consumers can use pnpm's isolated node_modules.
  jsPlugins: [import.meta.resolve('eslint-plugin-jshow')],
  rules: {
    'no-console': ['error', { allow: ['warn', 'error', 'info', 'debug'] }],
    'no-constant-condition': 'warn',
    'no-control-regex': 'off',
    'no-debugger': 'warn',
    'no-duplicate-imports': 'error',
    'no-else-return': 'error',
    'no-empty': ['error', { allowEmptyCatch: true }],
    'no-empty-function': [
      'error',
      { allow: ['arrowFunctions', 'decoratedFunctions'] }
    ],
    'no-empty-pattern': 'warn',
    'no-empty-static-block': 'warn',
    'no-extend-native': 'error',
    'no-fallthrough': 'warn',
    'no-implied-eval': 'error',
    'no-label-var': 'error',
    'no-labels': 'error',
    'no-lone-blocks': 'error',
    'no-loop-func': 'error',
    'no-multi-str': 'error',
    'no-nested-ternary': 'warn',
    'no-new': 'warn',
    'no-new-func': 'error',
    'no-new-wrappers': 'error',
    'no-param-reassign': 'error',
    'no-proto': 'error',
    'no-prototype-builtins': 'warn',
    'no-regex-spaces': 'warn',
    'no-return-assign': 'warn',
    'no-script-url': 'error',
    'no-self-compare': 'error',
    'no-sequences': 'error',
    'no-undefined': 'error',
    'no-use-before-define': [
      'warn',
      { functions: false, classes: false, typedefs: false, variables: false }
    ],
    'no-useless-escape': 'warn',
    'no-var': 'error',
    'block-scoped-var': 'error',
    'default-param-last': 'error',
    eqeqeq: ['error', 'always', { null: 'ignore' }],
    'prefer-const': [
      'error',
      { ignoreReadBeforeAssign: true, destructuring: 'all' }
    ],
    'typescript/adjacent-overload-signatures': 'error',
    'typescript/consistent-type-imports': [
      'error',
      { fixStyle: 'inline-type-imports' }
    ],
    'typescript/no-empty-object-type': [
      'warn',
      { allowInterfaces: 'with-single-extends' }
    ],
    'typescript/no-explicit-any': 'warn',
    'typescript/no-invalid-void-type': 'warn',
    'typescript/no-non-null-assertion': 'warn',
    'typescript/no-require-imports': 'warn',
    'typescript/no-this-alias': 'off',
    'typescript/no-unsafe-function-type': 'warn',
    'no-unused-vars': 'off',
    'jshow/explicit-member-accessibility': 'error',
    'jshow/sort-import': 'error',
    'jshow/sort-export': 'error',
    'jshow/unused-import': 'error',
    'jshow/unused-variable': 'error'
  },
  overrides: [
    {
      files: ['**/*.vue'],
      // Template references are invisible to the compatibility plugin.
      rules: { 'jshow/unused-import': 'off', 'jshow/unused-variable': 'off' }
    }
  ]
});
