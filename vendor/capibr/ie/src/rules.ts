import type { StateUf } from './state.js';

/**
 * How one state writes its IE: the accepted digit counts, the fixed leading digits
 * (empty when there are none) and the check-digit test.
 *
 * {@link Ie} checks the length, the prefix and that the digits are not all the same
 * before it calls `check`, so `check` receives only digits of an accepted length.
 * It also receives the raw input, which São Paulo needs to tell a rural producer
 * (`P` in front) from a commercial IE.
 *
 * @internal
 */
export interface StateRule {
    readonly lengths: readonly number[];
    readonly prefix: string;
    readonly check: (digits: string, raw: string) => boolean;
}

/** Sum of each leading digit of `digits` times its weight (one weight per digit). */
function weightedSum(digits: string, weights: readonly number[]): number {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
        sum += Number(digits[i]) * weights[i];
    }
    return sum;
}

/** Like {@link weightedSum}, but adds the digits of each product (12 counts as 1 + 2): MG. */
function weightedDigitSum(digits: string, weights: readonly number[]): number {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
        const product = Number(digits[i]) * weights[i];
        sum += Math.floor(product / 10) + (product % 10);
    }
    return sum;
}

/** Weights `count + 1` down to 2, one per digit (8 digits: 9, 8, 7, 6, 5, 4, 3, 2). */
function descending(count: number): number[] {
    return Array.from({ length: count }, (_, i) => count + 1 - i);
}

/**
 * Weights 2 up to `max` read from the right and starting over at 2, one per digit
 * (11 digits up to 9: 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2).
 */
function cyclic(count: number, max: number): number[] {
    return Array.from({ length: count }, (_, i) => 2 + ((count - 1 - i) % (max - 1)));
}

/** Module 11: a remainder of 0 or 1 gives 0, any other gives 11 minus the remainder. */
function mod11(sum: number): number {
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
}

/** 11 minus the remainder by 11, dropping the ten (10 gives 0, 11 gives 1). */
function mod11DropTen(sum: number): number {
    return (11 - (sum % 11)) % 10;
}

/** Module 10: 10 minus the remainder, and 0 when the remainder is 0. */
function mod10(sum: number): number {
    return (10 - (sum % 10)) % 10;
}

/** True when `digits` ends with the given check digits, in order. */
function endsWith(digits: string, ...checkDigits: number[]): boolean {
    return digits.endsWith(checkDigits.join(''));
}

/** One module 11 check digit at the end, over the digits before it with the given weights. */
function lastMod11(digits: string, weights: readonly number[]): boolean {
    return endsWith(digits, mod11(weightedSum(digits, weights)));
}

/** One module 11 check digit at the end, weights descending to 2. */
function singleMod11(digits: string): boolean {
    return lastMod11(digits, descending(digits.length - 1));
}

/** AC and DF: two module 11 check digits, weights 2 to 9 from the right. */
function acDf(digits: string): boolean {
    return endsWith(
        digits,
        mod11(weightedSum(digits, cyclic(11, 9))),
        mod11(weightedSum(digits, cyclic(12, 9))),
    );
}

/** AL: the weighted sum times 10, module 11, where 10 gives 0. */
function al(digits: string): boolean {
    return endsWith(digits, ((weightedSum(digits, descending(8)) * 10) % 11) % 10);
}

/**
 * AP: module 11 with two constants that depend on the range of the first 8 digits.
 * 03000001 to 03017000 adds 5 to the sum; 03017001 to 03019022 adds 9 and turns
 * a result of 11 into 1. Elsewhere nothing is added and 11 gives 0.
 */
function ap(digits: string): boolean {
    const base = digits.slice(0, 8);
    const first = base >= '03000001' && base <= '03017000';
    const second = base >= '03017001' && base <= '03019022';
    const dv = 11 - ((weightedSum(digits, descending(8)) + (first ? 5 : second ? 9 : 0)) % 11);
    return endsWith(digits, dv === 11 ? Number(second) : dv % 10);
}

/**
 * BA: 8 or 9 digits, two check digits; the second one is computed first and the
 * first one over the body plus the second. The first digit (8-digit IE) or the
 * second (9-digit IE) picks the module: 6, 7 or 9 is module 11, anything else
 * module 10. Source: SINTEGRA, roteiro de crítica da IE da Bahia.
 */
function ba(digits: string): boolean {
    const length = digits.length;
    const useMod11 = '679'.includes(digits[length - 8]);
    const check = (value: string, weights: readonly number[]): number =>
        (useMod11 ? mod11 : mod10)(weightedSum(value, weights));
    const dv2 = check(digits, descending(length - 2));
    const dv1 = check(digits.slice(0, length - 2) + String(dv2), descending(length - 1));
    return endsWith(digits, dv1, dv2);
}

/**
 * GO: module 11, except that a remainder of 1 gives 1 when the first 8 digits fall
 * in 10103105 to 10119997.
 */
function go(digits: string): boolean {
    const sum = weightedSum(digits, descending(8));
    const base = digits.slice(0, 8);
    const special = sum % 11 === 1 && base >= '10103105' && base <= '10119997';
    return endsWith(digits, special ? 1 : mod11(sum));
}

/**
 * MG: the first check digit is module 10 over the digits of the products, with
 * weights 1 and 2 alternating over the first 11 digits after a 0 is inserted
 * after the third (so the weights fall 1, 2, 1, then 1, 2, 1, 2, ...). The second
 * is module 11 over the first 12 digits, weights 2 to 11 from the right.
 */
