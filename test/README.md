# Offline Integration Fixtures

The cached-frame republish integration case requires `retainRawFrames=true`. With retention disabled, the adapter does not keep the `frames.cmd_01` and `frames.cmd_02` payloads needed for republishing. Test fixtures use synthetic W600 frames and loopback-only sockets.

Run `npm run build` and `npm run test:integration` to test the packed adapter on a disposable controller. The standard entry point is `test/integration.js`. Set `HEIKO_RELEASE_TARBALL` to test an existing package. For a separate process-tree timeout, run `node scripts/run-offline-integration.cjs` with that variable set. On hosted macOS the occupied-port case is pending. It runs locally and on Windows and Linux CI.
