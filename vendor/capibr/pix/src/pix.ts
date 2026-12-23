import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { Cnpj } from '@capibr/cnpj';
import { Cpf } from '@capibr/cpf';

/** The five PIX key types (Banco Central DICT). */
export type PixKeyType = 'cpf' | 'cnpj' | 'email' | 'phone' | 'evp';

/** Random key (EVP): a UUID in 8-4-4-4-12 hexadecimal groups, any version, any case. */
const EVP = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** Phone key in E.164: '+', a non-zero leading digit, 3 to 15 digits in all. */
const PHONE = /^\+[1-9][0-9]\d{1,13}$/;
/**
 * Pragmatic e-mail shape: something, '@', something, '.', something, with no '@' or ASCII
 * whitespace in the parts. The class is spelled out (not `\s`) because `\s` also matches
 * Unicode spaces in JavaScript and only ASCII ones in PHP.
 */
const EMAIL = /^[^@\t\n\v\f\r ]+@[^@\t\n\v\f\r ]+\.[^@\t\n\v\f\r ]+$/;
/** The DICT caps an e-mail key at 77 characters. */
const EMAIL_MAX_LENGTH = 77;
/** What trim() removes in PHP: space, tab, line feed, carriage return, NUL and vertical tab. */
const TRIMMED = new Set([' ', '\t', '\n', '\r', '\0', '\v']);
/** The 67 area codes (DDD) Anatel assigns in Brazil, used by the phone generator. */
const DDDS: readonly string[] = [
    '11',
    '12',
    '13',
    '14',
    '15',
    '16',
    '17',
    '18',
    '19',
    '21',
    '22',
    '24',
    '27',
    '28',
    '31',
    '32',
    '33',
    '34',
    '35',
    '37',
    '38',
    '41',
    '42',
    '43',
    '44',
    '45',
    '46',
    '47',
    '48',
    '49',
    '51',
    '53',
    '54',
    '55',
    '61',
    '62',
    '63',
    '64',
    '65',
    '66',
    '67',
    '68',
    '69',
    '71',
    '73',
    '74',
    '75',
    '77',
    '79',
    '81',
    '82',
    '83',
    '84',
    '85',
    '86',
    '87',
    '88',
    '89',
    '91',
    '92',
    '93',
    '94',
    '95',
    '96',
    '97',
    '98',
    '99',
];

/**
 * Length of `value` in UTF-8 bytes. PHP's strlen() counts bytes, so counting the same
 * way here keeps the e-mail length limit identical in both languages (for ASCII input it
 * is the plain string length).
 */
function byteLength(value: string): number {
    return new TextEncoder().encode(value).length;
}

/**
 * Validates PIX keys (Banco Central DICT), a composite of the five key types: CPF, CNPJ,
 * e-mail, phone (E.164) and the random key (EVP, a UUID).
 *
 * Validation is format and checksum only (CPF and CNPJ keys go through their own
 * validators); it does not check whether the key is registered in the DICT, which is an
 * online lookup. The detected type is exposed as `meta.keyType`.
 */
export class Pix extends AbstractValidatableDocument {
    protected documentName(): string {
        return 'pix';
    }

    /**
     * Generates a valid PIX key of the given type (a random key by default).
     *
     * CPF and CNPJ keys are unmasked; the e-mail uses the reserved `example.com` domain;
     * the phone is a Brazilian mobile in E.164 (`+55`, a real area code and 9 digits
     * starting with 9). For test data only: none of them is registered in the DICT.
     *
     * @throws {RangeError} When `type` is not one of the {@link PixKeyType} values.
     */
    static generate(type: PixKeyType = 'evp'): string {
        switch (type) {
            case 'cpf':
                return Cpf.generate();
            case 'cnpj':
                return Cnpj.generate();
            case 'email':
                return `pix${randomDigits(8)}@example.com`;
            case 'phone':
                return `+55${DDDS[randomInt(0, DDDS.length - 1)]}9${randomDigits(8)}`;
            case 'evp':
                return Pix.randomUuid();
            default:
                throw new RangeError(`Unknown PIX key type: ${String(type)}`);
        }
    }

    /** A random version-4 UUID in lower case. */
    private static randomUuid(): string {
        const hex = (count: number): string => {
            let out = '';
            for (let i = 0; i < count; i++) {
                out += randomInt(0, 15).toString(16);
            }
            return out;
        };
        const variant = '89ab'[randomInt(0, 3)];

        return `${hex(8)}-${hex(4)}-4${hex(3)}-${variant}${hex(3)}-${hex(12)}`;
    }

    /**
     * PIX keys are not digit-only: the value is kept as typed, without the surrounding
     * characters that PHP's trim() removes (space, tab, line feed, carriage return, NUL and
     * vertical tab), so that both languages trim the same way.
     */
    protected sanitize(value: string): string {
        let start = 0;
        while (TRIMMED.has(value.charAt(start))) {
            start++;
        }
        let end = value.length;
        while (TRIMMED.has(value.charAt(end - 1))) {
            end--;
        }
        return value.slice(start, end);
    }

    protected doValidate(): ReasonCode | null {
        const value = this.sanitize(this._raw);

        switch (Pix.detectType(value)) {
            case 'cpf':
                return new Cpf(value).isValid() ? null : ReasonCode.BadCheckDigit;
            case 'cnpj':
                return new Cnpj(value).isValid() ? null : ReasonCode.BadCheckDigit;
            case null:
                return ReasonCode.InvalidFormat;
            default:
                return null;
        }
    }

    /**
     * Classifies the key by its shape. Order matters: '+' and '@' are unambiguous; a UUID
     * is checked before the digit-only lengths of CPF (11) and CNPJ (14).
     */
    private static detectType(value: string): PixKeyType | null {
        if (value.startsWith('+')) {
            return PHONE.test(value) ? 'phone' : null;
        }
        if (value.includes('@')) {
            return byteLength(value) <= EMAIL_MAX_LENGTH && EMAIL.test(value) ? 'email' : null;
        }
        if (EVP.test(value)) {
            return 'evp';
        }
        if (/^\d{11}$/.test(value)) {
            return 'cpf';
        }
        if (/^\d{14}$/.test(value)) {
            return 'cnpj';
        }
        return null;
    }

    /** The detected key type. */
    protected extractMeta(normalized: string): DocumentMeta {
        return documentMeta({ keyType: Pix.detectType(normalized) });
    }
}
