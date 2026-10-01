# Lançamento da AprovaBase — tarefas

Design: design.md. Spec: spec.md. Estratégia: ../../project/TESTING.md.

Status: em execução; T01–T16 concluídas. A instrução de continuar foi interpretada como avanço para Execute com o desenho sem medição. Preferências de testes/ferramentas foram perguntadas; os padrões abaixo são recomendados e podem ser ajustados durante a execução.

## Limites

- Sem analytics, visitas/cliques, pixels ou controle de preferência de medição. Não habilitar Web Analytics automático na hospedagem.
- Desenvolvimento local pode usar fixtures explícitas. Produção não pode fingir catálogo real nem completar configurações ausentes com valores fictícios.
- Contas/dados reais condicionam T16–T19, mas não impedem T01–T15.
- Gates são comandos planejados, a criar em T01; ainda não foram executados. Testes são escritos e verificados na mesma tarefa que altera o comportamento.
- Cada tarefa de código verificada recebe commit próprio; tarefas externas registram configuração/evidência na documentação, sem credenciais. Não marcar completo com verificação real pendente.

## Ordem

1. Base: T01–T03.
2. Administração: T04–T07.
3. Leitura/projeção: T08–T09.
4. Site: T10–T15.
5. Configuração real, publicação e revisão: T16–T19.

Executar uma tarefa por vez; nenhuma marcada [P]. Embora existam ramificações independentes, configuração Git, fixtures e scripts são compartilhados. Subagentes de implementação recebem só tarefa/contexto relevante conforme a skill; não delegar a criação deste plano.

## Grafo de dependências

```text
T01 <- nenhuma
T02 <- T01
T03 <- T02
T04 <- T03
T05 <- T04
T06 <- T05
T07 <- T06
T08 <- T03
T09 <- T08
T10 <- T01
T11 <- T10
T12 <- T09, T10
T13 <- T12
T14 <- T09, T10
T15 <- T10
T16 <- T07
T17 <- T11, T13, T14, T15, T16
T18 <- T17
T19 <- T18
```

## Tarefas

### T01: Preparar o projeto e os comandos de verificação

- Status: concluída — gate `npm run verify:build` passou com 0 erros/avisos; 0 testes automatizados previstos nesta fundação; commit próprio incluído nesta entrega.
- Entrega: Criar a base Astro/TypeScript, scripts de verificação e Git local, sem provisionar serviços.
- Onde: package.json, lockfile, astro.config.mjs, tsconfig.json, configs de verificação, .gitignore e .env.example.
- Depende de: nenhuma.
- Reutiliza: spec/design, sem código existente.
- Requisitos: suporte ao fluxo do projeto.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: none. Gate: build — npm run verify:build.
- Concluída quando: Build estático mínimo compila; scripts documentados existem; segredos/arquivos gerados ficam fora do Git; dependências são verificadas e fixadas; configurações não instalam analytics.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build; git status --short. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: chore(project): initialize static storefront tooling.

### T02: Definir os modelos do catálogo

- Status: concluída — gate `npm run verify:build` passou com 0 erros/avisos; 0 testes automatizados previstos nesta tarefa; commit próprio incluído nesta entrega.
- Entrega: Definir Concurso, Cargo, Material e Oferta com preços em centavos, referências e metadados de publicação.
- Onde: shared/catalog/types.ts.
- Depende de: T01.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ADM-02.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: none. Gate: build — npm run verify:build.
- Concluída quando: Tipos distinguem conteúdo de Material de venda em Oferta; individual/pacote têm referências apropriadas; drafts não se confundem com ofertas arquivadas.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(catalog): define contest material and offer models.

### T03: Validar integridade e compatibilidade do catálogo

- Status: concluída — RED confirmou ausência do validador; GREEN passou com 12/12 testes, 0 erros/avisos no check e build estático concluído; commit próprio incluído nesta entrega.
- Entrega: Implementar validação pura reutilizável de referências, concurso/cargo, ofertas completas e composição preservada.
- Onde: shared/catalog/validate.ts e tests/unit/catalog-validation.test.ts.
- Depende de: T02.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ADM-03, PAC-01, PAC-02.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: unit. Gate: quick — npm run verify:quick.
- Concluída quando: Casos válidos passam; referência ausente, cargo/concurso incompatível, duplicidade, preço/link inválidos, amostra preenchida inválida e mudança de composição/endereço congelados são recusados; material sem amostra é aceito; arquivamento não altera pacotes; rascunhos incompletos podem ser salvos sem publicação.
- Casos previstos: 12 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:quick. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(catalog): validate offer eligibility and package integrity.

