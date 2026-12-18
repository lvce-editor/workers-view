import { defineConfig, globalIgnores } from 'eslint/config'
import * as config from '@lvce-editor/eslint-config'

export default defineConfig([
  ...config.default,
  ...config.recommendedActions,
  ...config.recommendedRegex,
  ...config.recommendedTsconfig,
  ...config.recommendedVirtualDom,
  globalIgnores(['**/*.js', '**/*.cjs', '**/*.mjs', '**/.test-with-playwright/']),
  {
    // Advisories are published independently of commits, so the bundled dependency audit needs a schedule.
    files: ['.github/workflows/audit.yml'],
    rules: {
      'github-actions/on': 'off',
    },
  },
  {
    // The test runner supplies mutable API objects to these scenarios.
    files: ['packages/e2e/src/**/*.ts', 'packages/e2e/integration/src/**/*.ts'],
    rules: { '@typescript-eslint/prefer-readonly-parameter-types': 'off' },
  },
  {
    // Electron tests use Playwright and the Electron main process directly, not the test-worker API.
    files: ['packages/e2e/electron/**/*.ts'],
    rules: {
      '@typescript-eslint/prefer-readonly-parameter-types': 'off',
      'e2e/no-direct-click': 'off',
      'e2e/no-imports': 'off',
    },
  },
])
