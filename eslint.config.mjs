import { dirname } from 'path';
import { fileURLToPath } from 'url';
import { FlatCompat } from '@eslint/eslintrc';
import checkFile from 'eslint-plugin-check-file';
import prettier from 'eslint-plugin-prettier';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname
});

const eslintConfig = [
  ...compat.config({
    ignorePatterns: ['node_modules/*'],
    extends: ['next/core-web-vitals', 'next/typescript', 'prettier'],
    rules: {},
    overrides: [
      {
        files: ['**/*.ts', '**/*.tsx'],
        plugins: ['prettier'],
        rules: {
          'import/order': [
            'error',
            {
              groups: [
                'builtin',
                'external',
                'internal',
                'parent',
                'sibling',
                'index',
                'object'
              ],
              'newlines-between': 'always',
              alphabetize: { order: 'asc', caseInsensitive: true }
            }
          ],
          'no-console': ['error', { allow: ['error'] }],
          'prettier/prettier': ['error', {}, { usePrettierrc: true }],
          '@typescript-eslint/no-explicit-any': 'off'
        }
      },
      {
        plugins: ['check-file'],
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
          'check-file/filename-naming-convention': [
            'error',
            {
              '**/*.{ts,tsx}': 'KEBAB_CASE'
            },
            {
              ignoreMiddleExtensions: true
            }
          ],
          'check-file/folder-naming-convention': [
            'error',
            {
              '!(src/app)/**/*': 'KEBAB_CASE',
              '!(**/__tests__)/**/*': 'KEBAB_CASE'
            }
          ]
        }
      }
    ]
  })
];

export default eslintConfig;
