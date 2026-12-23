// Plain-language explanation (pt-BR) of each reason code. The codes themselves
// are stable and never translated: they come from spec/schema/reasons.json.

/** The documents that have a tool on /ferramentas. */
export type ToolDocument = 'cpf' | 'cnpj' | 'pix' | 'ie';

/** What each code means, for any document. */
export const reasonText: Record<string, string> = {
    invalid_format: 'Caracteres ou formato errados.',
    wrong_length: 'Quantidade errada de caracteres.',
    bad_check_digit: 'Os dígitos verificadores não conferem.',
    unknown_uf: 'O estado (UF) informado não existe.',
    known_invalid: 'Sequência reservada que nunca é emitida.',
    denied: 'O valor está numa lista de bloqueio passada por quem chamou.',
};

/** The same codes, said the way each document needs them. */
const byDocument: Record<ToolDocument, Partial<Record<string, string>>> = {
    cpf: {
        wrong_length: 'Quantidade errada de dígitos: o CPF tem 11.',
        bad_check_digit: 'Os dois dígitos verificadores não conferem.',
        known_invalid: 'Sequência reservada que nunca é emitida, como 111.111.111-11.',
    },
    cnpj: {
        invalid_format:
            'Caractere fora de 0-9 e A-Z nas 12 primeiras posições, ou letra nos dois dígitos verificadores.',
        wrong_length: 'Quantidade errada de caracteres: o CNPJ tem 14, sem contar a máscara.',
        bad_check_digit: 'Os dois dígitos verificadores não conferem.',
        known_invalid: 'Sequência reservada que nunca é emitida, como 00.000.000/0000-00.',
    },
    pix: {
        invalid_format:
            'Não tem a forma de nenhum dos cinco tipos de chave (CPF ou CNPJ só com dígitos, e-mail, telefone com + ou chave aleatória).',
        bad_check_digit: 'Tem 11 ou 14 dígitos, mas não é um CPF nem um CNPJ válido.',
    },
    ie: {
        bad_check_digit:
            'Não segue a regra do estado: quantidade de dígitos, dígitos iniciais ou dígito verificador.',
        unknown_uf: 'O estado informado não é uma das 27 UFs.',
    },
};

/** The explanation of `code` for `document`, or null when there is no code. */
export function explainReason(document: ToolDocument, code: string | null): string | null {
    if (!code) return null;
    return byDocument[document][code] ?? reasonText[code] ?? null;
}
