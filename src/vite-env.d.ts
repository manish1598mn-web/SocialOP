/// <reference types="vite/client" />

/**
 * The app version, injected at build time from `package.json` by `define` in
 * `vite.config.ts`.
 *
 * Declared here because Vite's `define` is a textual substitution with no type attached:
 * without this the identifier is an unresolved name and every use fails `tsc`. Declaring
 * it as a `string` rather than `any` is what makes a typo like `__APP_VERSOIN__` a compile
 * error instead of a blank badge at runtime.
 *
 * `tsconfig.app.json` lists its `types` explicitly (`vite/client`, `vitest/globals`), so
 * this file is how the global reaches the app — nothing in `node_modules/@types` covers it.
 */
/* eslint-disable no-underscore-dangle */
declare const __APP_VERSION__: string;