### T04: Configurar cadastros de concurso, cargo e material no Studio

- Status: concluída — schemas e configuração local compilam; gate `npm run verify:build` passou com 0 erros/avisos e 12/12 testes existentes; inspeção autenticada do Studio permanece corretamente em T16.
- Entrega: Configurar o Studio e os schemas relacionados de conteúdo, com campos em português e amostras PDF opcionais.
- Onde: sanity.config.ts, sanity.cli.ts e studio/schema/base.ts.
- Depende de: T03.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ADM-01, ADM-02.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: none. Gate: build — npm run verify:build.
- Concluída quando: Schemas compilam; referências fortes e relação com concurso/cargos estão definidas; material pode guardar somente amostra pública opcional, nunca PDF pago; validação reutiliza regras compartilhadas. Login real será comprovado em T16.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build; inspecionar campos no Studio local quando o projeto Sanity estiver configurado. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(studio): define contest role and material forms.

### T05: Configurar cadastro de ofertas individuais e pacotes

- Status: concluída — RED confirmou a ausência do adaptador; GREEN e gate completo passaram com 5/5 cenários de integração e os 12/12 testes unitários anteriores.
- Entrega: Criar formulário de Oferta e adaptar a validação ao contexto documental do Sanity.
- Onde: studio/schema/offer.ts, studio/validation/offer.ts e tests/integration/studio-offer.test.ts.
- Depende de: T04.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ADM-02, ADM-03, PAC-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: integration. Gate: full — npm run verify:full.
- Concluída quando: Preço, link e cargos são próprios por oferta; tipo controla referência individual/lista do pacote; draft incompleto é permitido; dados obrigatórios e incompatibilidades produzem erro de publicação. Testes locais do adaptador não serão apresentados como teste real do serviço.
- Casos previstos: 5 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(studio): add individual and package offer forms.

### T06: Implementar publicação com composição e endereço preservados

- Status: concluída — RED confirmou a ausência da ação; GREEN e gate completo passaram com 5/5 cenários novos, 10/10 testes de integração totais e 12/12 unitários.
- Entrega: Implementar ação de publicação que congele composição/endereço na primeira publicação e valide as posteriores.
- Onde: studio/actions/publish.ts e tests/integration/studio-publish.test.ts.
- Depende de: T05.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ADM-03, PAC-02, DISP-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: integration. Gate: full — npm run verify:full.
- Concluída quando: Primeira publicação persiste metadados; preço/texto podem mudar; composição/endereço existentes não; falha de operação não anuncia sucesso; validar a operação atômica suportada pelo SDK antes de implementá-la. Testar a ação e chamadas ao adaptador, além das regras puras.
- Casos previstos: 5 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(studio): preserve published package composition and urls.

### T07: Implementar arquivamento e duplicação de oferta

- Status: concluída — RED confirmou a ausência das ações; GREEN e gate completo passaram com 4/4 cenários novos, 14/14 testes de integração totais e 12/12 unitários.
- Entrega: Oferecer arquivar/republicar e duplicar como novo rascunho, preservando a oferta original.
- Onde: studio/actions/availability.ts e tests/integration/studio-availability.test.ts.
- Depende de: T06.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: PAC-02, DISP-01, DISP-03.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: integration. Gate: full — npm run verify:full.
- Concluída quando: Arquivar não altera Material nem outros pacotes; duplicar limpa metadados congelados e exige novo endereço; republicar revalida; remover ações de apagar/despublicar ofertas com URL já pública.
- Casos previstos: 4 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(studio): archive and duplicate offers independently.

### T08: Ler o catálogo publicado no build

