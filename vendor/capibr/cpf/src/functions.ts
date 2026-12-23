import type { ValidationResult } from '@capibr/core';
import { Cpf } from './cpf.js';

/** True when `value` is a valid CPF, masked or not. */
export function isValid(value: string): boolean {
    return new Cpf(value).isValid();
}

/** Validates `value` and returns the rich result (valid, reason, normalized, meta). */
export function validate(value: string): ValidationResult {
    return new Cpf(value).validate();
}

/** Applies the mask 000.000.000-00 (best-effort: a value that does not fit is returned stripped). */
export function format(value: string): string {
    return new Cpf(value).format();
}

/** Removes every character that is not a digit. */
export function strip(value: string): string {
    return new Cpf(value).strip();
}

/** Generates a valid CPF, masked when `formatted` is true. */
export function generate(formatted = false): string {
    return Cpf.generate(formatted);
}
