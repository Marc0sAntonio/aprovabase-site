# Estado do projeto

## Situação atual

Specify, Design e Tasks consolidados. Execute concluído em T01–T16 e T17 em validação: base, domínio, Studio, rotas públicas, GitHub, Cloudflare Pages e webhooks estão implementados. A automação do CMS será comprovada na primeira publicação real; T18–T19 cobrem conteúdo de lançamento e revisão.

## Preferências e restrições

- Rapidez para lançar, sem data fixa.
- Custo inicial zero; domínio próprio dispensável.
- Interface pública adequada a celular, tablet e computador.
- Administração por uma pessoa, aceita em ferramenta separada e protegida.
- Materiais e divulgação são trabalho do usuário; não aprofundar produção, campanhas ou contagem de compradores neste projeto.
- Não implementar durante o interrogatório.
- Método `/tlc-spec-driven` adaptativo, conforme instruções do usuário.

## Decisões

- Em 02/10/2026, o usuário autorizou o Pixel TikTok DAVQCJ3C77U5PB60JTJG para apoiar anúncios. Esta decisão amplia a exclusão original de rastreamento: código base compartilhado em todas as páginas, ativado somente no domínio de produção aprovabase.pages.dev, com uma chamada page por carregamento. Sem API de Eventos, identificação manual ou eventos de compra no site; compras dependem da integração Hotmart. Verificação com SDK interceptado para não contaminar métricas.

- Correção autorizada em 02/10/2026: contato público marcos.agb.brito@gmail.com; nos pacotes, valor riscado significa soma dos avulsos, com legenda “Comprando separadamente”. Corrigir os cadastros Combo Teoria/Completo de individual para pacote, mantendo URLs, preços e conteúdo já anunciado. Migração excepcional dos metadados para reparar classificação, sem mudar a composição comercial; futuros pacotes continuam com composição congelada.

- Preço anterior opcional, informado manualmente na oferta em centavos e maior que o atual. Exibir riscado em vermelho; preço atual em verde. Campo vazio omite o preço anterior. Ordenação continua baseada no preço atual. Aplicar em cards e página da oferta, sem alterar a Hotmart.

- Site como vitrine; pagamento e acesso aos PDFs na Hotmart.
- A página inicial destaca automaticamente até três concursos, mostrando os materiais e pacotes publicados com seus preços, e mantém acesso à listagem completa sem exigir curadoria adicional no Sanity.
- Cards omitem o rótulo redundante das ofertas individuais para reduzir sua altura; pacotes conservam o rótulo “Pacote” para indicar que reúnem vários materiais.
- Ofertas são apresentadas por preço decrescente dentro de cada concurso; empates usam o título para manter uma ordem estável.
- O topo da página inicial mantém somente a mensagem principal e as ações; o texto introdutório e o bloco explicativo sobre a jornada foram removidos para reduzir conteúdo antes dos concursos.
- Concursos com múltiplos cargos e ofertas. Cada oferta informa os cargos atendidos.
- Materiais e pacotes vendidos separadamente por links próprios.
- Pacote com composição explícita e sem inclusão automática de materiais futuros.
- Todos os materiais do pacote precisam atender a cada cargo anunciado.
- Mudança de composição exige nova oferta; texto e preço podem mudar na oferta existente.
- Arquivamento remove a oferta do catálogo, preservando a página com aviso e sem compra.
- Arquivar a venda individual não arquiva pacotes nem remove suas amostras ou descrições.
- Cadastro manual nos dois sistemas; arquivar no site não encerra uma venda na Hotmart.
- Amostras opcionais. Quando cadastradas, são PDFs públicos abertos sem cadastro; quando ausentes, o site omite o link correspondente.
- Marca AprovaBase como apresentação pública.
- E-mail de atendimento com primeira resposta em até cinco dias úteis.
- Sem promessa de correções ou atualizações futuras como benefício da oferta. Tratamento de problemas nos materiais permanece pendente.
- Toda medição foi retirada do lançamento por instrução explícita do usuário: sem visitas, cliques, analytics, rastreamento ou controle de preferência associado à medição.