const MG_WEIGHTS = [1, 2, 1, 1, 2, 1, 2, 1, 2, 1, 2];

function mg(digits: string): boolean {
    return endsWith(
        digits,
        mod10(weightedDigitSum(digits, MG_WEIGHTS)),
        mod11(weightedSum(digits, cyclic(12, 11))),
    );
}

/** PE, 14-digit format (old CACEPE): weights 1 to 9 from the right, starting at 2. */
const PE_OLD_WEIGHTS = [5, 4, 3, 2, 1, 9, 8, 7, 6, 5, 4, 3, 2];

/**
 * PE: 9 digits (eFisco) with two module 11 check digits, or the old 14 digits with
 * one, where a result above 9 drops the ten. Source: SINTEGRA, roteiro de crítica
 * da IE de Pernambuco.
 */
function pe(digits: string): boolean {
    if (digits.length === 14) {
        return endsWith(digits, mod11DropTen(weightedSum(digits, PE_OLD_WEIGHTS)));
    }
    return endsWith(
        digits,
        mod11(weightedSum(digits, descending(7))),
        mod11(weightedSum(digits, descending(8))),
    );
}

/** PR: two module 11 check digits, weights 2 to 7 from the right. */
function pr(digits: string): boolean {
    return endsWith(
        digits,
        mod11(weightedSum(digits, cyclic(8, 7))),
        mod11(weightedSum(digits, cyclic(9, 7))),
    );
}

/**
 * RO: 14 digits with one module 11 check digit, or the old 9 digits, where the
 * check digit covers only digits 4 to 8 and a result of 10 or 11 drops the ten.
 */
function ro(digits: string): boolean {
    if (digits.length === 14) {
        return lastMod11(digits, cyclic(13, 9));
    }
    return endsWith(digits, mod11DropTen(weightedSum(digits.slice(3), descending(5))));
}

/** RR: the weighted sum (weights 1 to 8) module 9. */
const RR_WEIGHTS = [1, 2, 3, 4, 5, 6, 7, 8];

function rr(digits: string): boolean {
    return endsWith(digits, weightedSum(digits, RR_WEIGHTS) % 9);
}

/** SP: the remainder of the sum by 11 is the check digit, and 10 gives 0. */
function spDigit(sum: number): number {
    return (sum % 11) % 10;
}

const SP_WEIGHTS = [1, 3, 4, 5, 6, 7, 8, 10];

/**
 * SP: 12 digits. The ninth is a check digit over the first 8; a commercial IE has a
 * second one at the end, over the first 11. A rural producer's IE starts with `P`
 * and has only the first.
 */
function sp(digits: string, raw: string): boolean {
    const first = digits[8] === String(spDigit(weightedSum(digits, SP_WEIGHTS)));
    if (raw.toUpperCase().trim().startsWith('P')) {
        return first;
    }
    return first && endsWith(digits, spDigit(weightedSum(digits, cyclic(11, 10))));
}

/**
 * TO: 9 digits with one module 11 check digit, or 11 digits whose third and fourth
 * are a type code (01, 02, 03 or 99) left out of the calculation.
 */
function to(digits: string): boolean {
    if (digits.length === 9) {
        return singleMod11(digits);
    }
    return (
        ['01', '02', '03', '99'].includes(digits.slice(2, 4)) &&
        lastMod11(digits.slice(0, 2) + digits.slice(4), descending(8))
    );
}

/** The rule of every state, by UF. */
export const RULES: Readonly<Record<StateUf, StateRule>> = {
    RO: { lengths: [9, 14], prefix: '', check: ro },
    AC: { lengths: [13], prefix: '01', check: acDf },
    AM: { lengths: [9], prefix: '04', check: singleMod11 },
    RR: { lengths: [9], prefix: '', check: rr },
    PA: { lengths: [9], prefix: '15', check: singleMod11 },
    AP: { lengths: [9], prefix: '03', check: ap },
    TO: { lengths: [9, 11], prefix: '', check: to },
    MA: { lengths: [9], prefix: '12', check: singleMod11 },
    PI: { lengths: [9], prefix: '', check: singleMod11 },
    CE: { lengths: [9], prefix: '', check: singleMod11 },
    RN: { lengths: [9, 10], prefix: '20', check: singleMod11 },
    PB: { lengths: [9], prefix: '', check: singleMod11 },
    PE: { lengths: [9, 14], prefix: '', check: pe },
    AL: { lengths: [9], prefix: '24', check: al },
    SE: { lengths: [9], prefix: '', check: singleMod11 },
    BA: { lengths: [8, 9], prefix: '', check: ba },
    MG: { lengths: [13], prefix: '', check: mg },
    ES: { lengths: [9], prefix: '', check: singleMod11 },
    RJ: { lengths: [8], prefix: '', check: (digits) => lastMod11(digits, cyclic(7, 7)) },
    SP: { lengths: [12], prefix: '', check: sp },
    PR: { lengths: [10], prefix: '', check: pr },
    SC: { lengths: [9], prefix: '', check: singleMod11 },
    // RS: module 11 over the first 9 digits, weights 2, 9, 8, 7, 6, 5, 4, 3, 2.
    RS: { lengths: [10], prefix: '', check: (digits) => lastMod11(digits, cyclic(9, 9)) },
    MS: { lengths: [9], prefix: '28', check: singleMod11 },
    MT: { lengths: [11], prefix: '', check: (digits) => lastMod11(digits, cyclic(10, 9)) },
    GO: { lengths: [9], prefix: '', check: go },
    DF: { lengths: [13], prefix: '07', check: acDf },
};
