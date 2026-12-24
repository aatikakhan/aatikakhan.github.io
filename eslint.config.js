import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['dist', 'docs'] },
  js.configs.recommended,
  { files: ['scripts/**', 'src/**'], languageOptions: { globals: globals.node } },
  { files: ['src/site.js', 'src/play.js'], languageOptions: { sourceType: 'script', globals: globals.browser } },
]
