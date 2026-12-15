# Security and privacy

Please report security issues privately to Zorax24. On the [Security page](https://github.com/Zorax24/ioBroker.heiko/security), use **Report a vulnerability** if available. If private reporting is unavailable, open an issue requesting a private contact method without disclosing any technical details.

Include the affected adapter and controller versions, expected behaviour, impact and a minimal reproduction using synthetic inputs. Never attach credentials, raw frames, device identifiers, network addresses, backups, or unredacted logs. Do not reproduce an issue on a running heating system.

The maintainer investigates reports against the latest release. Backports are not guaranteed. Please coordinate disclosure with the maintainer.

## Deployment

Restrict the TCP listener to the intended W600 on a trusted network. The relay carries unencrypted traffic and can pass commands in both directions even when adapter writes are disabled. Disable forwarding and the separate API for local-only use. Limit ioBroker access to command states, logs, backups and history. After accidental disclosure, revoke credentials at the provider and check stored copies.
