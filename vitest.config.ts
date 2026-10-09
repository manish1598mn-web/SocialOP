import { readFileSync } from 'node:fs';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/**
 * The same build-time version constant `vite.config.ts` defines.
 *
 * It has to be repeated here because this config is standalone — Vitest reads this file
 * in preference to `vite.config.ts`, so a `define` that lives only there would leave
 * `__APP_VERSION__` an unresolved identifier in every test that renders a component
 * printing it. The *source* is still one file, `package.json`; only the injection is
 * per-config.
 */
const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
) as { version: string };

// Test runner config, kept separate from vite.config.ts so the app build stays untouched.
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version)
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    testTimeout: 15000,
    css: false,
    coverage: {
      provider: 'v8',
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.{test,spec}.{ts,tsx}',
        'src/test/**',
        'src/**/*.d.ts',
      ],
    },
  },
});