- Status: concluída — RED confirmou a ausência do carregador; GREEN e gate completo passaram com 5/5 cenários novos, 19/19 testes de integração totais e 12/12 unitários.
- Entrega: Consultar Sanity no build, normalizar dados e validar antes de gerar páginas.
- Onde: src/lib/catalog/load.ts e tests/integration/catalog-load.test.ts.
- Depende de: T03.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ADM-03, DISP-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: integration. Gate: full — npm run verify:full.
- Concluída quando: Consulta exclui drafts e não usa CDN cache; não exige token de escrita; falha/retorno inválido falha o build, sem fallback silencioso a catálogo vazio. Fixtures são explícitas para desenvolvimento/testes e nunca fallback de produção.
- Casos previstos: 5 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(catalog): load and validate published cms content.

### T09: Projetar o catálogo para as páginas

- Status: concluída — RED confirmou a ausência da projeção; GREEN e gate rápido passaram com 4/4 cenários novos e 16/16 testes unitários totais.
- Entrega: Selecionar concursos/ofertas disponíveis e resolver materiais de pacotes independentemente da venda avulsa.
- Onde: src/lib/catalog/project.ts e tests/unit/catalog-projection.test.ts.
- Depende de: T08.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: CAT-01, CAT-02, CAT-03, OFE-03, DISP-02, DISP-03.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: unit. Gate: quick — npm run verify:quick.
- Concluída quando: Drafts não geram rotas; arquivadas não aparecem na vitrine mas mantêm dados de página; material avulso arquivado continua no pacote; cargo e concurso filtram corretamente.
- Casos previstos: 4 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:quick. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(catalog): project storefront and package content.

### T10: Criar o layout e o contato institucional

- Status: concluída — layout compartilhado, identidade tipográfica, navegação, rodapé e configuração de contato compilam; gate de build passou. O e-mail real continua como dado de lançamento em T18 e não foi inventado.
- Entrega: Criar um layout compartilhado com marca, navegação, rodapé e contato configurável.
- Onde: src/layouts/MainLayout.astro, src/styles/global.css e src/config/site.ts.
- Depende de: T01.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ATD-01, VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: none. Gate: build — npm run verify:build.
- Concluída quando: Fundo claro, contraste, foco visível e fontes de sistema; e-mail/prazo no rodapé; produção exige e-mail real; nenhum script de rastreamento ou controle de preferência de medição. Layout básico recebe check/build; comportamento de cada rota é verificado na tarefa da própria rota.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build; inspeção do layout local. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(ui): add brand layout and email support.

### T11: Criar a página inicial

- Status: concluída — RED confirmou a ausência da jornada de conteúdo; GREEN e gate completo passaram com 2/2 cenários E2E em Edge, além das suítes anteriores.
- Entrega: Apresentar a marca, concursos em destaque e o acesso ao catálogo. A explicação sobre pagamento e acesso pela Hotmart fica nas páginas das ofertas.
- Onde: src/pages/index.astro e tests/e2e/home.spec.ts.
- Depende de: T10.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: CAT-01, ATD-01, VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: e2e. Gate: full — npm run verify:full.
- Concluída quando: Visitante chega ao catálogo; compra/entrega e contato são claros; navegação e leitura funcionam em 360/768/1440 px com teclado.
- Casos previstos: 2 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full; inspeção visual nas três larguras. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(site): add AprovaBase homepage.

### T12: Criar a listagem de concursos

- Status: concluída — RED confirmou as rotas ausentes; GREEN e gate completo passaram com 2/2 cenários novos e 4/4 E2E totais.
- Entrega: Listar concursos que tenham ofertas disponíveis e permitir abrir suas páginas.
- Onde: src/pages/concursos/index.astro e tests/e2e/contest-list.spec.ts.
- Depende de: T09, T10.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: CAT-01, VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: e2e. Gate: full — npm run verify:full.
- Concluída quando: Concurso com oferta ativa aparece; concurso apenas com drafts/arquivadas não aparece; catálogo vazio tem mensagem compreensível; leitura funciona nas larguras planejadas.
- Casos previstos: 2 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(catalog): list available contests.

### T13: Criar a página do concurso e seleção de cargo

