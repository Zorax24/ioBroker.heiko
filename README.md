# ioBroker.heiko

[English](README.md) · [Deutsch](docs/de/README.md) · [Polski](docs/pl/README.md)

[![Release QA](https://github.com/Zorax24/ioBroker.heiko/actions/workflows/test-and-release.yml/badge.svg)](https://github.com/Zorax24/ioBroker.heiko/actions/workflows/test-and-release.yml) [![GitHub release](https://img.shields.io/github/v/release/Zorax24/ioBroker.heiko)](https://github.com/Zorax24/ioBroker.heiko/releases/latest) [![License](https://img.shields.io/github/license/Zorax24/ioBroker.heiko)](LICENSE)

Monitor your [HEIKO](https://heiko.pl/) heat pump locally in ioBroker. The **USR-W600** sends temperatures, compressor frequency and operating status directly to the adapter. You can also adjust the mode and setpoints after enabling control.

**Tested installation** · HEIKO THERMAL 12 with USR-W600. Other models and firmware versions are unverified.

**Minimum versions** · Node.js 22.22.2 · js-controller 6.0.11 · Admin 7.6.20

## Quick Start

1. **Install** **heiko** from **Admin → Adapters** once listed in your repository. Create one instance and restrict its listener to your trusted network.
2. **Connect** the W600. Save its original destination for rollback. Set the TCP client destination to the ioBroker host’s LAN address and port `8899` by default. Never enter `0.0.0.0` as the destination or expose the port to the internet.
3. **Verify** that the timestamps below advance and the measurements match your controller. A connection alone does not guarantee fresh readings. A value of `null` means unavailable.

**Using the manufacturer’s app?** Redirecting the W600 can interrupt it. Review [MyHeatPump forwarding](docs/en/guide.md#manufacturer-forwarding) first. Forwarding, cloud access and writes are off by default on new instances.

## What to check in Objects

| Under `heiko.0` | What it tells you |
| --- | --- |
| `info.bridgeListening` · `info.connection` | Listener ready · W600 connected |
| `meta.last_seen` · `meta.last_setparams` | Last contact · last settings update |
| `realtime.Tuo` · `status.effectiveFlowSetpoint` | Current outlet temperature · effective target |
| `control.directWriteReady` | Whether the adapter is ready for local writes |

Check [control limits](docs/en/controls.md) before enabling writes. Wait for a fresh matching readback before treating a change as successful.

**Since 0.16.0** · One W600 connection is accepted by default. Set `allowedSourceIp` to a single IPv4 or IPv6 address to restrict access. An empty field allows any address. An invalid address prevents startup of the listener. Enable `allowSecondClient` only for two-client monitoring. Two active clients disable local writes. Leave `allowReservedCommands` off. Commands 08 and 09 have undocumented effects.

**Upgrading to 0.15.0+** · Back up ioBroker first. Update scripts, aliases and dashboards from `Einstellungen.*` to `confirmedSettings.*` using the [ID table](docs/en/migration.md).

## Guides and support

[Setup and screenshots](docs/en/guide.md) · [Installation, troubleshooting and rollback](docs/en/operations.md) · [State mapping](docs/en/MAPPING.md) · [Test results](docs/en/validation.md)

Remove device IDs, addresses and private readings before [reporting an issue](https://github.com/Zorax24/ioBroker.heiko/issues).

Independent community project developed with AI assistance. [Home Assistant integration](https://github.com/Zorax24/home-assistant-heiko)

## Changelog

### 0.16.0 (2026-12-16)

- Accept one W600 client by default. Allow an optional second client and restrict connections to a configured source IP. Undocumented commands 08 and 09 now require separate opt-in.
- Register the listening TCP port on supported controllers. Schedule cloud polls after completion and skip unchanged object metadata.
- Use English option labels and adapter messages. Mark heater runtimes with the ioBroker minute unit m. State IDs and numeric values stay unchanged.
- Move the protocol mapping to docs/en and update the setup guides.

### 0.15.0 (2026-12-16)

- Breaking change: settings move from Einstellungen.* to confirmedSettings.*. Back up ioBroker and update scripts, aliases and dashboards using the migration table.
- Migrate confirmed values and custom settings once. Mark migrated readings as stale until fresh data arrives. Never replay pending commands.
- Preserve history configuration when readings disappear, correct state roles and declare optional cloud access.
- Simplify the guides, document installation through Admin and remove unused code.

### 0.14.3 (2026-12-15)

- Show controller setup and database startup in the integration test logs for ioBroker review. Adapter behavior is unchanged.

### 0.14.2 (2026-12-15)

- Require a successful test run on the release tag before publishing. Adapter behavior is unchanged.

### 0.14.1 (2026-12-15)

- Update the installation guide and consolidate the release notes in the README. No changes to heat pump controls.
- Use GitHub Actions for npm publishing with a verifiable build origin.

### 0.14.0 (2026-12-15)

- Require Node.js 22.22.2 or later and migrate listener settings to `bind` and `port`.
- Disable upstream forwarding and raw-frame retention by default on new instances.
- Use portable IDs on new instances and preserve existing parameter IDs. Translate object names and descriptions and align state roles with ioBroker.
- Apply the same 16–24 °C whole-degree cooling limits to both local write paths.
- Limit raw requests to reads and check frame shape and telemetry freshness.

### 0.13.2

- Add Polish configuration labels, display names and descriptions for all 128 parameters, telemetry and operating/control states.
- Add Polish selection labels and a Polish quick-start guide. Existing object IDs, numeric options, ranges and control behavior remain unchanged.
- Extend offline translation and installed-object checks. Diagnostic messages and vendor/OS errors retain their existing languages.

[Earlier releases](CHANGELOG_OLD.md)

## License

[MIT License](LICENSE)

Copyright (c) 2026-2027 Zorax24 <zorax245@gmail.com>

[Third-party notices](THIRD_PARTY_NOTICES.md)
