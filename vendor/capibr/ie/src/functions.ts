import type { ValidationResult } from '@capibr/core';
import { Ie } from './ie.js';
import type { StateInput } from './state.js';

/**
 * True when `value` is a valid IE of `state`, masked or not.
 *
 * @throws {@link InvalidStateRuleException} When the state is not a Brazilian UF.
 */
export function isValid(value: string, state: StateInput): boolean {
    return new Ie(value, state).isValid();
}

/**
 * Validates `value` as an IE of `state` and returns the rich result (valid, reason,
 * normalized, meta).
 *
 * @throws {@link InvalidStateRuleException} When the state is not a Brazilian UF.
 */
export function validate(value: string, state: StateInput): ValidationResult {
    return new Ie(value, state).validate();
}

/**
 * Returns the IE without separators. There is no IE mask yet, so this is the
 * same as {@link strip}; the state is checked all the same.
 *
 * @throws {@link InvalidStateRuleException} When the state is not a Brazilian UF.
 */
export function format(value: string, state: StateInput): string {
    return new Ie(value, state).format();
}

/**
 * Removes every character that is not a digit. The state plays no part, so it is
 * not asked for. A value that is not a string (plain JavaScript callers) gives `''`.
 */
export function strip(value: string): string {
    return typeof value === 'string' ? value.replace(/\D/g, '') : '';
}

/**
 * Generates a valid IE for `state`, unmasked.
 *
 * @throws {@link InvalidStateRuleException} When the state is not a Brazilian UF.
 */
export function generate(state: StateInput): string {
    return Ie.generate(state);
}
