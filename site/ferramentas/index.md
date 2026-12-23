---
description: Valide e gere CPF, CNPJ (com o alfanumérico), chave PIX e Inscrição Estadual dos 27 estados online, no navegador, com o código das bibliotecas Capibr. Nada do que você digita sai da página.
outline: [2, 2]
---

# Ferramentas online

Teste as bibliotecas sem instalar nada. Estas ferramentas rodam o próprio código-fonte de
[`@capibr/cpf`](/bibliotecas/cpf), [`@capibr/cnpj`](/bibliotecas/cnpj),
[`@capibr/pix`](/bibliotecas/pix) e [`@capibr/ie`](/bibliotecas/ie) no seu navegador, na mesma
versão que está no site, então o resultado é exatamente o que o pacote devolveria. **Nada do que
você digita sai da página.**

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

## Validador de CNPJ

Digite ou cole um CNPJ, numérico ou [alfanumérico](/bibliotecas/cnpj#o-cnpj-alfanumerico), com
ou sem máscara e em qualquer caixa. O resultado diz também se é a matriz e se tem letras.

<ClientOnly>
    <CnpjValidator />
</ClientOnly>

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/cnpj';

validate('12.ABC.345/01DE-35');
```

```php [PHP]
use Capibr\Cnpj\Cnpj;

Cnpj::validateValue('12.ABC.345/01DE-35');
```

:::

## Gerador de CNPJ

Gere CNPJs válidos para testes, com ou sem máscara, numéricos ou alfanuméricos (com pelo menos
uma letra nas 12 primeiras posições), até 100 de uma vez.

<ClientOnly>
    <CnpjGenerator />
</ClientOnly>

## Validador de chave PIX

Digite ou cole uma chave PIX: CPF ou CNPJ só com dígitos, e-mail, telefone com `+` ou chave
aleatória. O resultado mostra o tipo detectado (`meta.keyType`). A ferramenta confere a forma da
chave, não se ela está cadastrada no DICT.

<ClientOnly>
    <PixValidator />
</ClientOnly>

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/pix';

validate('+5511987654321').meta?.keyType; // 'phone'
```

```php [PHP]
use Capibr\Pix\Pix;

Pix::validateValue('+5511987654321')->meta?->keyType; // 'phone'
```

:::

## Validador de IE

Escolha o estado e digite a Inscrição Estadual, com ou sem máscara. Cada estado tem a sua
[regra](/bibliotecas/ie#os-27-estados), que aparece ao lado da lista.

<ClientOnly>
    <IeValidator />
</ClientOnly>

::: code-group

```ts [TypeScript]
import { validate } from '@capibr/ie';

validate('0013000001-9', 'MT');
```

```php [PHP]
use Capibr\Ie\Ie;

Ie::validateValue('0013000001-9', 'MT');
```

:::

## Gerador de IE

Gere Inscrições Estaduais válidas de qualquer um dos 27 estados, sem máscara, até 100 de uma vez.

<ClientOnly>
    <IeGenerator />
</ClientOnly>

::: warning Só para testes
Os números e as chaves gerados aqui são aleatórios e válidos, então podem coincidir com os de
uma pessoa ou empresa real. Use-os em testes e dados de exemplo, nunca para se passar por alguém.
:::

## Em breve

Os próximos documentos ganham validador e gerador aqui assim que os pacotes saírem: boleto,
CEP, placa, CNH e o [gerador](/bibliotecas/#utilidades) de pessoas, empresas e veículos
coerentes. Enquanto isso, o
[playground da identum](https://capibr.github.io/safeaccess-identum/playground) já testa 13
documentos.
