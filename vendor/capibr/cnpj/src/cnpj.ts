import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';

/** Characters of the alphanumeric CNPJ body, in the order the generator draws them. */
const ALPHABET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/**
 * Length of `value` in UTF-8 bytes. PHP's strlen() counts bytes, so counting the same
 * way here keeps the reason identical in both languages for input with non-ASCII
 * characters (for ASCII input it is the plain string length).
 */
function byteLength(value: string): number {
    return new TextEncoder().encode(value).length;
}

/**
 * Validates Brazilian CNPJ (Cadastro Nacional da Pessoa Jurídica) numbers.
 *
 * Accepts the numeric CNPJ and the alphanumeric CNPJ that Receita Federal issues from
 * July 2026: the first 12 positions may be digits or letters A-Z, the last two (the
 * check digits) are always digits. Both use the same Mod-11 algorithm, with each
 * character valued at its ASCII code minus 48 ('0'-'9' are 0-9, 'A'-'Z' are 17-42).
 */
export class Cnpj extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'cnpj';
    }

    /**
     * Generates a valid CNPJ.
     *
     * @param formatted When true, returns the masked form (00.000.000/0000-00).
     * @param alphanumeric When true, the first 12 positions are drawn from 0-9 and A-Z and
     *   hold at least one letter; otherwise they are digits only.
     * @returns A number that always passes {@link validate}.
     */
    static generate(formatted = false, alphanumeric = false): string {
        let base: string;
        do {
            base = alphanumeric ? Cnpj.randomBody() : randomDigits(12);
        } while (alphanumeric ? !/[A-Z]/.test(base) : Cnpj.isRepeated(base));

        const dv1 = Cnpj.checkDigit(base);
        const value = base + dv1 + Cnpj.checkDigit(base + dv1);

        return formatted ? new Cnpj(value).format() : value;
    }

    /** Twelve characters drawn from 0-9 and A-Z. */
    private static randomBody(): string {
        let body = '';
        for (let i = 0; i < 12; i++) {
            body += ALPHABET[randomInt(0, ALPHABET.length - 1)];
        }
        return body;
    }

    /**
     * Mod-11 check digit over `chars`. Weights run 2, 3, ..., 9 from the rightmost
     * character and start again at 2 (for DV1 over 12 characters: 5 4 3 2 9 8 7 6 5 4 3 2).
     * A remainder below 2 gives 0, otherwise 11 - remainder.
     */
    private static checkDigit(chars: string): number {
        let sum = 0;
        for (let i = chars.length - 1, w = 2; i >= 0; i--, w = w === 9 ? 2 : w + 1) {
            sum += (chars.charCodeAt(i) - 48) * w;
        }
        const rest = sum % 11;
        return rest < 2 ? 0 : 11 - rest;
    }

    /** True when every character of `value` is the same (000..., 111..., and so on). */
    private static isRepeated(value: string): boolean {
        return new Set(value).size === 1;
    }

    /**
     * CNPJ keeps letters, so it cannot strip to digits only: removes the separators
     * (ASCII whitespace, '.', '/' and '-') and uppercases ASCII letters. Any other
     * character is kept so that validation reports it as invalid_format.
     */
    protected sanitize(value: string): string {
        return value.replace(/[\t\n\v\f\r ./-]/g, '').replace(/[a-z]/g, (c) => c.toUpperCase());
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        // A CNPJ has exactly 14 characters (counted in UTF-8 bytes, as PHP does).
        if (byteLength(value) !== 14) {
            return ReasonCode.WrongLength;
        }

        // The first 12 positions are [0-9A-Z]; the check digits (positions 13 and 14) are digits.
        const body = value.slice(0, 12);
        if (/[^0-9A-Z]/.test(body) || /\D/.test(value.slice(12))) {
            return ReasonCode.InvalidFormat;
        }

        // Receita Federal reserves the 14-same-digit sequences (00.000.000/0000-00 and so on).
        // The check digits are digits, so only an all-digit value can repeat one character.
        if (Cnpj.isRepeated(value)) {
            return ReasonCode.KnownInvalid;
        }

        const dv1 = Cnpj.checkDigit(body);
        const dv2 = Cnpj.checkDigit(body + dv1);

        return value.slice(12) === `${dv1}${dv2}` ? null : ReasonCode.BadCheckDigit;
    }

    /**
     * Headquarters (the order number in positions 9 to 12 is 0001) and whether the
     * number uses the alphanumeric format (any letter present).
     */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({
            isMatriz: normalized.slice(8, 12) === '0001',
            isAlphanumeric: /[A-Z]/.test(normalized),
        });
    }

    /** Canonical CNPJ mask: XX.XXX.XXX/XXXX-00, with letters allowed in the first 12 positions. */
    protected mask(stripped: string): string {
        return stripped.replace(
            /^([0-9A-Z]{2})([0-9A-Z]{3})([0-9A-Z]{3})([0-9A-Z]{4})(\d{2})$/,
            '$1.$2.$3/$4-$5',
        );
    }
}
