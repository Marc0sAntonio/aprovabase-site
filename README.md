# AprovaBase

Site de materiais digitais para concursos públicos, com catálogo organizado por concurso e cargo, páginas de ofertas e encaminhamento de compras para a Hotmart.

**[Acessar o site](https://aprovabase.pages.dev/)**

## Funcionalidades

- Navegação por concursos e seleção de cargos.
- Ofertas de materiais individuais e pacotes com descrição, conteúdo e preços.
- Amostras opcionais em PDF, acessíveis sem cadastro.
- Administração de concursos, cargos, materiais e ofertas pelo Sanity Studio.
- Publicação, arquivamento e republicação de ofertas com validação dos dados.
- Páginas de ofertas arquivadas preservadas, com indicação de indisponibilidade.
- Interface adaptada a celular, tablet e computador.

O pagamento e o acesso aos materiais adquiridos acontecem na Hotmart. O site não mantém contas de alunos ou uma biblioteca de compras. Preços e cadastros são mantidos separadamente nos dois sistemas.

## Tecnologias

| Camada             | Ferramentas            |
| ------------------ | ---------------------- |
| Site estático      | Astro e TypeScript     |
| Gestão de conteúdo | Sanity Studio e React  |
| Hospedagem         | Cloudflare Pages       |
| Testes             | Vitest e Playwright    |
| Qualidade          | Astro Check e Prettier |

O catálogo publicado no Sanity é consultado e validado durante o build. O Astro gera as páginas em `dist/`, que são publicadas no Cloudflare Pages. Atualizações de conteúdo precisam de um novo build para chegar ao site.

## Desenvolvimento

O projeto utiliza desenvolvimento assistido por IA, orientado por especificações. Requisitos, decisões e tarefas estão registrados em `.specs/`, com verificações automatizadas para o catálogo, a administração e os fluxos públicos.

## Executar localmente

Requisitos definidos no projeto: Node.js 22.12.0 ou superior e npm. O `package.json` registra npm 11.13.0 como gerenciador.

```sh
git clone https://github.com/Marc0sAntonio/aprovabase-site.git
cd aprovabase-site
npm ci
```

### Explorar com dados demonstrativos

Este comando utiliza o catálogo de teste do repositório, sem consultar o Sanity.

```sh
npx cross-env PUBLIC_APROVABASE_CATALOG_FIXTURE=1 npm run dev
```

Abra o endereço local informado pelo Astro no terminal. Os dados demonstrativos servem ao desenvolvimento e aos testes.

### Usar um catálogo do Sanity

Crie `.env` a partir de `.env.example` e preencha as variáveis do seu projeto.

```dotenv
SANITY_STUDIO_PROJECT_ID=seu_project_id
SANITY_STUDIO_DATASET=seu_dataset
PUBLIC_CONTACT_EMAIL=seu_email_publico
```

O dataset deve conter documentos publicados compatíveis com os schemas em `studio/schema/`. A edição pelo Studio exige uma conta autorizada no projeto Sanity. O arquivo `.env` é ignorado pelo Git.

```sh
npm run dev
npm run studio:dev
```

Execute os dois comandos em terminais separados para usar o site e o Studio simultaneamente.

## Verificações

```sh
npm run check
npm run test:unit
npm run test:integration
npm run test:e2e
```

Os testes E2E geram um build com dados demonstrativos e usam Microsoft Edge em modo headless. O Edge precisa estar instalado. `npm run verify:full` reúne checagem de tipos, formatação e as três suítes de testes.

## Build e publicação

```sh
npm run build
```

Configure as variáveis do Sanity no ambiente de build. A saída estática fica em `dist/`. Para gerar uma versão demonstrativa sem consultar o CMS, use `npm run build:test`.

O site é hospedado no Cloudflare Pages. A operação do catálogo e a configuração de publicação estão documentadas em [docs/operacao.md](docs/operacao.md).

## Estrutura

```text
src/        Páginas, componentes, estilos e carregamento do catálogo
shared/     Tipos e validações compartilhados
studio/     Schemas, validações e ações do Sanity Studio
tests/      Testes unitários, de integração e de navegador
docs/       Documentação operacional
.specs/     Requisitos, decisões e tarefas
```

O código também contém um TikTok Pixel limitado ao domínio de produção `aprovabase.pages.dev`; ele não é ativado nas visitas locais pelo hostname padrão.
