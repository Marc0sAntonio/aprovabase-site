# Lançamento da AprovaBase — desenho técnico

Spec: spec.md. Decisões do interrogatório: context.md.

Status: aceito para avanço a Tasks após a instrução de continuar, com toda medição removida. Plano em tasks.md; serviços não provisionados e código não implementado.

## Escolha proposta

| Parte | Solução | Motivo |
| --- | --- | --- |
| Site público | Astro, TypeScript e CSS | Gerar páginas estáticas e acrescentar apenas o JavaScript necessário à seleção de cargo. |
| Hospedagem | Cloudflare Pages, plano Free | Servir arquivos estáticos em endereço pages.dev, sem servidor próprio nem renderização por requisição. |
| Administração | Sanity Studio, plano Free e hospedagem sanity.studio | Login existente, formulários configuráveis, relações entre documentos e arquivos de amostra. |
| Dados e amostras | Sanity Content Lake e Asset CDN | Um único serviço para catálogo e PDFs públicos de amostra. |
| Atualização | Sanity webhook → Cloudflare Pages Deploy Hook | Publicar conteúdo no painel aciona nova geração e publicação do site. |
| Compra e entrega | Links para ofertas da Hotmart | Nenhuma API, sincronização, conta de aluno ou entrega no site. |

Versões de dependências serão verificadas na implementação e fixadas no lockfile; este documento não presume versões ou APIs ainda não verificadas.

## Pesquisa e reutilização

O diretório atual contém somente documentação: não há aplicativo, stack, convenções de código ou componentes existentes para reutilizar. Não importar código do diretório D:/aprova_base apenas por compartilhar o nome da marca. A skill nesse diretório serve como referência do método.

A cadeia de verificação foi: diretório atual → documentos do projeto → inventário de ferramentas → documentação oficial na web. Context7 não está disponível entre as ferramentas desta sessão. A pesquisa de CMS foi delegada conforme a skill; a consolidação e as decisões foram feitas no contexto principal.

### Evidência e limites dos planos

Fontes verificadas durante esta etapa; reconferir planos ao configurar as contas.