## Pendências

- Preferências de testes/ferramentas perguntadas antes das tarefas: recomendação de Vitest, Playwright, Git e documentação oficial, registrada em TESTING.md. Ajustar se o usuário informar outra preferência antes de Execute.
- Confirmar na configuração futura as quotas reais das contas, disponibilidade de endereços e operação do webhook/build.
- Disponibilizar a primeira oferta, preço, links e e-mail real de contato antes do lançamento; incluir amostra somente se houver uma versão pública adequada.
- Finalizar textos institucionais, paleta e tipografia.
- Esclarecer tratamento de problemas com materiais vendidos e informações correspondentes de compra/atendimento antes de publicar textos que tratem disso.
- Preparar repositório e fluxo de PR/revisão quando a implementação for iniciada.

## Fonte do método

Skill lida em D:/aprova_base/.agents/skills/tlc-spec-driven/SKILL.md e referências discuss.md, specify.md, project-init.md, design.md, tasks.md, implement.md e coding-principles.md. Esse caminho é uma referência de método em outro diretório; não significa reutilização de seu código ou de sua arquitetura.

## Decisões técnicas propostas em Design

- Usar Pages Free com endereço pages.dev, apesar da recomendação geral da Cloudflare de Workers para novos projetos. A conferência final de workers.dev mostrou recomendação de domínio próprio em produção e foco em projetos pessoais/hobby; a restrição de não comprar domínio favorece Pages, que documenta Astro estático, endereço gratuito e webhook Sanity. A proposta inicial de Workers foi revisada antes de qualquer implementação. Sem SSR/Functions ou runtime próprio por visita.
- Usar Sanity Free: painel separado, dataset público e somente conteúdo público/amostras. Nunca guardar PDFs vendidos ou credenciais. Leitura pública não implica escrita anônima.
- Separar Material de Oferta: arquivar a oferta avulsa não apaga o conteúdo necessário ao pacote. Esse detalhamento concretiza a independência das vendas decidida pelo usuário.
- Guardar composição inicial e endereço da oferta na primeira publicação; bloquear alterações de composição pelo fluxo Studio e validar novamente no build. Schema não protege contra administrador escrevendo diretamente na API.
- Publicações e arquivamento aparecem no site somente após build válido. Esse detalhe estende a decisão de publicação, pois elimina consulta CMS por visitante e mantém a última versão em caso de falha; não promete atualização imediata.
- Decisão substituída por instrução explícita do usuário: retirar a proposta de GA4 e o requisito MET-01. Isso elimina configuração de analytics, eventos, controle de preferência de medição e suas verificações, favorecendo rapidez. A intenção comercial continua acompanhada fora do site; os dados de vendas ficam na Hotmart. Não reutilizar o ID removido para outro requisito.
- Vercel Hobby descartado por restrição oficial a uso não comercial.
- Manter dependências/versões para verificação e lockfile durante Execute. Não presumir integrações prontas ou custos ilimitadamente gratuitos.
- O escopo exige Tasks formal após revisão do Design: mais de três passos e dependências entre CMS, site, publicação e verificação.
- A amostra do material deixou de ser condição de publicação por decisão do usuário. Se preenchida, continua restrita a PDF público HTTPS; o catálogo e as páginas aceitam sua ausência.

## Possibilidades futuras

- Medição de visitas e cliques somente se houver necessidade concreta, fora do escopo inicial e sem compromisso de execução.

## Próxima etapa

Concluir T17 ao publicar a primeira oferta real em T18: verificar a entrega do webhook, o build acionado pelo CMS e a preservação da versão pública diante de falha de build.

## Execução

