import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: [
        "text",
        "lcov",
        "html"
      ],
      exclude: [
        "playwright.config.ts",
        "test",
        "tests",
        "**/*.d.ts",
        "**/*.test.ts",
        "src/scripts/custom.ts",
        "src/scripts/frontendPackagesEntry.ts",
        "src/scripts/helpers/index.ts",
        "src/middleware/index.ts",
        "src/middleware/setupCsrf.ts",
        "src/middleware/helmetSetup.ts",
        "src/middleware/rateLimitSetUp.ts",
        "utils/index.ts",
        "utils/buildHelper.ts",
        "src/middleware/axiosSetup.ts",
        "src/middleware/nunjucksSetup.ts" 
      ],
      include: [
        "src/**/*.ts",
        "routes/**/*.ts",
        "middleware/**/*.ts",
        "utils/**/*.ts"
      ]
    },
  },
})