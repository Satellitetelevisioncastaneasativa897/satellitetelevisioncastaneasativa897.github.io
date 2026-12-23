import type { ValidationResult } from '@capibr/core';
import { Cnpj } from './cnpj.js';

/** True when `value` is a valid CNPJ (numeric or alphanumeric), masked or not. */
export function isValid(value: string): boolean {
    return new Cnpj(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cnpj(value).validate();
}

/** Applies the mask 00.000.000/0000-00 (best-effort: a value that does not fit is returned stripped). */
export function format(value: string): string {
    return new Cnpj(value).format();
}

/** Removes the separators (whitespace, '.', '/', '-') and uppercases the letters. */
export function strip(value: string): string {
    return new Cnpj(value).strip();
}

/**
 * Generates a valid CNPJ, masked when `formatted` is true and with letters in the first
 * 12 positions when `alphanumeric` is true.
 */
export function generate(formatted = false, alphanumeric = false): string {
    return Cnpj.generate(formatted, alphanumeric);
}
