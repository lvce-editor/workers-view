# Application integration tests

These scenarios moved from `lvce-editor` to `lvce-editor/workers-view`. They run with this repository's build linked into the application, without building the application from source.

Build this repository and install Chromium, then run:

```sh
npm run build
npm run e2e:integration
npm run e2e:electron
```

`e2e:integration` runs the scenarios in `src` in the browser with `@lvce-editor/server`. `e2e:electron` downloads the Lvce Electron release matching `@lvce-editor/server` into `packages/e2e/.test-with-playwright/electron` and runs the tests in `../electron/src` against it. Both link `.tmp/dist` (see `../e2e.config.js`), so the application loads the local Workers view instead of its bundled version. On Linux without a display, use `xvfb-run -a npm run e2e:electron`.

The Electron test checks that the linked build is loaded, CPU is hidden by default, heap usage remains visible, memory sessions are cached, view disposal and reopening work, and heap snapshots remain available.
