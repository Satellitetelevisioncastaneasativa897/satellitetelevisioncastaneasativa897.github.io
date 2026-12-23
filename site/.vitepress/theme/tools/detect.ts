// Logic behind the live demo on the home page: guesses whether the input is a
// CPF or a CNPJ and runs the matching library from the vendored source.
import { inspectCnpj } from './cnpj';
import { inspectCpf } from './cpf';

export type DetectedKind = 'cpf' | 'cnpj';

export interface Detection {
    kind: DetectedKind;
    /** Nothing typed yet (only spaces or punctuation). */
    empty: boolean;
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    formatted: string;
    /** Short facts to show under the verdict, e.g. the fiscal region. */
    facts: { label: string; value: string }[];
}

/**
 * A CPF has 11 digits and no letters; anything with a letter or more than 11
 * characters is read as a CNPJ (numeric or alphanumeric).
 */
export function detectKind(value: string): DetectedKind {
    const chars = value.toUpperCase().replace(/[^0-9A-Z]/g, '');
    return /[A-Z]/.test(chars) || chars.length > 11 ? 'cnpj' : 'cpf';
}

export function inspectDocument(value: string): Detection {
    const kind = detectKind(value);
    const empty = value.replace(/[^0-9A-Za-z]/g, '') === '';

    if (kind === 'cpf') {
        const r = inspectCpf(value);
        return {
            kind,
            empty,
            valid: r.valid,
            reason: r.reason,
            reasonText: r.reasonText,
            formatted: r.formatted,
            facts: r.valid ? [{ label: 'Região fiscal', value: r.regionStates.join(', ') }] : [],
        };
    }

    const r = inspectCnpj(value);
    return {
        kind,
        empty,
        valid: r.valid,
        reason: r.reason,
        reasonText: r.reasonText,
        formatted: r.formatted,
        facts: r.valid
            ? [
                  { label: 'Estabelecimento', value: r.isMatriz ? 'Matriz' : 'Filial' },
                  { label: 'Formato', value: r.isAlphanumeric ? 'Alfanumérico' : 'Numérico' },
              ]
            : [],
    };
}
