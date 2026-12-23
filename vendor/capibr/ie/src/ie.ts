import {
    AbstractValidatableDocument,
    documentMeta,
    randomDigits,
    randomInt,
    ReasonCode,
    type DocumentMeta,
} from '@capibr/core';
import { InvalidStateRuleException } from './invalid-state-rule-exception.js';
import { RULES } from './rules.js';
import { resolveUf, type StateInput, type StateUf } from './state.js';

/**
 * Validates Brazilian IE (Inscrição Estadual) numbers, with the rule of each of
 * the 27 states.
 *
 * The state picks the rule: the number of digits, the fixed leading digits some
 * states require, and the check digits. A number that fails any of them is
 * `bad_check_digit`; a state that is not a Brazilian UF throws
 * {@link InvalidStateRuleException} (reason `unknown_uf`).
 */
export class Ie extends AbstractValidatableDocument {
    private readonly uf: StateUf;

    /**
     * @param value The IE as typed, masked or not (São Paulo's rural producer IE
     *   keeps its leading `P`).
     * @param state The IBGE code (`35`, `StateEnum.SP`, `'35'`) or the UF
     *   abbreviation in any case (`'SP'`, `'sp'`).
     * @throws {@link InvalidStateRuleException} When the state is not a Brazilian UF.
     */
    constructor(value: string, state: StateInput) {
        super(value);
        const uf = resolveUf(state);
        if (uf === null) {
            throw new InvalidStateRuleException('ie', this.sanitize(this._raw));
        }
        this.uf = uf;
    }

    /**
     * Generates a valid IE for the given state, unmasked.
     *
     * Draws numbers of one of the state's lengths, with its fixed leading digits,
     * until one passes {@link validate}. Meant for test data, not a hot path.
     *
     * @throws {@link InvalidStateRuleException} When the state is not a Brazilian UF.
     */
    static generate(state: StateInput): string {
        const uf = resolveUf(state);
        if (uf === null) {
            throw new InvalidStateRuleException('ie', '');
        }

        const { lengths, prefix } = RULES[uf];
        let candidate: string;
        do {
            candidate = randomDigits(lengths[randomInt(0, lengths.length - 1)], prefix);
        } while (!new Ie(candidate, uf).isValid());

        return candidate;
    }

    protected documentName(): string {
        return 'ie';
    }

    protected doValidate(): ReasonCode | null {
        const digits = this.sanitize(this._raw);
        const rule = RULES[this.uf];
        const valid =
            rule.lengths.includes(digits.length) &&
            digits.startsWith(rule.prefix) &&
            new Set(digits).size > 1 &&
            rule.check(digits, this._raw);

        return valid ? null : ReasonCode.BadCheckDigit;
    }

    /** The UF is known upfront (it picks the rule), so it is echoed back as metadata. */
    protected extractMeta(): DocumentMeta {
        return documentMeta({ uf: this.uf });
    }
}