- T01 concluída: Node 24/npm 11 existentes; Astro 7, TypeScript 6 compatível, Prettier e checker instalados com versões no lockfile. TypeScript 7 foi rejeitado pelo npm por incompatibilidade de peer dependency e não foi forçado.
- Gate T01: `npm run verify:build` — Astro check em 3 arquivos com 0 erros, 0 avisos e 0 hints; formatação aprovada; 1 página estática gerada; 0 testes previstos nesta tarefa.
- Telemetria Astro desativada de modo portátil nos comandos. Nenhuma medição do produto, Sanity ou hospedagem adicionada.
- T02 concluída: modelos de Concurso, Cargo e Material separados da união discriminada de ofertas individual/pacote; disponibilidade publicada/arquivada e composição/endereço iniciais persistidos nos tipos, sem estado de rascunho no domínio publicado.
- Gate T02: `npm run verify:build` — Astro check em 4 arquivos com 0 erros, 0 avisos e 0 hints; formatação aprovada; 1 página estática gerada; 0 testes antes/depois conforme planejado.
- T03 concluída: Vitest 5 configurado e validação pura adicionada para referências, concurso/cargo, PDFs públicos, preços, links Hotmart, compatibilidade de materiais, duplicidades e composição/endereço congelados.
- Test-first T03: RED falhou porque `shared/catalog/validate.ts` ainda não existia; GREEN passou com 12/12 testes unitários. O arquivamento da oferta individual não invalida o pacote.
- Gate T03: `npm run check`, `npm run test:unit` e `npm run build` — Astro check em 6 arquivos com 0 erros, 0 avisos e 0 hints; 12 testes aprovados; 1 página estática gerada.
- T04 concluída: Sanity Studio 6.16.0 configurado localmente com schemas em português para Concurso, Cargo e Material, referências fortes, validação de cargos do mesmo concurso e amostra pública restrita a PDF HTTPS. O schema não oferece campo para o PDF vendido.
- Gate T04: `npm run verify:build` — Astro check em 9 arquivos com 0 erros, 0 avisos e 0 hints; 12/12 testes existentes aprovados; 1 página estática gerada. O fluxo autenticado e a inspeção visual do Studio continuam reservados para T16, quando houver projeto/conta reais.
- T05 concluída: schema de Oferta com modos individual/pacote e adaptador de validação de publicação; rascunho incompleto pode permanecer salvo, enquanto publicação valida campos públicos, preço, Hotmart, referências e compatibilidade com concurso/cargos.
- Test-first T05: RED falhou pela ausência de `studio/validation/offer.ts`; GREEN passou com 5/5 testes de integração.
- Gate T05: `npm run verify:build` — Astro check em 12 arquivos com 0 erros, 0 avisos e 0 hints; 12/12 testes unitários e 5/5 de integração aprovados; 1 página estática gerada.
- T06 concluída: ação documental valida e publica em transação única; na primeira publicação grava timestamp, endereço e material/composição inicial. Republicações preservam esses metadados, aceitando alterações comerciais e recusando mudanças de endereço ou composição.
- Test-first T06: RED falhou pela ausência de `studio/actions/publish.ts`; GREEN passou com 5/5 cenários novos. Falhas de validação e commit não anunciam conclusão.
- Gate T06: `npm run verify:full` — Astro check em 14 arquivos com 0 erros, 0 avisos e 0 hints; 12/12 testes unitários e 10/10 de integração aprovados; formatação aprovada.
- T07 concluída: arquivamento altera somente a disponibilidade da oferta; republicação reutiliza a validação protegida; duplicação cria novo rascunho sem identidade, endereço ou metadados congelados. Ações de apagar/despublicar ofertas foram removidas do Studio.
- Test-first T07: RED falhou pela ausência de `studio/actions/availability.ts`; GREEN passou com 4/4 cenários novos.
- Gate T07: `npm run verify:full` — Astro check sem erros, avisos ou hints; 12/12 testes unitários e 14/14 de integração aprovados; formatação aprovada.
- T08 concluída: cliente Sanity direto, sem CDN ou token, lê somente a perspectiva publicada no build; normaliza documentos e reaplica `validateCatalog`. Fixture exige injeção explícita, e falhas de rede, estrutura ou semântica interrompem o build sem catálogo vazio substituto.
- Test-first T08: RED falhou pela ausência de `src/lib/catalog/load.ts`; GREEN passou com 5/5 cenários novos. O primeiro gate revelou apenas quatro erros de anotações TypeScript nos normalizadores/mocks, corrigidos sem mudar os cenários.
- Gate T08: `npm run verify:build` — Astro check em 18 arquivos com 0 erros, 0 avisos e 0 hints; 12/12 testes unitários e 19/19 de integração aprovados; 1 página estática gerada.
- T09 concluída: projeção separa ofertas disponíveis da lista de páginas próprias, exibe somente concursos com venda ativa, filtra por concurso/cargo e resolve materiais de pacote sem depender da disponibilidade da oferta avulsa.
- Test-first T09: RED falhou pela ausência de `src/lib/catalog/project.ts`; GREEN passou com 4/4 cenários novos. A primeira checagem pediu somente formatação dos arquivos novos.
- Gate T09: `npm run verify:quick` — Astro check em 20 arquivos com 0 erros, 0 avisos e 0 hints; 16/16 testes unitários aprovados; formatação aprovada.
- T10 concluída: layout sem dependências visuais externas, marca tipográfica, navegação, rodapé, foco visível e CSS responsivo. O contato vem de `PUBLIC_CONTACT_EMAIL`; sem valor real, a interface informa que será configurado antes do lançamento, e `requireConfiguredContact` permite impedir publicação sem esse dado.
- Gate T10: `npm run verify:build` — Astro check em 22 arquivos com 0 erros, 0 avisos e 0 hints; 16/16 testes unitários e 19/19 de integração aprovados; 1 página estática gerada. Inspeção visual completa acompanha as rotas T11–T15.
- T11 concluída: página inicial explica a marca, o fluxo concurso/cargo → amostra → Hotmart, o papel de pagamento/entrega e o prazo de atendimento, com CTA direto ao catálogo.
- Test-first T11: o primeiro E2E aprovou responsividade/teclado e falhou no conteúdo ainda ausente; depois, 2/2 passaram. Um localizador textual ambíguo foi tornado exato sem reduzir cobertura. O servidor E2E externo que não encerrava no Windows foi substituído por servidor estático com teardown explícito.
- Gate T11: `npm run verify:full` — Astro check em 25 arquivos com 0 erros, 0 avisos e 0 hints; 16/16 testes unitários, 19/19 de integração e 2/2 E2E aprovados em Edge; build de 1 página estática concluído dentro do E2E.
- T12 concluída: página de concursos lista apenas concursos com ofertas disponíveis, informa cargos e quantidade de ofertas e apresenta estado vazio útil. O catálogo de teste só é ativado pela flag explícita `PUBLIC_APROVABASE_CATALOG_FIXTURE=1`; sem ela, o build usa o Sanity e não recorre à fixture.
- Test-first T12: RED teve 2/2 cenários falhando pelas rotas ausentes; GREEN passou com os dois cenários novos. A rota de estado vazio é gerada somente no build explícito de testes.
- Gate T12: `npm run verify:full` — Astro check em 31 arquivos com 0 erros, 0 avisos e 0 hints; 16/16 testes unitários, 19/19 de integração e 4/4 E2E aprovados em Edge; build de teste gerou 3 páginas estáticas.
- T13 concluída: página estática por concurso mostra cards com tipo, resumo, preço e link; o seletor nativo filtra por cargo, restaura/atualiza `?cargo=` e informa quando não há oferta. A lista geral continua anunciando somente cargos efetivamente atendidos.
- Test-first T13: RED teve 4/4 cenários falhando pela rota ausente; após a implementação, um teste revelou que o `display: grid` do card anulava o atributo `hidden`. A regra global foi corrigida e 8/8 E2E passaram.
- Gate T13: `npm run verify:full` — Astro check em 35 arquivos com 0 erros, 0 avisos e 0 hints; 16/16 testes unitários, 19/19 de integração e 8/8 E2E aprovados em Edge; build de teste gerou 4 páginas estáticas.
- T14 concluída: páginas próprias exibem descrição, cargos, preço, conteúdo e amostras abertas; pacotes resolvem todos os materiais mesmo quando uma venda avulsa está arquivada. A variante arquivada preserva página/amostras, mostra “Oferta indisponível”, remove a compra e retorna ao concurso.
- Test-first T14: RED teve 5/5 cenários falhando pelas rotas ausentes; após a implementação, dois localizadores textuais ambíguos foram tornados exatos sem reduzir cobertura.
- Gate T14: `npm run verify:full` — Astro check em 37 arquivos com 0 erros, 0 avisos e 0 hints; 16/16 testes unitários, 19/19 de integração e 13/13 E2E aprovados em Edge; build de teste gerou 8 páginas estáticas.
- T15 concluída: página 404 explica o endereço inexistente e retorna ao catálogo; o servidor estático de teste serve `404.html` com status 404. O E2E também confirma que oferta arquivada permanece 200.
- Test-first T15: RED falhou porque o servidor só devolvia texto simples; GREEN passou com 1/1 cenário novo.
- Gate T15: `npm run verify:full` — Astro check em 39 arquivos com 0 erros, 0 avisos e 0 hints; 16/16 testes unitários, 19/19 de integração e 14/14 E2E aprovados em Edge; build de teste gerou 9 páginas estáticas.
- T16 concluída: organização e projeto AprovaBase criados no Sanity; projeto `ab8bltox`, dataset público `production` e Studio hospedado em `https://aprovabase-admin.sanity.studio`. A edição exige login. O teste Growth está a US$ 0 e o painel confirma rebaixamento automático ao Free; nenhuma assinatura paga foi criada. A telemetria do Sanity CLI foi desativada.
- Validação real T16: um dataset público temporário isolou dados marcados como teste. Foram comprovados cadastro/publicação de concurso, cargo, material e pacote, upload e abertura da amostra PDF, edição de preço, bloqueio do endereço publicado, duplicação sem endereço, arquivamento e republicação. O dataset `production` permaneceu vazio.
- Ajuste posterior da página inicial: ela passou a carregar o catálogo publicado e exibir até três cards de concursos disponíveis, reutilizando a apresentação da listagem completa. A fase Tasks foi dispensada porque a mudança teve três passos independentes e óbvios.
- T17 em validação: repositório privado `Marc0sAntonio/aprovabase-site` conectado ao Cloudflare Pages; site publicado em `https://aprovabase.pages.dev` a partir da branch `main`; build Astro estático usa o dataset `production`. Deploy hook do Cloudflare e webhook filtrado do Sanity foram configurados com drafts/versões desativados. A página pública foi aberta e não carregou scripts de analytics. A primeira publicação real ainda precisa comprovar o disparo CMS → build.
- Ajuste posterior: a amostra do material passou a ser opcional no Studio, no catálogo e nas páginas públicas. Quando não há arquivo, a oferta continua publicável e não exibe link de amostra; quando há, permanecem as validações de PDF público HTTPS. Gate: 17 testes unitários, 20 de integração e 15 E2E aprovados; build do Studio e build de produção aprovados.

- 2026-10-11: removido InitiateCheckout do clique no site após teste real confirmar duplicidade com a integração WEB da Hotmart. A Hotmart passa a ser a origem do início de checkout; ViewContent e o link de compra são preservados.
