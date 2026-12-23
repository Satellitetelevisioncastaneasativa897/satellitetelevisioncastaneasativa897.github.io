// What the home page and the library headers show about each package. The
// catalog page (bibliotecas/index.md) is still the full list; keep both in step
// when a package changes status.

export type Status = 'prerelease' | 'published' | 'soon';

export interface Library {
    /** Package name, as in @capibr/<name> and capibr/<name>. */
    name: string;
    /** Short label for the document chips, e.g. 'CPF'. */
    label: string;
    /** One line on what it does. */
    summary: string;
    status: Status;
    /** Page on this site, when there is one. */
    link?: string;
}

export const libraries: Library[] = [
    {
        name: 'cpf',
        label: 'CPF',
        summary: 'Valida, formata e gera CPF, com a região fiscal.',
        status: 'prerelease',
        link: '/bibliotecas/cpf',
    },
    {
        name: 'cnpj',
        label: 'CNPJ',
        summary: 'CNPJ numérico e alfanumérico, com matriz ou filial.',
        status: 'prerelease',
        link: '/bibliotecas/cnpj',
    },
    {
        name: 'ie',
        label: 'IE',
        summary: 'Inscrição Estadual dos 27 estados, com a regra de cada UF.',
        status: 'prerelease',
        link: '/bibliotecas/ie',
    },
    {
        name: 'pix',
        label: 'PIX',
        summary: 'Chaves PIX dos cinco tipos, com o tipo detectado.',
        status: 'prerelease',
        link: '/bibliotecas/pix',
    },
    {
        name: 'core',
        label: 'core',
        summary: 'A base comum: códigos de motivo, resultado e classe base.',
        status: 'prerelease',
        link: '/bibliotecas/core',
    },
];

/** Documents on the roadmap, in the order of the catalog page. */
export const upcoming: string[] = [
    'Boleto',
    'CEP',
    'CNH',
    'RENAVAM',
    'Placa',
    'Título de eleitor',
    'PIS',
    'CNS',
    'Certidão',
    'Chave NF-e',
    'NCM',
    'CFOP',
    'Bancos',
    'Feriados',
    'Por extenso',
];

export const statusLabel: Record<Status, string> = {
    prerelease: 'Pré-lançamento',
    published: 'Publicada',
    soon: 'Em breve',
};

/** Requirements shown in the library headers. */
export const requirements = { node: 'Node.js 22+', php: 'PHP 8.3+' };
