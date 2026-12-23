// Logic behind the PIX key tool on /ferramentas, running @capibr/pix from the
// vendored source (see tools/cpf.ts).
import { generate, validate, type PixKeyType } from '@capibr/pix';
import { explainReason } from './reasons';
import { compactMeta } from './shared';

/** The five key types, in the order the library detects them, with a pt-BR label. */
export const PIX_KEY_TYPES: readonly { type: PixKeyType; label: string }[] = [
    { type: 'phone', label: 'Telefone' },
    { type: 'email', label: 'E-mail' },
    { type: 'evp', label: 'Chave aleatória (EVP)' },
    { type: 'cpf', label: 'CPF' },
    { type: 'cnpj', label: 'CNPJ' },
];

export interface PixInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    /** meta.keyType of a valid key, null when invalid. */
    keyType: PixKeyType | null;
    /** The pt-BR name of that type, null when invalid. */
    keyTypeLabel: string | null;
    meta: Record<string, unknown> | null;
}

export function inspectPix(value: string): PixInspection {
    const result = validate(value);
    const keyType = (result.meta?.keyType ?? null) as PixKeyType | null;

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: explainReason('pix', result.reason),
        normalized: result.normalized,
        keyType,
        keyTypeLabel: PIX_KEY_TYPES.find((k) => k.type === keyType)?.label ?? null,
        meta: compactMeta(result.meta),
    };
}

/** A valid PIX key of `type`, for test data (none is registered in the DICT). */
export function generatePixKey(type: PixKeyType): string {
    return generate(type);
}
