import type { ValidationResult } from '@capibr/core';
import { Pix, type PixKeyType } from './pix.js';

/** True when `value` is a valid PIX key of any of the five types. */
export function isValid(value: string): boolean {
    return new Pix(value).isValid();
}

/** Validates `value` and returns the rich result; `meta.keyType` holds the key type. */
export function validate(value: string): ValidationResult {
    return new Pix(value).validate();
}

/** PIX keys have no mask: returns the key without the surrounding whitespace. */
export function format(value: string): string {
    return new Pix(value).format();
}

/** Removes the surrounding whitespace; the key itself is kept as typed. */
export function strip(value: string): string {
    return new Pix(value).strip();
}

/** Generates a valid PIX key of the given type (a random key, EVP, by default). */
export function generate(type: PixKeyType = 'evp'): string {
    return Pix.generate(type);
}
