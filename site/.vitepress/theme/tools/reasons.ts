// Plain-language explanation (pt-BR) of each reason code. The codes themselves
// are stable and never translated: they come from spec/schema/reasons.json.
export const reasonText: Record<string, string> = {
    invalid_format: 'Caracteres ou formato errados.',
    wrong_length: 'Quantidade errada de dígitos: o CPF tem 11.',
    bad_check_digit: 'Os dois dígitos verificadores não conferem.',
    unknown_uf: 'O estado (UF) informado não existe.',
    known_invalid: 'Sequência reservada que nunca é emitida, como 111.111.111-11.',
    denied: 'O valor está numa lista de bloqueio passada por quem chamou.',
};
