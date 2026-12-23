// Logic behind the CPF tools on /ferramentas. It runs the library from the
// vendored source (vendor/capibr, aliased as @capibr/cpf in the VitePress
// config), so the page shows exactly what the package returns.
import { format, generate, strip, validate } from '@capibr/cpf';
import { reasonText } from './reasons';

export interface CpfInspection {
    valid: boolean;
    reason: string | null;
    reasonText: string | null;
    normalized: string;
    formatted: string;
    stripped: string;
    /** Fiscal region code as returned in meta.uf, e.g. 'ES-RJ'. */
    region: string | null;
    /** The states of that region, e.g. ['ES', 'RJ']. */
    regionStates: string[];
    meta: Record<string, unknown> | null;
}

export function inspectCpf(value: string): CpfInspection {
    const result = validate(value);
    const meta = result.meta
        ? Object.fromEntries(Object.entries(result.meta).filter(([, v]) => v !== null))
        : null;
    const region = result.meta?.uf ?? null;

    return {
        valid: result.valid,
        reason: result.reason,
        reasonText: result.reason ? (reasonText[result.reason] ?? null) : null,
        normalized: result.normalized,
        formatted: format(value),
        stripped: strip(value),
        region,
        regionStates: region ? region.split('-') : [],
        meta,
    };
}

/** Generates `count` valid CPFs (clamped to 1..100), masked when `formatted` is true. */
export function generateCpfs(count: number, formatted: boolean): string[] {
    const n = Math.min(100, Math.max(1, Math.trunc(Number(count) || 1)));
    return Array.from({ length: n }, () => generate(formatted));
}
