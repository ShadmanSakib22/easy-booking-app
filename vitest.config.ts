import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    include: ['lib/firebase/__tests__/**/*.test.ts'],
    testTimeout: 30000,
  },
})
