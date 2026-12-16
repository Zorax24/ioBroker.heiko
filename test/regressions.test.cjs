'use strict';

const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const { MyHeatPumpCloudClient, MyHeatPumpCloudError } = require('../build/lib/cloud.js');
const { normalizeDirectCoolingTarget } = require('../build/lib/control.js');
const {
    PARAMETER_DEFINITIONS,
    PARAMETER_SECTIONS,
    portableId,
    parameterId,
    PARAMETER_MOVES,
    normalizeConfirmedParameterValue,
} = require('../build/lib/parameter-catalog.js');
const { OBJECT_LOCALIZATION } = require('../build/lib/object-localization.js');
const { REALTIME_FIELDS, SETTINGS_FIELDS } = require('../build/lib/definition.js');
const { polishText } = require('../build/lib/polish.js');
const {
    corruptCrc,
    makeCommandFrame,
    makeDeviceFrame,
    makeRealtimeFrame,
    TEST_MN_B,
} = require('./helpers/offline-w600.cjs');

const PARAMETER_BY_STATE_ID = new Map(PARAMETER_DEFINITIONS.map((field) => [field.stateId, field]));

describe('offline regressions', () => {
    it('uses one stable ID per field in fresh, ASCII and original namespaces', () => {
        const english = parameterId;
        const ids = new Set();
        for (const field of PARAMETER_DEFINITIONS) {
            assert.equal(PARAMETER_MOVES.get(field.stateId), english(field.stateId));
            assert.equal(PARAMETER_MOVES.get(portableId(field.stateId)), english(field.stateId));
            const id = english(field.stateId);
            assert.equal(id, `confirmedSettings.${field.legacySectionId}.par${String(field.number).padStart(3, '0')}`);
            ids.add(id.toLowerCase());
        }
        assert.equal(ids.size, 128);
        assert.equal(english('Einstellungen.HeizKühlkreis1.HeizkurveAktivieren'), 'confirmedSettings.circuit1.par024');
        assert.equal(parameterId('Einstellungen'), 'confirmedSettings');
    });

    it('keeps ASCII parameter IDs unique and portable without altering the historical catalog', () => {
        const ids = PARAMETER_DEFINITIONS.map(({ stateId }) => portableId(stateId));
        assert.equal(new Set(ids).size, 128);
        assert.ok(ids.every((id) => /^[A-Za-z0-9_.-]+$/.test(id)));
        assert.ok(PARAMETER_BY_STATE_ID.has('Einstellungen.HeizKühlkreis1.KühlSolltemperatur'));
        assert.ok(ids.includes('Einstellungen.HeizKuehlkreis1.KuehlSolltemperatur'));
    });

    it('translates every catalog, telemetry and diagnostic label and description into Polish', () => {
        const texts = [
            ...PARAMETER_DEFINITIONS.flatMap((field) => [field.nameEn, field.descriptionEn]),
            ...PARAMETER_SECTIONS.map((section) => section.nameEn),
            ...[...REALTIME_FIELDS, ...SETTINGS_FIELDS].flatMap((field) => [field.nameEn, field.descriptionEn]),
            ...Object.values(OBJECT_LOCALIZATION)
                .flatMap((text) => [text.name.en, text.desc?.en])
                .filter(Boolean),
        ];
        for (const english of texts) {
            assert.notEqual(polishText(english), english, `missing Polish translation: ${english}`);
        }
        const fs = require('node:fs');
        const en = JSON.parse(fs.readFileSync(path.join(__dirname, '../admin/i18n/en.json'), 'utf8'));
        const pl = JSON.parse(fs.readFileSync(path.join(__dirname, '../admin/i18n/pl.json'), 'utf8'));
        assert.deepEqual(Object.keys(pl).sort(), Object.keys(en).sort());
        for (const [key, label] of Object.entries(pl)) {
            assert.ok(label.trim(), key);
            assert.notEqual(label, en[key], key);
        }
    });

    it('provides English and German labels for the complete parameter and telemetry catalog', () => {
        assert.equal(PARAMETER_DEFINITIONS.length, 128);
        for (const field of [...PARAMETER_DEFINITIONS, ...REALTIME_FIELDS, ...SETTINGS_FIELDS]) {
            assert.ok(field.name?.trim(), `${field.stateId || field.rawId}: German name`);
            assert.ok(field.nameEn?.trim(), `${field.stateId || field.rawId}: English name`);
            assert.ok(field.description?.trim(), `${field.stateId || field.rawId}: German description`);
            assert.ok(field.descriptionEn?.trim(), `${field.stateId || field.rawId}: English description`);
        }
        for (const section of PARAMETER_SECTIONS) {
            assert.ok(section.name.trim(), `${section.id}: German channel name`);
            assert.ok(section.nameEn.trim(), `${section.id}: English channel name`);
        }
        for (const [id, text] of Object.entries(OBJECT_LOCALIZATION)) {
            assert.ok(text.name.en.trim(), `${id}: English name`);
            assert.ok(text.name.de.trim(), `${id}: German name`);
            if (text.desc) {
                assert.ok(text.desc.en.trim(), `${id}: English description`);
                assert.ok(text.desc.de.trim(), `${id}: German description`);
            }
        }
    });

    it('uses neutral frames with independently fixed CRC bytes', () => {
        const request = makeCommandFrame({ command: 0x06 });
        assert.equal(request.toString('hex'), '55aa01020000000001010100064e2c3a');

        const deviceContext = makeDeviceFrame({ command: 0x03, mn: TEST_MN_B });
        assert.equal(deviceContext.toString('hex'), 'aa550102000000000201010003ca2f3a');

        const realtime = makeRealtimeFrame();
        assert.equal(require('../build/lib/protocol.js').extractFrames(realtime).frames[0].crcOk, true);
        assert.equal(require('../build/lib/protocol.js').extractFrames(deviceContext).frames[0].crcOk, true);
        assert.equal(require('../build/lib/protocol.js').extractFrames(corruptCrc(realtime)).frames[0].crcOk, false);
    });

    it('rejects booleans for numeric catalog values but accepts explicit booleans for boolean values', () => {
        const numeric = PARAMETER_BY_STATE_ID.get('Einstellungen.HeizKühlkreis1.KühlSolltemperatur');
        const boolean = PARAMETER_BY_STATE_ID.get('Einstellungen.Schnelleinstellungen.EinAus');
        assert.ok(numeric);
        assert.ok(boolean);
        assert.throws(() => normalizeConfirmedParameterValue(numeric, true), /numeric value/i);
        assert.throws(() => normalizeConfirmedParameterValue(numeric, false), /numeric value/i);
        assert.equal(normalizeConfirmedParameterValue(boolean, true), 1);
        assert.equal(normalizeConfirmedParameterValue(boolean, false), 0);
    });

    it('rejects empty and out-of-range direct cooling values', () => {
        assert.throws(() => normalizeDirectCoolingTarget(''), /numeric/i);
        assert.throws(() => normalizeDirectCoolingTarget(false), /numeric/i);
        assert.throws(() => normalizeDirectCoolingTarget(15), /16 through 24/i);
        assert.equal(normalizeDirectCoolingTarget(16), 16);
        assert.equal(normalizeDirectCoolingTarget(24), 24);
        assert.throws(() => normalizeDirectCoolingTarget(25), /16 through 24/i);
    });

    it('bounds an unresponsive cloud authentication request without using the network', async () => {
        const fetchImpl = (_input, init) =>
            new Promise((_resolve, reject) => {
                init.signal.addEventListener(
                    'abort',
                    () => {
                        const error = new Error('synthetic fetch aborted');
                        error.name = 'AbortError';
                        reject(error);
                    },
                    { once: true },
                );
            });
        const client = new MyHeatPumpCloudClient({
            region: 'EU',
            username: 'fixture-user',
            password: 'fixture-password',
            timeoutMs: 40,
            fetchImpl,
        });
        const started = Date.now();
        await assert.rejects(
            client.discoverControl(),
            (error) => error instanceof MyHeatPumpCloudError && /timed out after 40 ms/.test(error.message),
        );
        assert.ok(Date.now() - started < 1_000, 'authentication timeout should remain bounded');
    });

    it('blocks non-loopback socket overloads before delegating and pins localhost to IPv4 loopback', () => {
        const guardPath = path.join(__dirname, 'helpers', 'loopback-only.cjs');
        const probe = String.raw`
            const net = require('node:net');
            let originalCalls = 0;
            let delegatedArgs;
            net.Socket.prototype.connect = function (...args) {
                originalCalls++;
                delegatedArgs = args;
                const error = new Error('sentinel original connect reached');
                error.code = 'ORIGINAL_CONNECT_REACHED';
                throw error;
            };
            require(${JSON.stringify(guardPath)});
            const socket = new net.Socket();
            const blockedCalls = [
                [[{ port: 18899, host: '198.51.100.23' }]],
                [[18899, '198.51.100.23']],
                [18899, '198.51.100.23'],
                [18899, { host: '198.51.100.23' }],
                ['/tmp/non-loopback-ipc.sock'],
            ];
            for (const args of blockedCalls) {
                let error;
                try { socket.connect(...args); } catch (caught) { error = caught; }
                if (!error || error.code !== 'EACCES') throw new Error('non-loopback overload was not rejected');
            }
            if (originalCalls !== 0) throw new Error('blocked target reached original connect');
            try { socket.connect([{ port: 1, host: 'localhost', lookup: () => { throw new Error('DNS lookup used'); } }]); }
            catch (error) {
                if (error.code !== 'ORIGINAL_CONNECT_REACHED') throw error;
            }
            if (originalCalls !== 1 || delegatedArgs[0].host !== '127.0.0.1' || delegatedArgs[0].lookup) {
                throw new Error('localhost was not pinned to numeric IPv4 loopback');
            }
            process.stdout.write('guard-probe-ok');
        `;
        const output = execFileSync(process.execPath, ['-e', probe], { encoding: 'utf8' });
        assert.equal(output, 'guard-probe-ok');
    });
});

