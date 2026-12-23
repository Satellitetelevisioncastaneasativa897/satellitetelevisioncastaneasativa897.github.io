import { ReasonCode, ValidationException } from '@capibr/core';

/**
 * Thrown by {@link Ie} (constructor and `generate()`) when the state does not
 * name a Brazilian UF. Always carries the reason `unknown_uf`.
 *
 * It extends {@link ValidationException}, so a single `catch` handles it with
 * every other validation error.
 */
export class InvalidStateRuleException extends ValidationException {
    constructor(document = 'ie', normalized = '') {
        super(document, ReasonCode.UnknownUf, normalized);
        this.name = 'InvalidStateRuleException';
    }
}
