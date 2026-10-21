import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * The app's version, read from `package.json` and injected as a build-time constant.
 *
 * The release identity used to be hand-typed wherever it appeared and disagreed with
 * itself: the Footer badge read `v2.5.0-orbit`, the Settings export payload said
 * `2.5.0-coldlaunch`, and `package.json` — the one file a release actually versions —
 * said `0.0.0` (§9 row 8). Two of the three strings were user-visible and none of them
 * was the number the package declared.
 *
 * `define` replaces `__APP_VERSION__` textually at build time, so both call sites
 * compile to the same literal and there is no runtime lookup to fail or to drift. The
 * declaration for the global lives in `src/vite-env.d.ts`, which is what lets `tsc`
 * check the uses rather than treat the name as undefined.
 */
const pkg = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf-8')
) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version)
  },
  server: {
    port: 5173,
    strictPort: false
  },
  build: {
    target: 'es2022',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/@supabase/')) {
            return 'vendor-supabase';
          }
          if (id.includes('node_modules/lucide-react/')) {
            return 'vendor-icons';
          }
          if (id.includes('node_modules/canvas-confetti/') || id.includes('node_modules/qrcode/')) {
            return 'vendor-utils';
          }
        }
      }
    }
  }
})
