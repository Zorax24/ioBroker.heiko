'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { checkObjectStructure } = require('@iobroker/repochecker/lib/objectStructure');

const objects = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const ids = Object.keys(objects);
assert.ok(ids.includes('heiko.0.info.connection'));
assert.ok(ids.every((id) => id.startsWith('heiko.0.') && !('val' in objects[id])));
const parameters = ids.filter(
    (id) => /^heiko\.0\.confirmedSettings\./.test(id) && objects[id].native?.officialFieldName,
);
assert.ok(!ids.some((id) => id.startsWith('heiko.0.Einstellungen')));
assert.equal(parameters.length, 128);
assert.equal(parameters.filter((id) => objects[id].common.write).length, 125);
const result = checkObjectStructure(objects, 'heiko');
const blockers = [...result.errors, ...result.warnings.filter(({ code }) => code === 'W1001' || code === 'W3001')];
console.log(`${result.objectCount} objects, ${result.errors.length} errors, ${result.warnings.length} warnings`);
for (const issue of [...result.errors, ...result.warnings]) {
    console.log(issue.code, issue.message);
}
assert.equal(blockers.length, 0, 'Object export does not meet the Latest review criteria');
