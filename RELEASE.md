# HEIKO release runbook

## Prepare a candidate

Work on a clean topic branch. Fetch origin and check existing tags, GitHub releases and npm versions. Never reuse a published version. Use a patch for compatible fixes, a minor for new features or changes to pre-1.0 defaults, and document breaking changes explicitly. Check controller, Admin, Node and adapter-core requirements before each release.

```sh
git fetch origin --tags
git status --short
git tag --list
npm view iobroker.heiko versions --json
npm version 0.14.3 --no-git-tag-version
```

The version command is an example for a checkout still on 0.14.2. Change common.version and add translated common.news in io-package.json. Keep at most seven entries. Update the changelog in README.md, and the localized guides. Keep older entries in CHANGELOG_OLD.md. Use the matching level-three heading and English release notes from the packaged README.md as the body of the release commit. The ioBroker deploy action reads this body. The workflow compares it with the packaged notes before publishing. Replace the unreleased marker with the actual release date only after approval and repeat all checks on that exact commit. Do not promise hardware compatibility without evidence. Check updated mappings against the verified catalog. Review the npm dependency diff. Release-script is optional. Its tag and push steps are intentionally outside local preparation.

## Verify the exact archive

Use a disposable controller with no device, production or real cloud configuration. Bash example, from the project root, on Node 24 with npm 11.12.1. On Windows use npm.cmd and set the environment variables in PowerShell.

```sh
set -eu
npm ci
npm run build
npm run check
npm run lint
npm test
npm run test:regressions
npm audit --omit=dev
npm audit --audit-level=high
npm pack --dry-run --json --ignore-scripts
export HEIKO_QA_DIR="$(mktemp -d)"
version=$(node -p "require('./package.json').version")
export HEIKO_RELEASE_TARBALL="$HEIKO_QA_DIR/iobroker.heiko-$version.tgz"
npm pack --pack-destination "$HEIKO_QA_DIR"
node scripts/verify-release-package.cjs "$HEIKO_RELEASE_TARBALL"
tar -tzf "$HEIKO_RELEASE_TARBALL"
sha256sum "$HEIKO_RELEASE_TARBALL"
npm publish "$HEIKO_RELEASE_TARBALL" --access public --dry-run
DEBUG='testing:integration:AdapterSetup,testing:integration:ControllerSetup,testing:integration:DBConnection' HEIKO_TEST_CONTROLLER_VERSION=8.0.0 npm run test:integration
npx --yes @iobroker/repochecker@5.24.4 https://github.com/Zorax24/ioBroker.heiko --local
```

Before tagging, compare the integration logs of every release branch job with the expected lines in the current ioBroker repository checker. Keep setup logging limited to the isolated test controller. Review all findings, including development dependencies. A missing npm package cannot be resolved before first publication. Review heiko.0.json in the QA directory manually for identifiers before using it as a review attachment. Keep QA exports outside the package. Verify admin labels, port conflicts, a 0.13.2 upgrade, two independent instances and the shutdown path. Never point a simulator at hardware. Check the [live checker](https://adapter-check.iobroker.in/) again on the public revision.

## Approval and first publication

Require explicit approval for GitHub push, release and npm. Push the reviewed release branch first and review the matrix results in Test and Release. Use the tested Linux Node 24 artifact, verify its digest independently and retain the exact bytes. Stop if the tarball differs. Coordinate a release window without concurrent pushes. Check GitHub and npm for existing tags and versions again.

For a new package use the maintainer's interactive npm login and 2FA in a trusted terminal. A 404 is no reservation. Check npm account settings in the browser. The following commands are **publication actions**, never part of a dry run.

```sh
npm login --registry=https://registry.npmjs.org/
npm whoami
npm publish "$HEIKO_RELEASE_TARBALL" --access public --registry=https://registry.npmjs.org/
npm view "iobroker.heiko@$version" dist.integrity dist.tarball
npm dist-tag ls iobroker.heiko
npm owner ls iobroker.heiko
```

Compare registry integrity with the pack JSON. Test installation from the registry on an isolated controller, start, stop, update and remove it. Only then create a GitHub release for the approved commit. Attach the same archive and SHA256SUMS, use the matching English changelog section and verify the downloads. Never report manual publication as OIDC provenance.

## Subsequent releases

After separate permissions approval, configure [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) for Zorax24/ioBroker.heiko, test-and-release.yml and npm-production. Require a protected main branch, GitHub-hosted runner, environment reviewer and explicit direct publishing permission. Verify current npm requirements and complete the first trusted run within the activation period. Do not store an npm token.

1. Verify the approved commit and SHA-256 against the tested-package artifact from the release branch. Confirm the version is unused on GitHub and npm. With approval, fast-forward main to that exact commit under the repository policy. Wait for the main checks to pass.
2. Push a new lightweight tag from the authenticated maintainer checkout with `git push origin "$approved_commit:refs/tags/v$version"`. Never force a push. The tag must point directly to the approved commit. Creating it inside the release workflow with GITHUB_TOKEN would suppress the tag push tests required by ioBroker.
3. Wait for Test and Release to succeed on the tag with event push. Compare the tag artifact to the approved archive. A manual run on the tag cannot replace this check. If infrastructure fails, rerun the failed jobs on the original push. Never move or delete the tag.
4. Dispatch Test and Release on the same main commit with publish enabled, the approved version and its lowercase SHA-256. Verify the commit and artifact again before approving npm-production. The job checks the archive, tag, successful tag push and absence of an existing release. The standard ioBroker deploy action rebuilds the package with npm 11. The rebuild must match the approved SHA-256 before publication. The workflow attaches the tested archive and checksum to the new release. Tag pushes alone run QA only.
5. Verify the published provenance, downloads and installation. If npm succeeds but GitHub creation fails, verify the registry and complete only the missing GitHub release manually with the existing tag.

## ioBroker and rollback

Follow [ioBroker.repositories](https://github.com/ioBroker/ioBroker.repositories). Obtain separate approval for ownership changes, confirm the invitation was accepted and check for existing requests before using either iobroker.dev or addToLatest. Attach a sanitized object dump, QA and checker evidence. Track actual inclusion and forum feedback. Submit Stable only after the documented test phase and separate approval.

For a faulty release stop rollout. Inform users through approved channels. Preserve configuration and object backups before updates. When reverting to 0.13.x restore the previous native listenHost and listenPort from backup before starting the older adapter, verify forwarding and raw logging explicitly and leave writes off until tested. Publish a corrected higher version through the same review. With authorization deprecate the bad npm version and restore the previous dist-tag if it exists. Coordinate any Stable pin with maintainers. Never overwrite tags, unpublish history or replay pending writes.
