---
layout: home
title: Capibr
titleTemplate: Ferramentas abertas para o que só existe no Brasil

hero:
    name: Capibr
    text: Ferramentas abertas para o que só existe no Brasil
    tagline: Validar, formatar e gerar CPF, CNPJ, IE, PIX, boleto, CEP e muito mais. Bibliotecas sem dependências, com a mesma API em TypeScript e PHP, e Python e Java a caminho.
    image:
        src: /logo.svg
        alt: Capi, a capivara mascote do Capibr
    actions:
        - theme: brand
          text: Começar
          link: /guia/comecar
        - theme: alt
          text: Playground
          link: /ferramentas/
        - theme: alt
          text: GitHub
          link: https://github.com/capibr

features:
    - icon: 🪶
      title: Zero dependências
      details: Cada pacote depende só da base comum (core), que não depende de nada. Instala rápido, funciona offline e não traz surpresa na sua árvore de dependências.
      link: /guia/comecar
      linkText: Instalar
    - icon: 🔁
      title: Mesma API em TS e PHP
      details: validate, isValid, format, strip e generate com os mesmos nomes, os mesmos códigos de motivo e o mesmo resultado nas duas linguagens.
      link: /bibliotecas/cpf
      linkText: Ver a API do CPF
    - icon: 🧪
      title: 100% de cobertura e teste de mutação
      details: Linhas, branches e funções cobertos por completo, e testes de mutação (Stryker e Infection) no CI para provar que os testes pegam erro de verdade.
      link: /sobre#qualidade
      linkText: Como testamos
    - icon: 📋
      title: Casos compartilhados no spec
      details: Um repositório só com os casos de teste que toda linguagem precisa passar. Se uma regra muda, o caso muda lá primeiro e nenhuma linguagem fica para trás.
      link: /spec
      linkText: Conhecer o spec
    - icon: 🔤
      title: CNPJ alfanumérico pronto
      details: O CNPJ com letras, que a Receita Federal emite desde julho de 2026, já é aceito pela identum ao lado do formato numérico, e o pacote cnpj do Capibr nasce com ele.
      link: /bibliotecas/#documentos
      linkText: Ver o catálogo
    - icon: 🧰
      title: Ferramentas no navegador
      details: Valide e gere CPF direto no site, rodando o próprio código da biblioteca. Nada do que você digita sai da página.
      link: /ferramentas/
      linkText: Abrir as ferramentas
---

<div class="home-extra">

## Comece em um minuto

::: code-group

```sh [npm]
npm install @capibr/cpf
```

```sh [composer]
composer require capibr/cpf
```

:::

::: code-group

```ts [TypeScript]
import { isValid, format, generate } from '@capibr/cpf';

isValid('529.982.247-25'); // true
format('52998224725'); // '529.982.247-25'
generate(true); // um CPF válido, com máscara
```

```php [PHP]
use Capibr\Cpf\Cpf;

Cpf::isValidValue('529.982.247-25'); // true
Cpf::formatValue('52998224725');     // '529.982.247-25'
Cpf::generate(true);                 // um CPF válido, com máscara
```

:::

Os pacotes `@capibr/cpf` e `capibr/cpf` estão em pré-lançamento: o código já está no
[repositório br](https://github.com/capibr/br) e a primeira versão sai em breve no npm e no
Packagist. Enquanto isso, a [`@safeaccess/identum`](/bibliotecas/#documentos) já valida 13
documentos e está publicada.

</div>

<style>
.home-extra {
    margin-top: 48px;
}
</style>
