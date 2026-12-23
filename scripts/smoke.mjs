// Smoke test for the browser tools: bundles the logic behind /ferramentas with
// the vendored libraries (the same aliases the VitePress config uses) and runs
// it in Node against known values, taken from the spec files of capibr/br
// (spec/cpf.json, cnpj.json, pix.json and ie.json). Run with `npm test`.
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
            `export * from ${JSON.stringify(join(tools, 'cnpj.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'pix.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'ie.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'reasons.ts'))};`,
            `export * from ${JSON.stringify(join(tools, 'detect.ts'))};`,
            `export * from ${JSON.stringify(join(root, 'site', '.vitepress', 'theme', 'data', 'quality.ts'))};`,
            `export { StateEnum } from '@capibr/ie';`,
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
        '@capibr/cnpj': join(root, 'vendor', 'capibr', 'cnpj', 'src', 'index.ts'),
        '@capibr/pix': join(root, 'vendor', 'capibr', 'pix', 'src', 'index.ts'),
        '@capibr/ie': join(root, 'vendor', 'capibr', 'ie', 'src', 'index.ts'),
    },
});

const {
    inspectCpf,
    generateCpfs,
    inspectCnpj,
    generateCnpjs,
    inspectPix,
    generatePixKey,
    PIX_KEY_TYPES,
    inspectIe,
    generateIes,
    IE_STATES,
    describeRule,
    StateEnum,
    reasonText,
    explainReason,
    ReasonCode,
    detectKind,
    inspectDocument,
    specCases,
    totalSpecCases,
} = await import(pathToFileURL(outfile).href);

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

