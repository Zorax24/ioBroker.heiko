export type ParsedTelemetryValue = number | string | boolean | null;

export function stringifyPayload(value: unknown): string {
    if (typeof value === 'string') {
        return value;
    }
    if (value === null) {
        return 'null';
    }
    if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'bigint') {
        return value.toString();
    }
    return JSON.stringify(value) ?? Object.prototype.toString.call(value);
}
