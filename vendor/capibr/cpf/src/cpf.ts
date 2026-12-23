import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/**
 * Fiscal region by the 9th digit (index 8). Each digit maps to a group of
 * states, not a single UF, so the value is the region's state list.
 */
const FISCAL_REGIONS: readonly string[] = [
    'RS',
    'DF-GO-MS-MT-TO',
    'AC-AM-AP-PA-RO-RR',
    'CE-MA-PI',
    'AL-PB-PE-RN',
    'BA-SE',
    'MG',
    'ES-RJ',
    'SP',
    'PR-SC',
];

/**
 * Validates Brazilian CPF (Cadastro de Pessoas Físicas) numbers.
 *
 * Applies the Mod-11 check-digit algorithm with two verification digits.
 */
export class Cpf extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cpf';
    }

    /**
     * Generates a valid CPF.
     *
     * @param formatted When true, returns the masked form (000.000.000-00).
     * @returns A number that always passes {@link validate}.
     */
    static generate(formatted = false): string {
        // 9 random base digits, avoiding the all-same-digit sequence (reserved as invalid).
        let base: string;
        do {
            base = randomDigits(9);
        } while (Cpf.isRepeated(base));

        const dv1 = Cpf.checkDigit(base, 10);
        const dv2 = Cpf.checkDigit(base + dv1, 11);
        const value = base + dv1 + dv2;

        return formatted ? new Cpf(value).format() : value;
    }

    /**
     * Mod-11 check digit over `digits` with descending weights starting at
     * `startWeight`. Remainder < 2 yields 0 (the CPF convention).
     */
    private static checkDigit(digits: string, startWeight: number): number {
        let sum = 0;
        for (let i = 0, w = startWeight; i < digits.length; i++, w--) {
            sum += Number(digits[i]) * w;
        }
        const rest = sum % 11;
        return rest < 2 ? 0 : 11 - rest;
    }

    /** True when every character of `digits` is the same (000..., 111..., and so on). */
    private static isRepeated(digits: string): boolean {
        return new Set(digits).size === 1;
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);

        // CPF must have exactly 11 digits.
        if (digits.length !== 11) {
            return ReasonCode.WrongLength;
        }

        // Receita Federal reserves every 11-same-digit sequence (000...000, 111...111)
        // as invalid: no valid CPF has all digits equal.
        if (Cpf.isRepeated(digits)) {
            return ReasonCode.KnownInvalid;
        }

        // DV1: weighted sum of the first 9 digits (weights 10 down to 2), mod 11.
        // DV2: weighted sum of the first 10 digits, DV1 included (weights 11 down to 2), mod 11.
        // In both, a remainder below 2 gives 0, otherwise 11 - remainder.
        const dv1 = Cpf.checkDigit(digits.slice(0, 9), 10);
        const dv2 = Cpf.checkDigit(digits.slice(0, 10), 11);

        if (digits[9] !== String(dv1) || digits[10] !== String(dv2)) {
            return ReasonCode.BadCheckDigit;
        }

        return null;
    }

    /** Fiscal region (group of states) inferred from the 9th digit. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ uf: FISCAL_REGIONS[Number(normalized[8])] });
    }

    /** Canonical CPF mask: 000.000.000-00. */
    protected mask(stripped: string): string {
        return stripped.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
    }
}
