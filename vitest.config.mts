import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    include: ['tests/**/*.test.ts'],
    coverage: {
      include: ['functions/**/*.ts'],
      thresholds: {
        100: true,
      },
    },
  },
});