- Status: concluída — RED confirmou a rota e o filtro ausentes; GREEN e gate completo passaram com 4/4 cenários novos e 8/8 E2E totais.
- Entrega: Exibir ofertas do concurso em cards e filtrar por cargo com estado compartilhável na URL.
- Onde: src/pages/concursos/[slug].astro, src/components/OfferCard.astro, src/scripts/role-filter.ts e tests/e2e/contest-offers.spec.ts.
- Depende de: T12.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: CAT-02, CAT-03, VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: e2e. Gate: full — npm run verify:full.
- Concluída quando: Resumo/preço e links corretos; seleção mostra apenas ofertas adequadas; query string restaura seleção; cargo sem oferta mostra mensagem; seleção funciona por teclado. A página, seus cards e filtro formam um único fluxo verificável.
- Casos previstos: 4 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full; inspeção visual nas três larguras. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(catalog): show contest offers filtered by role.

### T14: Criar páginas próprias de oferta e indisponibilidade

- Status: concluída — RED confirmou as páginas ausentes; GREEN e gate completo passaram com 5/5 cenários novos e 13/13 E2E totais.
- Entrega: Renderizar oferta individual/pacote, amostras disponíveis, contato e link Hotmart, incluindo variante arquivada.
- Onde: src/pages/ofertas/[slug].astro e tests/e2e/offer-details.spec.ts.
- Depende de: T09, T10.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: OFE-01, OFE-02, OFE-03, OFE-04, DISP-02, DISP-03, ATD-01, VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: e2e. Gate: full — npm run verify:full.
- Concluída quando: Conteúdo/cargos/preço corretos; PDF cadastrado acessível sem cadastro; material sem amostra não exibe link vazio; pacote lista itens e amostras disponíveis mesmo com avulso arquivado; arquivada mantém URL/aviso sem compra; clique aponta ao destino exato sem fazer compra real; testes usam amostra PDF de fixture.
- Casos previstos: 5 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full; inspeção visual nas três larguras. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(offers): add material package and archived pages.

### T15: Criar página de endereço inexistente

- Status: concluída — RED confirmou a resposta sem interface; GREEN e gate completo passaram com 1/1 cenário novo e 14/14 E2E totais.
- Entrega: Mostrar explicação e retorno ao catálogo para endereço inexistente.
- Onde: src/pages/404.astro e tests/e2e/not-found.spec.ts.
- Depende de: T10.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Fixtures locais e runner recomendado quando aplicável.
- Tests: e2e. Gate: full — npm run verify:full.
- Concluída quando: Rota ausente retorna 404 com navegação útil; não confunde oferta arquivada com endereço ausente.
- Casos previstos: 1 novos cenários, sem apagar/pular casos anteriores. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:full. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: feat(site): add helpful not found page.

### T16: Configurar e validar o Studio na conta do usuário

- Status: concluída — projeto `ab8bltox`, dataset público `production` e Studio protegido em `aprovabase-admin.sanity.studio`; fluxos reais de publicação, edição permitida, bloqueio de endereço, duplicação, arquivamento, republicação e amostra PDF foram comprovados em dataset temporário isolado. Plano a US$ 0 com rebaixamento automático ao Free confirmado; telemetria do CLI desativada. A remoção dos dados temporários permanece pendente de autorização.
- Entrega: Configurar projeto Free e Studio hospedado, e demonstrar o fluxo autenticado com conta autorizada.
- Onde: Projeto/Studio Sanity, variáveis locais e docs/operacao.md.
- Depende de: T07.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: ADM-01, ADM-02, ADM-03, PAC-01, PAC-02, DISP-01, DISP-03.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Usar conta autorizada e ferramentas específicas disponíveis para a configuração real; não contornar autenticação.
- Tests: manual. Gate: build — npm run verify:build.
- Concluída quando: Plano gratuito confirmado; escrita exige login; sem segredos/PDFs pagos; criar/editar/publicar/arquivar/duplicar funciona realmente; amostra acessível. Não substituir teste autenticado por mocks nem publicar ofertas fictícias como reais.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build; demonstrar fluxo real e registrar evidências sem credenciais. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: docs(studio): record verified administrator setup.

### T17: Configurar publicação gratuita e atualização pelo CMS

