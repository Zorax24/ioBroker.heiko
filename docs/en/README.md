# HEIKO user guide

[English](README.md) · [Deutsch](../de/README.md) · [Polski](../pl/README.md)

HEIKO receives readings from the USR-W600 on your local network. MyHeatPump access is optional and disabled by default. Local monitoring works without a cloud account.

1. Follow the [quick start](../../README.md#quick-start). Install through ioBroker Admin once HEIKO is listed in the selected repository.
2. Check the bind address and port before directing the W600 to the listener. Keep it on a trusted network. Verify `info.bridgeListening`, `info.connection` and the timestamp of the last reading.
3. Check [controls and limits](controls.md) before enabling writes. After the next update, new instances will use `confirmedSettings.*`. Existing `Einstellungen.*` paths remain unchanged.
4. Back up the instance before updates. A missing reading is represented by an acknowledged null. The state and its history settings remain available.

[Setup and screenshots](guide.md) · [Operations and rollback](operations.md) · [Test coverage](validation.md) · [Protocol mapping](../../MAPPING.md)
