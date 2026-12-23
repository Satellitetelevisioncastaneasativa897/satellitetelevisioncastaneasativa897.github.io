# vendor/capibr

Cópias do código-fonte TypeScript dos pacotes Capibr usados pelas ferramentas do site
(`/ferramentas`). **Não edite estes arquivos à mão:** eles vêm de
[capibr/br](https://github.com/capibr/br) pelo script `scripts/sync-libs.mjs`.

Origem: commit `e53a3f49f02fa51cd893ba3647e6016f808dd15d` (branch `feat/ie`) de capibr/br.

| Pacote | Versão | Pasta de origem |
| ------ | ------ | --------------- |
| `@capibr/core` | 0.1.0 | `packages/js/core/src` |
| `@capibr/cpf` | 0.1.0 | `packages/js/cpf/src` |
| `@capibr/cnpj` | 0.1.0 | `packages/js/cnpj/src` |
| `@capibr/pix` | 0.1.0 | `packages/js/pix/src` |
| `@capibr/ie` | 0.1.0 | `packages/js/ie/src` |

Para atualizar:

```sh
CAPIBR_BR_PATH=../br npm run sync-libs
```