// Load the compiled entry with a minimal adapter base. No real controller or device is contacted.
describe('listener and polling safeguards', () => {
    const { EventEmitter, once } = require('node:events');
    const net = require('node:net');
    const { reserveLoopbackPort } = require('./helpers/offline-w600.cjs');
    let create;
    before(() => {
        const core = require.resolve('@iobroker/adapter-core');
        const entry = require.resolve('../build/main.js');
        const oldCore = require.cache[core];
        const oldEntry = require.cache[entry];
        try {
            require.cache[core] = { loaded: true, exports: { Adapter: EventEmitter } };
            delete require.cache[entry];
            create = require(entry);
        } finally {
            if (oldCore) {
                require.cache[core] = oldCore;
            } else {
                delete require.cache[core];
            }
            if (oldEntry) {
                require.cache[entry] = oldEntry;
            } else {
                delete require.cache[entry];
            }
        }
    });
    let adapter;
    beforeEach(() => {
        adapter = create();
        adapter.config = { bind: '127.0.0.1', controlEnabled: true };
        adapter.log = { warn() {}, info() {}, error() {} };
        adapter.setStateChangedAsync = async () => {};
    });
    afterEach(() => adapter.stopBridge());

    it('declares the actual port only after listen and survives a rejected registration', async () => {
        assert.equal(require('../io-package.json').common.declareUsedResources, true);
        const port = (adapter.config.port = await reserveLoopbackPort());
        const calls = [];
        adapter.registerUsedResource = async (...args) => {
            calls.push([adapter.bridgeServer.listening, ...args]);
            throw new Error('registry unavailable');
        };
        let warning;
        adapter.log.warn = (message) => {
            warning = message;
        };
        adapter.startBridge();
        assert.equal(calls.length, 0);
        await once(adapter.bridgeServer, 'listening');
        await Promise.all(adapter.controlTasks);
        assert.deepEqual(calls, [[true, 'tcpPort', { port, bind: '127.0.0.1' }]]);
        assert.match(warning, /registry unavailable/);
        assert.ok(adapter.bridgeServer.listening);
        assert.equal(adapter.bridgeServer.maxConnections, 1);
    });

    it('works on older controllers and fails closed on malformed source IPs', async () => {
        await adapter.registerListener(8899, '127.0.0.1');
        adapter.config.allowedSourceIp = 'invalid';
        adapter.startBridge();
        assert.ok(!adapter.bridgeServer);
    });

    it('rejects a disallowed loopback address before creating a session', async () => {
        const port = (adapter.config.port = await reserveLoopbackPort());
        adapter.config.allowedSourceIp = '127.0.0.2';
        let accepted = false;
        adapter.handleUnitConnection = (socket) => {
            accepted = true;
            socket.destroy();
        };
        adapter.startBridge();
        await once(adapter.bridgeServer, 'listening');
        const socket = net.connect(port, '127.0.0.1');
        try {
            await new Promise((resolve, reject) => {
                socket.once('close', resolve);
                socket.once('error', (error) => {
                    if (error.code !== 'ECONNRESET') {
                        reject(error);
                    }
                });
            });
            assert.equal(accepted, false);
        } finally {
            socket.destroy();
        }
    });

    it('blocks both undocumented commands unless explicitly enabled', async () => {
        const errors = [];
        adapter.setCommandError = async (message) => errors.push(message);
        for (const id of ['08', '09']) {
            await adapter.runControlCommand(`reserved${id}`, `reserved_${id}`);
            assert.match(errors.at(-1), /Undocumented commands/);
        }
        adapter.config.allowReservedCommands = true;
        await adapter.runControlCommand('reserved08', 'reserved_08');
        assert.match(errors.at(-1), /No active W600/);
        adapter.config.controlEnabled = false;
        await adapter.runControlCommand('reserved09', 'reserved_09');
        assert.match(errors.at(-1), /Adapter commands are disabled/);
    });

    it('skips unchanged metadata, retries failed writes and updates only the changed object', async () => {
        const writes = [];
        const snapshot = {
            bindings: {
                mode: { options: [{ value: 1, name: 'Heating' }] },
                heatingSetpoint: { min: 20, max: 50, unit: '°C' },
                coolingSetpoint: {},
            },
        };
        adapter.getObjectAsync = async (id) => ({
            type: 'state',
            common:
                id === 'control.mode'
                    ? { states: { 0: 'Standby', 1: 'Heating' } }
                    : { min: 20, max: 50, unit: '°C', custom: { history: true } },
        });
        adapter.extendObjectAsync = async (...args) => {
            writes.push(args);
        };
        await adapter.applyCloudControlObjectMetadata(snapshot);
        assert.equal(writes.length, 0);
        snapshot.bindings.heatingSetpoint.max = 51;
        const write = adapter.extendObjectAsync;
        adapter.extendObjectAsync = async () => {
            throw new Error('offline');
        };
        await assert.rejects(adapter.applyCloudControlObjectMetadata(snapshot), /offline/);
        adapter.extendObjectAsync = write;
        await adapter.applyCloudControlObjectMetadata(snapshot);
        await adapter.applyCloudControlObjectMetadata(structuredClone(snapshot));
        assert.deepEqual(writes, [['control.heatingSetpoint', { common: { min: 20, max: 51, unit: '°C' } }]]);
    });

    it('waits for completion, serializes manual syncs and cancels polling on unload', async () => {
        Object.assign(adapter.config, { cloudControlEnabled: true, cloudSyncIntervalSec: 1 });
        const timers = new Set();
        adapter.setTimeout = (fn, delay) => {
            timers.add(fn);
            assert.equal(delay, 15000);
            return fn;
        };
        adapter.clearTimeout = (id) => timers.delete(id);
        const slow = Promise.withResolvers();
        let calls = 0;
        adapter.resolveCloudDeviceSelector = () => 'fixture';
        adapter.cloudClient = {
            discoverControl: () => {
                calls++;
                return slow.promise;
            },
            clearSession() {},
        };
        adapter.applyCloudControlSnapshot = async () => {};
        adapter.updateCloudWriteReadiness = async () => {};
        adapter.clearCloudControlValues = async () => {};
        const running = adapter.syncCloudControl();
        await adapter.syncCloudControl();
        await new Promise((resolve) => setImmediate(resolve));
        assert.equal(calls, 1);
        assert.equal(timers.size, 0);
        slow.resolve({});
        await running;
        assert.equal(timers.size, 1);
        adapter.cloudClient.discoverControl = async () => {
            throw new Error('offline');
        };
        await adapter.syncCloudControl();
        assert.equal(timers.size, 1);
        adapter.unloading = true;
        adapter.stopCloudControl();
        assert.equal(timers.size, 0);
    });
});
