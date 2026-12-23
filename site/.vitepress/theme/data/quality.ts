// Numbers for the quality section of the home page, taken from capibr/br on
// 2026-12-23 (commit 90a2dfb). Update them when the spec or the CI gates change.
//   spec cases:  spec/*.json, entries in "cases" (plus "stateCases" for IE)
//   coverage:    vitest.config.ts thresholds in every JS package (100)
//   mutation:    infection.json5 minMsi in every PHP package (100)
//   third-party dependencies: none in "dependencies" or "require"

export interface SpecCount {
    doc: string;
    cases: number;
    link: string;
}

export const specCases: SpecCount[] = [
    { doc: 'IE', cases: 453, link: '/bibliotecas/ie' },
    { doc: 'CNPJ', cases: 53, link: '/bibliotecas/cnpj' },
    { doc: 'PIX', cases: 52, link: '/bibliotecas/pix' },
    { doc: 'CPF', cases: 42, link: '/bibliotecas/cpf' },
];

export const totalSpecCases = specCases.reduce((sum, item) => sum + item.cases, 0);

export interface Gate {
    value: string;
    label: string;
    detail: string;
}

export const gates: Gate[] = [
    {
        value: '100%',
        label: 'de cobertura',
        detail: 'Linhas, branches, funções e statements, nos dez pacotes. O CI falha abaixo disso.',
    },
    {
        value: '100%',
        label: 'dos mutantes mortos',
        detail: 'O Infection altera o código PHP de propósito e exige que todo mutante seja pego. O Stryker faz o mesmo no TypeScript.',
    },
    {
        value: String(totalSpecCases),
        label: 'casos no spec',
        detail: 'Arquivos JSON que as duas linguagens leem e precisam passar, caso a caso.',
    },
    {
        value: '0',
        label: 'dependências de terceiros',
        detail: 'Cada pacote depende só de outros pacotes Capibr. Nada mais entra na sua árvore.',
    },
];
