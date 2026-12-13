import tseslint from 'typescript-eslint'
import globals from 'globals'

export default [
  { ignores: ['node_modules/**', 'out/**', 'dist/**', 'coverage/**', 'tmp/**'] },
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: { '@typescript-eslint/no-explicit-any': 'error' }
  }
]
