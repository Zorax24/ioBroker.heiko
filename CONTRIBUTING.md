# Contributing to HEIKO

Check [existing issues](https://github.com/Zorax24/ioBroker.heiko/issues) and describe the observed behaviour before proposing a change. Follow [SECURITY.md](SECURITY.md) for private reports.

From a fresh checkout with Node.js 24 and npm 11, run:

```sh
npm ci
npm run build
npm run check
npm run lint
npm test
npm run test:regressions
npm run test:integration
```

Use loopback, mocks and synthetic frames. Do not connect tests to a device, live ioBroker, or a manufacturer endpoint. Add a regression test that fails before your fix. For protocol changes, document field offsets, units, range evidence and readback semantics in [MAPPING.md](docs/en/MAPPING.md). Leave unverified fields read-only. Distinguish sending a command from receiving a fresh matching response.

Keep state IDs, enum keys, credentials and existing installation settings compatible. Explain any unavoidable migration and recovery steps. Update the English, German and Polish guides and applicable Admin translations. Add a changelog entry. Note AI assistance, tests run and limitations in the pull request. Only submit material you may distribute under the project license.
