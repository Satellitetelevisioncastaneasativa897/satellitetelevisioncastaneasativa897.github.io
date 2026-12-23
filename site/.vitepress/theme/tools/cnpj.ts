// Logic behind the CNPJ tools on /ferramentas, running @capibr/cnpj from the
// vendored source (see tools/cpf.ts).
import { format, generate, strip, validate } from '@capibr/cnpj';
import { explainReason } from './reasons';
import { compactMeta, many } from './shared';

export interface CnpjInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    formatted: string;
    stripped: string;
    /** meta.isMatriz: true for the headquarters (order 0001), null when invalid. */
    isMatriz: boolean | null;
    /** meta.isAlphanumeric: true when the CNPJ has a letter, null when invalid. */
    isAlphanumeric: boolean | null;
    meta: Record<string, unknown> | null;
}

export function inspectCnpj(value: string): CnpjInspection {
    const result = validate(value);

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: explainReason('cnpj', result.reason),
        normalized: result.normalized,
        formatted: format(value),
        stripped: strip(value),
        isMatriz: result.meta?.isMatriz ?? null,
        isAlphanumeric: result.meta?.isAlphanumeric ?? null,
        meta: compactMeta(result.meta),
    };
}

/**
 * Generates `count` valid CNPJs (clamped to 1..100), masked when `formatted` is
 * true and with letters in the first 12 positions when `alphanumeric` is true.
 */
export function generateCnpjs(count: number, formatted: boolean, alphanumeric: boolean): string[] {
    return many(count, () => generate(formatted, alphanumeric));
}
