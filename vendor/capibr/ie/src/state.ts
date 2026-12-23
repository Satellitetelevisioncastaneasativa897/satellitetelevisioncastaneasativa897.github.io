/**
 * Every Brazilian state by its IBGE code.
 *
 * The UF abbreviation is the key and the IBGE code the value. {@link Ie} takes
 * either form, and echoes the abbreviation back as `meta.uf`.
 */
export const StateEnum = {
    RO: 11,
    AC: 12,
    AM: 13,
    RR: 14,
    PA: 15,
    AP: 16,
    TO: 17,
    MA: 21,
    PI: 22,
    CE: 23,
    RN: 24,
    PB: 25,
    PE: 26,
    AL: 27,
    SE: 28,
    BA: 29,
    MG: 31,
    ES: 32,
    RJ: 33,
    SP: 35,
    PR: 41,
    SC: 42,
    RS: 43,
    MS: 50,
    MT: 51,
    GO: 52,
    DF: 53,
} as const;

/** IBGE code of a Brazilian state (e.g., `35` for SP). */
export type StateCode = (typeof StateEnum)[keyof typeof StateEnum];

/** Two-letter UF abbreviation of a Brazilian state (e.g., `'SP'`). */
export type StateUf = keyof typeof StateEnum;

/**
 * A state as {@link Ie} accepts it: the IBGE code (`35`, `StateEnum.SP`, `'35'`)
 * or the UF abbreviation in any case (`'SP'`, `'sp'`, `' Sp '`).
 */
// `string & {}` keeps editor suggestions for the UF literals while still
// accepting lower-case or padded input at runtime.
export type StateInput = StateCode | StateUf | number | (string & {});

const UFS = Object.keys(StateEnum) as StateUf[];

/**
 * Resolves a {@link StateInput} to its UF abbreviation, or `null` when it names
 * no Brazilian state.
 *
 * A number is read as the IBGE code. A string is trimmed; a string of digits is
 * read as the IBGE code (`'031'` is MG), anything else as a UF abbreviation in
 * any case. Any other value (plain JavaScript callers only) names no state.
 *
 * @internal
 */
export function resolveUf(state: StateInput): StateUf | null {
    let code: unknown = state;

    if (typeof state === 'string') {
        const value = state.trim();
        const uf = value.toUpperCase();
        code = /^[0-9]+$/.test(value)
            ? Number(value)
            : UFS.includes(uf as StateUf)
              ? StateEnum[uf as StateUf]
              : null;
    }

    return UFS.find((uf) => StateEnum[uf] === code) ?? null;
}
