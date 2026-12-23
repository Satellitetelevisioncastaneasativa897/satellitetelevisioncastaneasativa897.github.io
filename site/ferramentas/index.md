---
description: Valide e gere CPF online, no navegador, com o código da biblioteca @capibr/cpf. Nada do que você digita sai da página.
outline: [2, 2]
---

# Ferramentas online

Teste as bibliotecas sem instalar nada. Estas ferramentas rodam o próprio código-fonte do
[`@capibr/cpf`](/bibliotecas/cpf) no seu navegador, na mesma versão que está no site, então o
resultado é exatamente o que o pacote devolveria. **Nada do que você digita sai da página.**

## Validador de CPF

Digite ou cole um CPF, com ou sem máscara. O resultado aparece enquanto você digita.

<ClientOnly>
    <CpfValidator />
</ClientOnly>

O mesmo resultado em código:

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/cpf';

validate('529.982.247-25');
```

```php [PHP]
use Capibr\Cpf\Cpf;

Cpf::validateValue('529.982.247-25');
```

:::

## Gerador de CPF

Gere CPFs válidos para testes, com ou sem máscara, um ou vários de uma vez (até 100).

<ClientOnly>
    <CpfGenerator />
</ClientOnly>

::: warning Só para testes
Os números gerados são aleatórios e válidos, então podem coincidir com o CPF de uma pessoa real.
Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Em breve

Os próximos documentos ganham validador e gerador aqui assim que os pacotes saírem: CNPJ (com o
alfanumérico), IE dos 27 estados, PIX, boleto, CEP e o [gerador](/bibliotecas/#utilidades) de
pessoas, empresas e veículos coerentes. Enquanto isso, o
[playground da identum](https://capibr.github.io/safeaccess-identum/playground) já testa 13
documentos.