- Status: em validação — repositório privado e Pages conectados; primeiro build publicado em `https://aprovabase.pages.dev`; variáveis do Sanity configuradas; ausência de scripts de analytics confirmada; deploy hook e webhook Sanity configurados. Falta comprovar um build acionado por publicação real no CMS e a preservação do último site quando um build falha.
- Entrega: Ligar Git/Pages e um webhook do catálogo publicado ao deploy hook protegido.
- Onde: Repositório remoto, Cloudflare Pages, webhook Sanity e docs/operacao.md.
- Depende de: T11, T13, T14, T15, T16.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: CAT-01, CAT-02, CAT-03, OFE-01, OFE-02, OFE-03, OFE-04, DISP-02, DISP-03, ATD-01, VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Usar conta autorizada e ferramentas específicas disponíveis para a configuração real; não contornar autenticação.
- Tests: manual. Gate: build — npm run verify:build.
- Concluída quando: Endereço pages.dev disponível sem plano pago; dist/ estático, sem Functions; drafts não acionam deploy; alterações/arquivamento aparecem após build; conteúdo inválido não substitui último site válido. Configurar Automatic Web Analytics como desativado, sem inserção de scripts pelo provedor.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build; publicar alteração e arquivamento controlados, conferir URL e logs reais. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: docs(deploy): record verified free publishing workflow.

### T18: Validar a primeira oferta e a jornada pronta para lançamento

- Status: pendente.
- Entrega: Cadastrar pelo menos uma oferta real pronta e conferir a jornada com os dados fornecidos pelo usuário.
- Onde: Conteúdo real no CMS/Hotmart e registro em docs/operacao.md.
- Depende de: T17.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: CAT-01, CAT-02, CAT-03, OFE-01, OFE-02, OFE-03, OFE-04, ATD-01, VIS-01.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Usar conta autorizada e ferramentas específicas disponíveis para a configuração real; não contornar autenticação.
- Tests: manual. Gate: build — npm run verify:build.
- Concluída quando: Preço/composição/link correspondem à Hotmart; se houver amostra real, ela abre; e-mail real e prazo visíveis; site em três telas e teclado; entrega configurada pelo responsável na Hotmart. Não realizar compra real, produzir material ou inventar política/credenciais. Pendências de atendimento/conteúdo resolvidas para os textos publicados.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build; conferência da oferta e do destino Hotmart pelo operador. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: docs(launch): record first offer readiness.

### T19: Preparar PR e solicitar a revisão

- Status: pendente.
- Entrega: Preparar PR com contexto, solução, requisitos cobertos e evidências verificadas, pedindo revisão no mecanismo disponível.
- Onde: Configuração do repositório, PR e registros .specs.
- Depende de: T18.
- Reutiliza: modelos/regras/layout dos predecessores aplicáveis, sem importar código do outro projeto.
- Requisitos: suporte ao fluxo do projeto.
- Ferramentas: shell/arquivos/Git e /tlc-spec-driven; documentação oficial se APIs exigirem verificação. Usar conta autorizada e ferramentas específicas disponíveis para a configuração real; não contornar autenticação.
- Tests: manual. Gate: build — npm run verify:build.
- Concluída quando: Commits pequenos preservados; todos os gates relevantes verdes; nenhuma tarefa pendente descrita como pronta; mecanismo de revisão identificado e solicitação confirmada, sem afirmar revisão automática antes da configuração. Não mesclar por conta própria.
- Casos previstos: 0 novos testes automatizados; a verificação indicada continua obrigatória. Quantidade é planejamento, não resultado; registrar contagem real antes/depois no Execute.
- Verificar: npm run verify:build; conferir conteúdo do PR e confirmação do pedido de revisão. Saída esperada: exit code 0 nas verificações locais e comportamento indicado comprovado; pendência externa não conta como sucesso.
- Commit previsto: docs(project): record launch validation and review handoff.

## Conferência do grafo e granularidade

