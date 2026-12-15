# HEIKO · Setup and troubleshooting

[Quick start](../../README.md) · [English](../en/guide.md) · [Deutsch](../de/guide.md) · [Polski](../pl/guide.md)

## Screenshots

The following pictures show version `0.13.2` in English. The Admin views come from a development instance with neutral, simulated W600 data, not from a user's heat pump. Technical state IDs remain unchanged across languages. `null` means no available value; compressor demand is an inferred compatibility indicator, not a verified independent request bit.

### VIS-Style Example

![English VIS-style example with simulated heat-pump values](../images/vis-example-en.png)

This is a layout idea for your own visualization, **not a bundled or importable VIS dashboard**. It has no live connection or control functions. Its [standalone HTML preview](../examples/vis-preview.html) supports `?lang=en`, `?lang=de` and `?lang=pl` when opened locally.

<details>
<summary>Adapter configuration, measurements and operating states</summary>

**Adapter configuration:** Safe offline development settings, not recommended settings for a real W600 connection. Accounts and device identifiers are empty; all connections and controls are disabled. Use the connection instructions below for your installation.

![English adapter configuration](../images/config-en.png)

**Created measurement states:** Names, descriptions, units and synthetic values as displayed by ioBroker Admin.

![English measurement data points](../images/data-en.png)

**Operating states:** Derived and measured indicators; missing simulator inputs remain `null`.

![English operating-state data points](../images/status-en.png)

</details>

## Compatibility

Validated against the reported HEIKO THERMAL 12 installation using a W600. The exact controller/W600 firmware is unknown; compatibility with other models, firmware, or optional sensors is not claimed.

The adapter is in ongoing productive use on a HEIKO THERMAL 12 installation, including communication and heat-pump control. Software checks and live upgrade verification are documented in [validation](validation.md).

## Quick Start

### Requirements

- Declared package floor: Node.js `>=22.22.2`; ioBroker metadata requires js-controller `>=6.0.11` and Admin `>=7.6.20`.
- ioBroker currently recommends Node.js 24 and npm 11; see [validation](validation.md) for this release's test scope and limits.
- A controller/W600 that uses the documented frame format and a network path from the W600 to the ioBroker host. Sensor names identify protocol fields; they do not guarantee that every sensor is fitted or reported.
- If transparent forwarding is enabled, outbound TCP access from the ioBroker host to `www.myheatpump.com:18899`.

### Installation and migration

- **Admin**, once listed in your selected repository, search for **heiko** under Adapters, install it and review the instance before pointing the W600 at it. Latest and Stable are separate channels.
- **Upgrade** to Node.js 22.22.2 or later before installing 0.14.3. Listener settings migrate to `bind` and `port`. Check the address, port, forwarding and retention after updating. Both forwarding and raw-frame retention default to off for new instances. Keep a backup of the old configuration for rollback.
- **Removal** requires restoring the original W600 route first. Stop and delete only the intended instance in Admin. Uninstall the adapter under Adapters when no instances are needed.

### npm and manual deployment