check('every reason code has a pt-BR explanation for every document', () => {
    for (const code of Object.values(ReasonCode)) {
        assert.ok(reasonText[code], `missing text for ${code}`);
        for (const doc of ['cpf', 'cnpj', 'pix', 'ie']) {
            assert.ok(explainReason(doc, code), `missing text for ${doc} ${code}`);
        }
    }
    assert.equal(explainReason('cpf', null), null);
    assert.match(explainReason('cpf', 'wrong_length'), /11/);
    assert.match(explainReason('cnpj', 'wrong_length'), /14/);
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

// CNPJ (spec/cnpj.json)

check('CNPJ: valid numeric and alphanumeric, with matriz and format in meta', () => {
    const cases = [
        ['84.773.274/0001-03', '84773274000103', '84.773.274/0001-03', true, false],
        ['  84 773.274//0001-03 \n\t', '84773274000103', '84.773.274/0001-03', true, false],
        ['10000765432131', '10000765432131', '10.000.765/4321-31', false, false],
        ['12.ABC.345/01DE-35', '12ABC34501DE35', '12.ABC.345/01DE-35', false, true],
        ['12.abc.345/01de-35', '12ABC34501DE35', '12.ABC.345/01DE-35', false, true],
        ['A0000000000032', 'A0000000000032', 'A0.000.000/0000-32', false, true],
        ['ZZZZZZZZZZZZ62', 'ZZZZZZZZZZZZ62', 'ZZ.ZZZ.ZZZ/ZZZZ-62', false, true],
    ];
    for (const [input, normalized, formatted, isMatriz, isAlphanumeric] of cases) {
        const r = inspectCnpj(input);
        assert.equal(r.valid, true, input);
        assert.equal(r.reason, null, input);
        assert.equal(r.normalized, normalized, input);
        assert.equal(r.formatted, formatted, input);
        assert.equal(r.isMatriz, isMatriz, input);
        assert.equal(r.isAlphanumeric, isAlphanumeric, input);
        assert.deepEqual(r.meta, { isMatriz, isAlphanumeric }, input);
    }
});

check('CNPJ: invalid ones give the spec reason', () => {
    const cases = [
        ['00000000000000', 'known_invalid'],
        ['11.111.111/1111-11', 'known_invalid'],
        ['84.773.274/0001-04', 'bad_check_digit'],
        ['12.ABC.345/01DE-53', 'bad_check_digit'],
        ['A0000000000033', 'bad_check_digit'],
        ['A00000000000AA', 'invalid_format'],
        ['A@000000000032', 'invalid_format'],
        ['847732740001é', 'invalid_format'],
        ['847732740001', 'wrong_length'],
        ['A@0000000000032', 'wrong_length'],
        ['', 'wrong_length'],
    ];
    for (const [input, reason] of cases) {
        const r = inspectCnpj(input);
        assert.equal(r.valid, false, input);
        assert.equal(r.reason, reason, input);
        assert.ok(r.reasonText, input);
        assert.equal(r.meta, null, input);
        assert.equal(r.isMatriz, null, input);
    }
});

check('CNPJ: generated ones are valid, numeric or alphanumeric, masked or not', () => {
    for (const cnpj of generateCnpjs(20, false, false)) {
        assert.match(cnpj, /^\d{14}$/);
        assert.equal(inspectCnpj(cnpj).isAlphanumeric, false);
    }
    for (const cnpj of generateCnpjs(20, true, false)) {
        assert.match(cnpj, /^\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}$/);
        assert.equal(inspectCnpj(cnpj).valid, true);
    }
    for (const cnpj of generateCnpjs(20, false, true)) {
        assert.match(cnpj, /^[0-9A-Z]{12}\d{2}$/);
        assert.match(cnpj, /[A-Z]/);
        assert.equal(inspectCnpj(cnpj).isAlphanumeric, true);
    }
    for (const cnpj of generateCnpjs(20, true, true)) {
        assert.match(cnpj, /^[0-9A-Z]{2}\.[0-9A-Z]{3}\.[0-9A-Z]{3}\/[0-9A-Z]{4}-\d{2}$/);
        assert.equal(inspectCnpj(cnpj).valid, true);
    }
    assert.equal(generateCnpjs(0, true, true).length, 1);
    assert.equal(generateCnpjs(500, false, false).length, 100);
});

// PIX (spec/pix.json)

check('PIX: valid keys of the five types, with the type in meta', () => {
    const cases = [
        ['52998224725', '52998224725', 'cpf'],
        [' 52998224725 ', '52998224725', 'cpf'],
        ['84773274000103', '84773274000103', 'cnpj'],
        ['pix@bcb.gov.br', 'pix@bcb.gov.br', 'email'],
        ['  pix@bcb.gov.br  ', 'pix@bcb.gov.br', 'email'],
        ['joão@exemplo.com.br', 'joão@exemplo.com.br', 'email'],
        ['+5511987654321', '+5511987654321', 'phone'],
        ['+12025550123', '+12025550123', 'phone'],
        ['550e8400-e29b-41d4-a716-446655440000', '550e8400-e29b-41d4-a716-446655440000', 'evp'],
        ['F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6', 'F81D4FAE-7DEC-11D0-A765-00A0C91E6BF6', 'evp'],
    ];
    for (const [input, normalized, keyType] of cases) {
        const r = inspectPix(input);
        assert.equal(r.valid, true, input);
        assert.equal(r.normalized, normalized, input);
        assert.equal(r.keyType, keyType, input);
        assert.ok(r.keyTypeLabel, input);
        assert.deepEqual(r.meta, { keyType }, input);
    }
});

check('PIX: invalid keys give the spec reason', () => {
    const cases = [
        ['52998224724', 'bad_check_digit'],
        ['11111111111', 'bad_check_digit'],
        ['84773274000104', 'bad_check_digit'],
        ['00000000000000', 'bad_check_digit'],
        ['529.982.247-25', 'invalid_format'],
        ['84.773.274/0001-03', 'invalid_format'],
        ['12ABC34501DE35', 'invalid_format'],
        ['pix@bcb', 'invalid_format'],
        ['a@b@c.d', 'invalid_format'],
        ['+55 11 98765-4321', 'invalid_format'],
        ['5511987654321', 'invalid_format'],
        ['550e8400e29b41d4a716446655440000', 'invalid_format'],
        ['', 'invalid_format'],
    ];
    for (const [input, reason] of cases) {
        const r = inspectPix(input);
        assert.equal(r.valid, false, input);
        assert.equal(r.reason, reason, input);
        assert.ok(r.reasonText, input);
        assert.equal(r.keyType, null, input);
        assert.equal(r.meta, null, input);
    }
});

check('PIX: a generated key of each type is valid and detected as that type', () => {
    assert.deepEqual(
        PIX_KEY_TYPES.map((k) => k.type),
        ['phone', 'email', 'evp', 'cpf', 'cnpj'],
    );
    for (const { type } of PIX_KEY_TYPES) {
        for (let i = 0; i < 10; i++) {
            const key = generatePixKey(type);
            const r = inspectPix(key);
            assert.equal(r.valid, true, key);
            assert.equal(r.keyType, type, key);
        }
    }
});

// IE (spec/ie.json)

check('IE: the 27 states match the library, each with a valid example', () => {
    assert.equal(IE_STATES.length, 27);
    assert.deepEqual(IE_STATES.map((s) => [s.uf, s.code]).sort(), Object.entries(StateEnum).sort());
    for (const state of IE_STATES) {
        const r = inspectIe(state.example, state.uf);
        assert.equal(r.valid, true, `${state.uf} ${state.example}`);
        assert.equal(r.uf, state.uf);
        assert.deepEqual(r.meta, { uf: state.uf });
        assert.equal(inspectIe(state.example, state.code).valid, true);
    }
});

check('IE: valid and invalid cases of the spec, BA, RS and 14-digit PE included', () => {
    const cases = [
        ['343.173.196.450', 'SP', true],
        ['343.173.196.450', ' Sp ', true],
        ['343173196450', '35', true],
        ['P-01100424.3/002', 'sp', true],
        ['062.307.904/0081', 31, true],
        ['0013000001-9', 'MT', true],
        ['123456-63', 'BA', true],
        ['612345-57', 'BA', true],
        ['1000003-06', 'BA', true],
        ['224/3658792', 'RS', true],
        ['18.1.001.0000004-9', 'PE', true],
        ['0321418-40', 'PE', true],
        ['343.173.196.451', 'SP', false],
        ['34317319645', 'SP', false],
        ['000000000000', 'SP', false],
        ['153189458', 'BA', false],
        ['2556206567', 'RS', false],
        ['16622857667318', 'PE', false],
        ['49602225161', 'MT', false],
    ];
    for (const [input, state, valid] of cases) {
        const r = inspectIe(input, state);
        assert.equal(r.valid, valid, `${state} ${input}`);
        assert.equal(r.reason, valid ? null : 'bad_check_digit', `${state} ${input}`);
    }
    assert.equal(inspectIe('P-01100424.3/002', 'SP').normalized, '011004243002');
    assert.equal(inspectIe('062.307.904/0081', 'MG').formatted, '0623079040081');
});

check('IE: a state that is not a UF is unknown_uf, not an exception', () => {
    for (const state of ['XX', '', 'S P', '99', 'sao paulo', 'constructor', '__proto__', 0, 99]) {
        const r = inspectIe('343173196450', state);
        assert.equal(r.valid, false, String(state));
        assert.equal(r.reason, 'unknown_uf', String(state));
        assert.ok(r.reasonText);
        assert.equal(r.meta, null);
    }
});

check('IE: generated ones are valid and follow the length and prefix of the state', () => {
    for (const state of IE_STATES) {
        for (const ie of generateIes(10, state.uf)) {
            assert.match(ie, /^\d+$/, `${state.uf} ${ie}`);
            assert.ok(state.lengths.includes(ie.length), `${state.uf} ${ie} length`);
            assert.ok(ie.startsWith(state.prefix), `${state.uf} ${ie} prefix`);
            assert.equal(inspectIe(ie, state.uf).valid, true, `${state.uf} ${ie}`);
        }
        assert.ok(describeRule(state).includes('dígitos'));
    }
    assert.equal(generateIes(0, 'SP').length, 1);
    assert.equal(generateIes(500, 'SP').length, 100);
});

// Home page demo (tools/detect.ts) and quality numbers (data/quality.ts)

check('home demo: reads 11 digits as CPF and letters or 14 characters as CNPJ', () => {
    assert.equal(detectKind('529.982.247-25'), 'cpf');
    assert.equal(detectKind('5299822472'), 'cpf');
    assert.equal(detectKind('84.773.274/0001-03'), 'cnpj');
    assert.equal(detectKind('12.abc.345/01de-35'), 'cnpj');
    assert.equal(detectKind(''), 'cpf');
});

check('home demo: verdicts, reasons and facts', () => {
    const cpf = inspectDocument('529.982.247-25');
    assert.equal(cpf.valid, true);
    assert.equal(cpf.empty, false);
    assert.equal(cpf.formatted, '529.982.247-25');
    assert.deepEqual(cpf.facts, [{ label: 'Região fiscal', value: 'ES, RJ' }]);

    const bad = inspectDocument('529.982.247-24');
    assert.equal(bad.valid, false);
    assert.equal(bad.reason, 'bad_check_digit');
    assert.ok(bad.reasonText);
    assert.deepEqual(bad.facts, []);

    const cnpj = inspectDocument('12.ABC.345/01DE-35');
    assert.equal(cnpj.kind, 'cnpj');
    assert.equal(cnpj.valid, true);
    assert.deepEqual(cnpj.facts, [
        { label: 'Estabelecimento', value: 'Filial' },
        { label: 'Formato', value: 'Alfanumérico' },
    ]);

    assert.equal(inspectDocument(' .-/ ').empty, true);
});

check('quality numbers add up', () => {
    assert.equal(
        totalSpecCases,
        specCases.reduce((sum, item) => sum + item.cases, 0),
    );
    assert.equal(totalSpecCases, 600);
});

await rm(out, { recursive: true, force: true });
console.log(`\n${checks} checks passed.`);