| Tarefa | Depende de (definição) | Predecessores (grafo) | Entrega coesa | Resultado |
| --- | --- | --- | --- | --- |
| T01 | nenhuma | nenhuma | Preparar o projeto e os comandos de verificação | OK |
| T02 | T01 | T01 | Definir os modelos do catálogo | OK |
| T03 | T02 | T02 | Validar integridade e compatibilidade do catálogo | OK |
| T04 | T03 | T03 | Configurar cadastros de concurso, cargo e material no Studio | OK |
| T05 | T04 | T04 | Configurar cadastro de ofertas individuais e pacotes | OK |
| T06 | T05 | T05 | Implementar publicação com composição e endereço preservados | OK |
| T07 | T06 | T06 | Implementar arquivamento e duplicação de oferta | OK |
| T08 | T03 | T03 | Ler o catálogo publicado no build | OK |
| T09 | T08 | T08 | Projetar o catálogo para as páginas | OK |
| T10 | T01 | T01 | Criar o layout e o contato institucional | OK |
| T11 | T10 | T10 | Criar a página inicial | OK |
| T12 | T09, T10 | T09, T10 | Criar a listagem de concursos | OK |
| T13 | T12 | T12 | Criar a página do concurso e seleção de cargo | OK |
| T14 | T09, T10 | T09, T10 | Criar páginas próprias de oferta e indisponibilidade | OK |
| T15 | T10 | T10 | Criar página de endereço inexistente | OK |
| T16 | T07 | T07 | Configurar e validar o Studio na conta do usuário | OK |
| T17 | T11, T13, T14, T15, T16 | T11, T13, T14, T15, T16 | Configurar publicação gratuita e atualização pelo CMS | OK |
| T18 | T17 | T17 | Validar a primeira oferta e a jornada pronta para lançamento | OK |
| T19 | T18 | T18 | Preparar PR e solicitar a revisão | OK |

Arquivos de suporte e testes ficam juntos de seu comportamento. T13 inclui filtro/card necessários à página para ser verificável; T01 é uma configuração coesa de ferramentas. Não dividir esses suportes em tarefas sem resultado demonstrável.

## Conferência dos testes na própria tarefa

| Tarefa | Camada | Matriz exige | Planejado | Resultado |
| --- | --- | --- | --- | --- |
| T01 | config | none | none | OK |
| T02 | types | none | none | OK |
| T03 | rules | unit | unit | OK |
| T04 | schema | none | none | OK |
| T05 | adapter | integration | integration | OK |
| T06 | actions | integration | integration | OK |
| T07 | actions | integration | integration | OK |
| T08 | loader | integration | integration | OK |
| T09 | rules | unit | unit | OK |
| T10 | layout | none | none | OK |
| T11 | route | e2e | e2e | OK |
| T12 | route | e2e | e2e | OK |
| T13 | route | e2e | e2e | OK |
| T14 | route | e2e | e2e | OK |
| T15 | route | e2e | e2e | OK |
| T16 | external | manual | manual | OK |
| T17 | external | manual | manual | OK |
| T18 | external | manual | manual | OK |
| T19 | review | manual | manual | OK |

## Rastreabilidade

| Requisito | Tarefas | Estado |
| --- | --- | --- |
| CAT-01 | T09, T11, T12, T17, T18 | Planejado, não implementado |
| CAT-02 | T09, T13, T17, T18 | Planejado, não implementado |
| CAT-03 | T09, T13, T17, T18 | Planejado, não implementado |
| OFE-01 | T14, T17, T18 | Planejado, não implementado |
| OFE-02 | T14, T17, T18 | Planejado, não implementado |
| OFE-03 | T09, T14, T17, T18 | Planejado, não implementado |
| OFE-04 | T14, T17, T18 | Planejado, não implementado |
| ADM-01 | T04, T16 | Planejado, não implementado |
| ADM-02 | T02, T04, T05, T16 | Planejado, não implementado |
| ADM-03 | T03, T05, T06, T08, T16 | Planejado, não implementado |
| PAC-01 | T03, T05, T16 | Planejado, não implementado |
| PAC-02 | T03, T06, T07, T16 | Planejado, não implementado |
| DISP-01 | T06, T07, T08, T16 | Planejado, não implementado |
| DISP-02 | T09, T14, T17 | Planejado, não implementado |
| DISP-03 | T07, T09, T14, T16, T17 | Planejado, não implementado |
| ATD-01 | T10, T11, T14, T17, T18 | Planejado, não implementado |
| VIS-01 | T10, T11, T12, T13, T14, T15, T17, T18 | Planejado, não implementado |

Cobertura: 17 de 17 requisitos ativos mapeados; MET-01 removido e não reutilizado. Design, testes automatizados futuros e testes reais de configuração não são evidência de venda realizada.
