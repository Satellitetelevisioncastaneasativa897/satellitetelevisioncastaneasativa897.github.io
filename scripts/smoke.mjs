// Smoke test for the browser tools: bundles the logic behind /ferramentas with
// the vendored library (the same aliases the VitePress config uses) and runs it
// in Node against known CPFs. Run with `npm test`.
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tools = join(root, 'site', '.vitepress', 'theme', 'tools');
const out = await mkdtemp(join(tmpdir(), 'capibr-smoke-'));
const outfile = join(out, 'tools.mjs');

await build({
    stdin: {
        contents: [
            `export * from ${JSON.stringify(join(tools, 'cpf.ts'))};`,
            `export { reasonText } from ${JSON.stringify(join(tools, 'reasons.ts'))};`,
            `export { ReasonCode } from '@capibr/core';`,
        ].join('\n'),
        resolveDir: root,
        loader: 'ts',
    },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'error',
    alias: {
        '@capibr/core': join(root, 'vendor', 'capibr', 'core', 'src', 'index.ts'),
        '@capibr/cpf': join(root, 'vendor', 'capibr', 'cpf', 'src', 'index.ts'),
    },
});

const { inspectCpf, generateCpfs, reasonText, ReasonCode } = await import(
    pathToFileURL(outfile).href
);

let checks = 0;
function check(name, fn) {
    fn();
    checks++;
    console.log(`ok ${checks} - ${name}`);
}

check('529.982.247-25 is valid, region ES-RJ', () => {
    const r = inspectCpf('529.982.247-25');
    assert.equal(r.valid, true);
    assert.equal(r.reason, null);
    assert.equal(r.normalized, '52998224725');
    assert.equal(r.formatted, '529.982.247-25');
    assert.equal(r.region, 'ES-RJ');
    assert.deepEqual(r.regionStates, ['ES', 'RJ']);
    assert.deepEqual(r.meta, { uf: 'ES-RJ' });
});

check('52998224725 is formatted', () => {
    assert.equal(inspectCpf('52998224725').formatted, '529.982.247-25');
});

check('111.111.111-11 is known_invalid', () => {
    const r = inspectCpf('111.111.111-11');
    assert.equal(r.valid, false);
    assert.equal(r.reason, 'known_invalid');
    assert.ok(r.reasonText);
    assert.equal(r.meta, null);
});

check('529.982.247-24 is bad_check_digit', () => {
    assert.equal(inspectCpf('529.982.247-24').reason, 'bad_check_digit');
});

check('5299822472 is wrong_length', () => {
    assert.equal(inspectCpf('5299822472').reason, 'wrong_length');
});

check('every reason code has a pt-BR explanation', () => {
    for (const code of Object.values(ReasonCode)) {
        assert.ok(reasonText[code], `missing text for ${code}`);
    }
});

check('generated CPFs are valid, masked or not, and clamped to 1..100', () => {
    const plain = generateCpfs(20, false);
    assert.equal(plain.length, 20);
    for (const cpf of plain) {
        assert.match(cpf, /^\d{11}$/);
        assert.equal(inspectCpf(cpf).valid, true);
    }
    for (const cpf of generateCpfs(20, true)) {
        assert.match(cpf, /^\d{3}\.\d{3}\.\d{3}-\d{2}$/);
        assert.equal(inspectCpf(cpf).valid, true);
    }
    assert.equal(generateCpfs(0, false).length, 1);
    assert.equal(generateCpfs(500, false).length, 100);
});

await rm(out, { recursive: true, force: true });
console.log(`\n${checks} checks passed.`);