- Pages: requisições aos arquivos estáticos gratuitas e ilimitadas; funções dinâmicas têm quotas separadas e não fazem parte da proposta. [Pages pricing](https://developers.cloudflare.com/pages/functions/pricing/).
- Pages Free: 500 builds/mês, um build simultâneo, timeout de 20 minutos, 20.000 arquivos e 25 MiB por arquivo. As amostras ficam no Sanity, fora desse limite por arquivo da hospedagem. [Pages limits](https://developers.cloudflare.com/pages/platform/limits/).
- Pages possui deploy hooks por HTTP POST e integração documentada diretamente com Sanity. [Deploy Hooks](https://developers.cloudflare.com/pages/configuration/deploy-hooks/).
- Astro estático pode ser publicado com build npm run build, saída dist/ e endereço gratuito pages.dev. Não instalar adapter SSR como requisito. [Astro deployment](https://docs.astro.build/en/guides/deploy/), [Astro on Pages](https://developers.cloudflare.com/pages/framework-guides/deploy-an-astro-site/).
- Cloudflare recomenda Workers para projetos novos, mas recomenda domínio próprio em produção e descreve workers.dev como voltado a projetos pessoais/hobby não críticos para negócios. Escolher Pages é uma exceção deliberada à recomendação geral por combinar o endereço gratuito documentado com a restrição do usuário de não comprar domínio. Pages continua disponível e suporta este fluxo; não presumir garantia permanente de plataforma. [Pages overview](https://developers.cloudflare.com/pages/), [workers.dev](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/).
- Sanity Free: 20 usuários, papéis Administrator/Viewer, dois datasets públicos, 10.000 documentos, dois webhooks, 250.000 requisições API/mês, um milhão API CDN/mês, 100 GB de assets e 100 GB de banda/mês. Hospedagem Studio incluída. Drafts e documentos de assets entram nas quotas. [Pricing](https://www.sanity.io/pricing), [Quota management](https://www.sanity.io/docs/platform-management/plans-and-payments).
- Sanity não oferece dataset privado no Free. Leitura de documentos publicados é pública; escrita e drafts exigem autenticação. Assets são públicos independentemente de publicação: guardar somente amostras, nunca os PDFs vendidos. [Data security](https://www.sanity.io/docs/content-lake/keeping-your-data-safe), [Assets](https://www.sanity.io/docs/content-lake/assets).
- Não foi encontrada restrição de Sanity Free a uso exclusivamente pessoal nas páginas oficiais consultadas; sua adequação ao catálogo comercial é uma interpretação dessas fontes, sem promessa de gratuidade ilimitada. [Pricing](https://www.sanity.io/pricing), [Terms](https://www.sanity.io/legal/tos).
- Vercel Hobby foi descartado por restringir uso a projetos pessoais não comerciais. [Hobby plan](https://vercel.com/docs/plans/hobby).

Não habilitar planos pagos, add-ons, AI, serviços de e-mail, R2 ou outros produtos faturáveis como dependência do lançamento. Quotas podem bloquear alterações ou arquivos; não tratar zero gasto inicial como capacidade ilimitada ou SLA.

## Fluxos e responsabilidade

1. O responsável prepara a venda, o preço e a entrega na Hotmart.
2. No Studio autenticado, cadastra concurso, cargos, conteúdo do material, amostra opcional e oferta individual ou pacote.
3. O Studio valida o cadastro; publicar disponibiliza a versão editorial e aciona um webhook, ignorando autosaves/drafts.
4. Pages lê o catálogo publicado durante o build, verifica invariantes e gera páginas Astro. Não consultar o CMS em cada visita nem pelo navegador.
5. A versão validada é publicada. O visitante encontra a oferta, consulta a amostra no CDN quando houver e segue o link da Hotmart.
6. Texto, preço ou disponibilidade são mantidos manualmente nos dois sistemas. O webhook atualiza o site a partir do CMS; não sincroniza com a Hotmart.

A atualização pública ocorre após um build bem-sucedido, não no instante do clique em publicar/arquivar. Não prometer tempo fixo. Orientar o responsável a conferir o site após a atualização. Em uma retirada urgente de venda, agir também na Hotmart.

Se o build falhar, não substituir o site por saída parcial ou catálogo vazio: conservar a última versão publicada e apresentar o erro nos logs do serviço. O responsável poderá corrigir o conteúdo e republicar ou executar Retry na Cloudflare. Não criar painel de deploy ou notificações customizadas no MVP.

## Modelo de dados

Separar conteúdo de material e oferta comercial é necessário para preservar um material nos pacotes depois de arquivar sua venda avulsa.

| Documento | Campos principais | Relações |
| --- | --- | --- |
| Concurso | id, nome, slug | Cargos e materiais apontam para o concurso. |
| Cargo | id, nome, identificador | Pertence a um concurso. |
| Material | id, título, descrição, conteúdo incluído, arquivo PDF de amostra opcional | Pertence a um concurso e atende uma lista de cargos. Não contém PDF vendido, preço ou disponibilidade de venda. |
| Oferta | id, tipo individual/pacote, título, slug, resumo, descrição, preço em centavos BRL, URL HTTPS Hotmart, estado comercial | Pertence a um concurso e informa cargos atendidos. Individual referencia um Material; pacote referencia uma lista ordenada de Materiais. |
| Metadados da Oferta | primeira publicação, composição congelada, endereço inicial | Persistidos para proteger a composição e a estabilidade do link após publicação. Não são campos comerciais livremente editáveis. |

Textos institucionais, e-mail de contato e identidade visual ficam na configuração do site, fora dos formulários do catálogo. Imagem de capa não é requisito obrigatório nem condição de publicação: o catálogo deve funcionar com título e apresentação tipográfica.

Usar referências fortes para concurso/cargo/material. Material não será apagado ou despublicado enquanto houver oferta que o referencie. Não expor documentos de rascunho por consultas autenticadas ou bundle público.

### Invariantes editoriais

- Material e cargos associados precisam pertencer ao mesmo concurso.
- Oferta individual anuncia apenas cargos atendidos pelo material.
- Pacote tem pelo menos um material, sem duplicados e do mesmo concurso; todo cargo anunciado deve ser atendido por todos os materiais incluídos.
- Preço é inteiro em centavos, positivo para as ofertas pagas; texto público usa formatação BRL. Links obrigatórios devem estar completos na publicação. A amostra pode faltar; quando preenchida, deve ser um PDF público HTTPS válido.
- Ao publicar o pacote pela primeira vez, persistir sua composição inicial. Na republicação, comparar a lista com a composição persistida e recusar a mudança, oferecendo duplicar como nova oferta em rascunho. Texto, preço, link e disponibilidade continuam editáveis.
- Congelar o endereço da oferta na primeira publicação; duplicar gera outro identificador/endereço. Não reutilizar endereço arquivado para outra oferta.
- Alterar cargos de um material exige revalidar ofertas individuais e pacotes disponíveis que o referenciam. Mostrar as ofertas dependentes e bloquear a publicação de uma alteração incompatível até ajustar ou arquivar as ofertas envolvidas. Arquivamento permite retirar uma oferta incompatível de venda; republicar exige nova validação de compatibilidade.
- Uma oferta arquivada pode ser republicada preservando composição e endereço.

Usar validações Studio e ações documentais de publicação/arquivamento, com as mesmas regras puras na validação do build. Remover ações editoriais que apaguem/despubliquem ofertas com endereço já público; usar arquivamento.

Validações de schema e readOnly do Sanity são controles de interface, não regras de autorização no servidor. Um administrador com acesso direto à API pode contorná-las. O MVP pressupõe um único operador pelo Studio, sem integrações com escrita: o build também rejeita conteúdo inválido e só renderiza composição coerente com os metadados persistidos. Não afirmar imutabilidade contra alterações administrativas arbitrárias; integridade nesse cenário exigiria outro mecanismo e seria nova decisão de arquitetura. [Validation](https://www.sanity.io/docs/studio/validation), [Schema validation limits](https://www.sanity.io/docs/content-lake/schema-validation-and-the-content-lake), [Document Actions](https://www.sanity.io/docs/studio/document-actions-api).

## Estados e consultas

Rascunho usa drafts nativos do Sanity: nunca publicar documento de negócio com estado rascunho só para escondê-lo no site. Ofertas publicadas possuem disponibilidade publicada ou arquivada. Autosave de alterações mantém a versão pública anterior até a republicação.

- Catálogo: ofertas publicadas e disponíveis; concursos sem essas ofertas não aparecem como opções disponíveis.
- Página de concurso: ofertas disponíveis do concurso, com seleção client-side de cargo e endereço compartilhável por query string.
- Página própria: gerar para todas as ofertas publicadas, inclusive arquivadas.
- Oferta arquivada: aviso, ausência de compra e link de volta às ofertas disponíveis; não apagar URL nem redirecionar silenciosamente.
- Conteúdo de pacote: resolver os materiais por suas referências; jamais filtrar pelo estado de suas ofertas individuais. As amostras cadastradas dos materiais incluídos continuam acessíveis.
- Drafts: excluir pelo perspective publicado, sem token de escrita. Consulta no build sem cache CDN para não depender de conteúdo editorial desatualizado.

O dataset público conterá só informações que podem ser públicas: nomes, descrições, preços, links comerciais, amostras e metadados não secretos. Ofertas arquivadas ainda serão legíveis pela API, como já seriam pela página. Credenciais, URL secreta de deploy hook e PDFs pagos ficam fora do dataset.

## Rotas e apresentação

| Rota | Conteúdo |
| --- | --- |
| / | Marca AprovaBase, explicação breve, acesso ao catálogo e orientações essenciais de compra/atendimento. |
| /concursos/ | Concursos com ofertas disponíveis. |
| /concursos/[slug]/ | Seleção de cargo, cards de materiais individuais e pacotes, resumo e preço. |
| /ofertas/[slug]/ | Descrição, conteúdo/itens incluídos, cargos, preço, amostras disponíveis e compra na Hotmart; variante de indisponibilidade. |
| 404 | Explicação e retorno ao catálogo. |

Não criar página Sobre, blog, FAQ ou contato separados como requisito inicial. Informações institucionais e respostas essenciais podem ocupar blocos das páginas e rodapé.

Proposta visual: branco/cinza claro, texto escuro e azul de destaque; tipografia de sistema para evitar dependência de fontes externas. Cor exata e contraste serão verificados ao criar a interface. Cards com mesma hierarquia, coluna única em telas estreitas e grade nas largas. Pacote deve explicar inclusão e preço; não mostrar desconto sem preço-base real.

Usar HTML semântico, foco visível e navegação por teclado. Links de compra e amostra são links normais, sem handlers de rastreamento. Amostras usam visualizador/download nativo do navegador, sem implementar leitor PDF. Comunicar quando o link abre nova aba. Layout sem rolagem horizontal nas larguras de verificação 360, 768 e 1440 px; conferir também teclado e zoom.

## Componentes e organização proposta

Um repositório, um lockfile e configuração simples; não introduzir framework de monorepo ou backend.

| Parte | Local proposto | Contrato e responsabilidade |
| --- | --- | --- |
| Modelos e regras | shared/catalog/ | Tipos normalizados e validateCatalog; reutilizados pelo Studio/build sem depender de APIs UI. |
| Administração | studio/ e sanity.config.ts | Schemas em português, validação, publicação/arquivamento e duplicação de oferta. Login hospedado pelo Sanity. |
| Leitura CMS | src/lib/catalog/ | loadPublishedCatalog → catálogo tipado, validação de referências e projeção de dados públicos no build. |
| Páginas | src/pages/ | Gerar rotas, catálogo, ofertas e 404. |
| UI | src/components/, src/layouts/ e src/styles/ | Cards, detalhe, amostras, seleção de cargo e contato. Sem SPA ou React no site público. |
| Configuração institucional | src/config/ | Marca, contato e textos definidos para o lançamento. |
| Publicação | Configuração Cloudflare Pages e instruções operacionais | Assets de dist/, sem SSR ou Functions, integração Git, previews de PR e um webhook CMS. |

Sanity Studio usa seu próprio runtime React, sem transformá-lo em dependência de renderização do site público. Esses locais são planejamento, não arquivos de implementação já criados.

## Medição fora do lançamento

Por decisão explícita do usuário, não implementar medição de visitas ou cliques, analytics, rastreamento, eventos, pixels, integração de conversões ou controle de preferência associado à medição. A proposta anterior foi retirada para reduzir trabalho e dependências do lançamento. Não criar propriedade de analytics, instalar scripts de medição ou adicionar suas verificações ao fluxo de execução.

Medição fica como possibilidade futura, sem requisito ou compromisso nesta versão. Dados de vendas permanecem na Hotmart; não há integração para consultá-los no site.

## Acesso administrativo

Studio: um administrador autorizado; nenhuma tela de senha/recovery desenvolvida. URL do Studio pode ser pública, mas editar exige login. CORS apenas das origens de Studio necessárias; não adicionar escrita anônima. Nunca colocar token de escrita no bundle. Proteger a URL do deploy hook na configuração servidor-servidor, não no Studio/browser.

## Falhas e operação

| Situação | Comportamento |
| --- | --- |
| Conteúdo incompleto/incompatível | Erro específico no Studio; build inválido não substitui o site. |
| Quota ou falha CMS no build | Build falha; manter versão publicada e corrigir/reexecutar. |
| Webhook não entregue | Conferir logs, reexecutar pela Cloudflare; não prometer atualização imediata. |
| Amostra indisponível no CDN | Compra e páginas continuam utilizáveis; operador corrige arquivo/limite. Não prometer disponibilidade da amostra sem limites. |
| Cargo sem oferta | Mostrar mensagem e permitir escolher outro cargo/concurso. |

Manter exportação do catálogo e cópias locais das amostras como rotina do operador, sem desenvolver sistema de backup. Sanity Free possui limites e histórico curto; não depender dele como histórico permanente de venda. A oferta comprada e a entrega continuam sob gestão da Hotmart.

## Rastreabilidade para execução futura

| Requisitos | Solução no desenho | Verificação necessária |
| --- | --- | --- |
| CAT-01–03 | Rotas de concurso e seleção por cargo | Fixtures para concursos/cargos e navegação pública. |
| OFE-01–04 | Páginas de oferta, amostras CDN e links Hotmart | Conteúdo, PDF e destino; não simular venda real como teste. |
| ADM-01–03 | Studio/login, schemas e publicação validada | Fluxo real autenticado e bloqueio de publicação incompleta. |
| PAC-01–02 | Relações, congelamento inicial e duplicação | Testes de incompatibilidade e mudança de composição. |
| DISP-01–03 | Draft nativo, arquivo público e separação Material/Oferta | Arquivar avulso sem alterar pacote nem quebrar link antigo. |
| ATD-01 | Configuração institucional e rodapé/ofertas | E-mail real e prazo visíveis. |
| VIS-01 | Astro/CSS e controles acessíveis | 360/768/1440 px, teclado, leitura e zoom. |

## Pendências e limite desta etapa

- Executar o plano em tasks.md, respeitando atualização após build e os limites gratuitos documentados.
- Na implementação, confirmar contas, quotas reais e disponibilidade dos endereços; criar projeto Sanity, Studio, hospedagem e webhook. Não foram criados nesta etapa.
- Antes do lançamento, fornecer dados da primeira oferta, amostras, links e e-mail real, além de resolver os textos pendentes de atendimento/problemas nos materiais.
- Definir repositório remoto e mecanismo disponível de pedido automático de revisão de PR. Não assumir que revisão acontece sem configuração.
- Tasks foi dimensionada formalmente: infraestrutura, CMS, invariantes de pacote, site e publicação têm dependências e não são até três passos óbvios. Não iniciar Execute como tarefa rápida.
- Nenhum teste de funcionamento do site foi executado: ainda não existe implementação. A verificação desta etapa é documental e de compatibilidade com os requisitos.