For a managed npm deployment, back up ioBroker and select the exact published version of [iobroker.heiko](https://www.npmjs.com/package/iobroker.heiko) in your deployment tool. For a manual offline transfer, download the matching .tgz from the [release](https://github.com/Zorax24/ioBroker.heiko/releases/latest), verify its SHA-256 and use the local archive as the package source. Complete instance setup through Admin. Keep an existing instance when upgrading.

## Connect The Heat Pump

1. Open the HEIKO instance configuration in ioBroker Admin. Choose a free TCP listener port (default `8899`) and decide whether to forward to MyHeatPump.
2. Save the W600's previous destination. Point its existing TCP client connection at your ioBroker host's reachable LAN/VPN address and the configured listener port.
3. Start the instance and wait for fresh measurements and settings. Check the connection and data timestamps before enabling direct writes.

The W600 initiates the connection. `0.0.0.0` is a listener bind address, never the W600 destination. ioBroker Admin's web port is a separate service. Do not expose the W600 listener to the internet.

Packaged defaults:

| Setting | Default | Meaning |
| --- | --- | --- |
| W600 bridge | Enabled | Accepts the W600's inbound TCP client connection |
| Listen address / port | `0.0.0.0:8899` | Adapter listener on the ioBroker host |
| Upstream forwarding | Disabled | Forwards to `www.myheatpump.com:18899` |
| `autoAckWithoutUpstream` | `false` | No local ACK unless explicitly opted in |
| `retainRawFrames` | `false` | Retains frame payloads in states and diagnostics |
| Direct W600 writes | Disabled | No adapter-originated W600 controls by default |
| MyHeatPump cloud API / cloud writes | Disabled / disabled | Separate API client and write permission are opt-in |

Before the first start, review the bind address and firewall. For a local-only test, use a loopback listener; for a real W600, allow only the required local network path and do not expose the listener to the public internet. The W600 acts as a TCP client and initiates the connection to the adapter. For example, `192.0.2.20` connecting to `192.0.2.10:8899` is documentation-only; `192.0.2.0/24` is reserved for examples.

After starting, check `info.bridgeListening`. Once the W600 connects, check `info.connection`, `bridge.activeClients`, `meta.last_seen` and, when forwarding is enabled, `bridge.upstreamConnected`. A socket connection alone does not establish that fresh telemetry is arriving. See [operations and troubleshooting](operations.md).

## Manufacturer Forwarding

```text
W600 TCP client -> ioBroker.heiko listener -> MyHeatPump device server
                         |                    www.myheatpump.com:18899
                         +-> passive frame decoding into ioBroker states
```

Configure forwarding in the instance settings:

- **On (`upstreamEnabled=true`):** relay the full W600 TCP stream to MyHeatPump and relay responses back. This includes device identifiers, measurements, operating states and settings. Manufacturer-originated commands may change the heat pump. The TCP relay is not encrypted by the adapter.
- **Off (`upstreamEnabled=false`):** do not open a manufacturer connection. Local decoding and enabled direct controls remain available. For local acknowledgements of valid CMD01/CMD02 frames, explicitly enable `autoAckWithoutUpstream`. Local ACKs do not emulate cloud/app access or delete data already held by the manufacturer.

The adapter forwards bytes unchanged while decoding a passive copy. `directWritesEnabled` and `cloudWritesEnabled` govern adapter-originated writes only; they do not filter forwarded manufacturer commands and are not firewall rules. The separate cloud API client is optional and is not required for the TCP relay or local W600 controls.

Use one adapter bridge instance per heat pump. Each bridge instance needs a unique listen port. Telemetry from multiple W600 clients shares the instance's ioBroker object namespace; direct writes require exactly one active W600 session and are rejected when the session is ambiguous. After reconnect, the first recognized CMD01 or CMD02 frame refreshes direct-write readiness for the new session.

## Daily Use And States

After a disconnect, treat measurements as unavailable. CMD01 readings expire after five minutes and CMD02 settings after one hour. Check quality as well as timestamps in automations. Direct control requires a recognized CMD01 or CMD02 payload (182 or 554 bytes respectively) in the current session. Even with raw control enabled, `command.rawHex` accepts only a single CRC-valid CMD06 or CMD07 read request.

Everyday controls are `control.power`, `control.mode`, `control.heatingSetpoint`, `control.coolingSetpoint` and `control.hotWaterSetpoint`. Enable direct W600 writes deliberately in the instance settings and check `control.directWriteReady` before using them. Writes are serialized and reported successful only after fresh matching settings readback; inspect the current value after a timeout before retrying.

With a heating curve, read `status.effectiveFlowSetpoint` for the effective flow target. `control.heatingSetpoint` is the fixed heating target used without the curve.

- `status.*`: operating mode/activity, reported compressor/fan/pump states, flow switch, defrost, and effective flow target.
- `realtime.*`: mapped measurements and `realtime.rawJson` for CMD01 values.
- `settings.*`: compact confirmed CMD02 values; `settings.rawJson` retains wire values.
- `confirmedSettings.*` / `Einstellungen.*`: 128 named settings-page fields mapped to CMD02; 125 are writable subject to catalog constraints and explicit write enablement.
- `bridge.*`, `meta.*`, `frames.*`, `diagnostics.*`: connection, freshness, frame, and protocol diagnostics.
- `control.*`, `writes.*`, `command.*`: control readiness/results, write records, and protocol commands.

`status.compressorDemand` is derived from a non-zero controller function code. It is an activity indication, not inverter-start authorization or relay feedback. `status.compressorRunning` separately reflects reported `realtime.Frequency > 0`; neither state proves electrical output or physical motor rotation. Unavailable values such as `-99`, NaN, or non-finite values are not zero readings.

Direct writes are disabled by default. The full settings catalog also contains service and protection parameters affecting pumps, valves, frost protection, auxiliary heaters and anti-legionella functions. Change those only with device-specific knowledge or qualified technical support. See [controls](controls.md) for mode values, ranges and confirmation rules.

## Updates, Backup And Removal

Use state IDs rather than display labels in scripts and visualizations. IDs are stable across the documented catalog comparison; since `0.12.0`, descriptive German parameter IDs replaced older `parNN` object IDs. Check legacy scripts, aliases, history, and dashboards when upgrading from an older version. See [MAPPING.md](../../MAPPING.md).

### Display language

State names, descriptions, and parameter groups are available in English, German and Polish. Select your ioBroker Admin language to see the corresponding display names. In Polish, examples include **Zadana temperatura chłodzenia**, **Częstotliwość sprężarki** and **Zadana temperatura zasilania bez krzywej grzewczej**. Selection labels include all three languages where applicable. The adapter logs in English. Error states may include translations and external messages.

Existing instances with the original parameter catalog keep their IDs. New installations use stable English paths, such as `confirmedSettings.circuit1.par023` for the cooling target. Existing `Einstellungen.*` IDs keep their original spelling, including ASCII variants. Use the actual ID in Admin when transferring scripts between instances.

Existing technical object IDs are not translated. For example, `Einstellungen.HeizKühlkreis1.KühlSolltemperatur` displays as **Cooling setpoint** in English, but its ID stays unchanged so scripts, aliases, history, and dashboards keep working. Use the display-name column in Admin when browsing the objects.

Before update or removal, back up ioBroker and record the instance configuration. For rollback, retain the previous adapter package and verify connection and telemetry freshness after restoring it. The `0.12.3` to `0.13.1` update and passive acceptance are recorded in [validation](validation.md); no controls were actuated and rollback was not tested. Before removing an active bridge, restore the W600's previous network route if it depended on this adapter.

## Troubleshooting And Support

| Symptom | Check |
| --- | --- |
| No W600 connection | TCP client destination, reachable LAN/VPN route, listener port and firewall. |
| Listener cannot start | Port already occupied or bind address missing on the ioBroker host. |
| Connection but no current data | `meta.last_seen`, `meta.last_setparams` and receive/update counters; a socket alone does not prove fresh telemetry. |
| Cloud forwarding unavailable | Forwarding setting, DNS and outbound access to `www.myheatpump.com:18899`. |
| Write rejected or unconfirmed | Write enablement, `control.directWriteReady`, reported range and fresh readback; do not retry blindly. |

More checks and recovery steps: [operations](operations.md). Report reproducible issues through [GitHub Issues](https://github.com/Zorax24/ioBroker.heiko/issues) with sanitized diagnostics.

## Privacy And Diagnostics

New instances discard raw frames by default. `retainRawFrames=false` suppresses raw frame/diagnostic payloads and write-log raw fields and clears retained frame/CMD05 history. It does not erase structured telemetry or operator-supplied `command.rawHex` and its result. Treat states and logs as sensitive; sanitize device identifiers, host details, raw data, and household telemetry before sharing.

## Documentation

- [Installation, operations, backup, and rollback](operations.md)
- [Controls and state semantics](controls.md)
- [Protocol and state mapping](../../MAPPING.md)
- [Validation scope and evidence](validation.md)
- [Third-party notices](../../THIRD_PARTY_NOTICES.md)
