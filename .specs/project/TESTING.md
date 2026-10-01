# Estratégia de verificação — lançamento

Status: proposta de comandos e tipos para o projeto novo. Nada foi instalado ou executado. Preferências do usuário foram perguntadas; não há stack de testes preexistente.

## Padrões recomendados

- Vitest: regras puras e integração entre os adaptadores locais do CMS e suas operações. Mocks não comprovam autenticação, quotas ou publicação real no Sanity.
- Playwright com Chromium: rotas, seleção de cargo, amostras, links, arquivamento e larguras 360/768/1440 px. Não exigir três engines para a primeira versão.
- Check de tipos/compilação e formatação: configuração, tipos, schemas declarativos e layout básico, sem testes que apenas repitam campos ou CSS.
- Verificação real no Sanity/Cloudflare: obrigatória para tarefas de provisionamento e atualização; não substituída por fixture.
- Testes acompanham a tarefa que altera o comportamento. Inspeção visual de páginas faz parte das tarefas das páginas, não de uma fase que adie todos os testes.

Referências: [Vitest](https://vitest.dev/guide/), [Playwright](https://playwright.dev/docs/intro). Conferir APIs, compatibilidade e versões ao configurar em T01.

## Matriz de cobertura

| Camada | Identificador no plano | Tests obrigatório | Verificação |
| --- | --- | --- | --- |
| Configuração/ferramentas | config | none | Check e build; comandos/lockfile existentes. |
| Tipos de dados | types | none | Compilação de tipos. |
| Schemas declarativos de base | schema | none | Tipos/configuração; demonstrar os campos no Studio quando conectado. |
| Invariantes/projeção puras | rules | unit | Casos válidos e violações de regras do produto. |
| Adaptadores de validação | adapter | integration | Integração local com dados/documentos e erros. |
| Ações documentais | actions | integration | Chamar o adaptador correto, preservar dados e tratar falha. |
| Leitura/normalização CMS | loader | integration | Fronteira HTTP controlada, drafts, invalidade e falha de build. |
| Layout básico | layout | none | Check/build e inspeção; sem testes que espelhem CSS. |
| Rotas e seleção de cargo | route | e2e | Jornada da rota no mesmo commit. |
| Contas, provisionamento e conteúdo real | external | manual | Serviço/conta real, acrescido do gate automatizado existente. |
| PR/revisão | review | manual | Evidência dos gates e confirmação do pedido de revisão. |

## Comandos previstos

T01 deve criar os scripts abaixo; são contratos de planejamento, não comandos já disponíveis.

| Comando | Conteúdo |
| --- | --- |
| npm run check | Check de tipos da aplicação/Studio/regras e formatação dos arquivos de código. |
| npm run build | Gerar saída estática Astro em dist/. |
| npm run build:studio | Compilar o Studio, com configuração real fornecida para validar o serviço. |
| npm run test:unit | Executar testes em tests/unit/ com Vitest. |
| npm run test:integration | Executar testes em tests/integration/ com Vitest. |
| npm run test:e2e | Executar Playwright contra build/preview local com fixtures explícitas. |
| npm run verify:quick | Check e testes unitários existentes. |
| npm run verify:full | Check e suites existentes de unit, integration e e2e. |
| npm run verify:build | Gate full acrescido de build estático; build do Studio quando sua configuração real estiver disponível. |

Em T01/T02, ainda não há testes automatizados: registrar 0 e verificar check/build. Uma suite ainda não introduzida não precisa existir nesse estágio; assim que a primeira tarefa da camada criar a suite, ela passa a ser obrigatória. Não usar skips ou permitir uma suite desaparecida passar silenciosamente. Registrar quais suites existem e a contagem antes/depois de cada tarefa.

Configuração do CMS ausente é aceitável somente para desenvolvimento/check de tipos documentado. Build de produção deve exigir configuração real e nunca completar silenciosamente projectId, catálogo, e-mail ou links com fixtures. Build do Studio e login/publicação real serão comprovados em T16, sem alegar isso nos gates locais anteriores.

## Fixtures e dependências externas

Fixtures de teste conterão concursos/cargos distintos, material comum a cargos, pacote compatível, draft, oferta arquivada e PDF de amostra local. Ambiente de teste é explícito; nenhuma oferta fictícia deve ser apresentada como vendável em produção.

Testar href/destino de compra sem concluir pedido, informar cartão ou acessar materiais pagos. O teste não deve depender de uptime ou layout do checkout da Hotmart.

E-mail real, primeira oferta real e contas são pendências de lançamento; se a oferta tiver amostra, ela também precisa ser real. Placeholders locais são identificados e não contam como critérios cumpridos.

## Paralelismo

Unidades puras podem rodar paralelamente dentro do runner. Integrações usam seus próprios dados. Testes de browser compartilham build/fixtures, e configuração externa altera o mesmo catálogo: executar tarefas sequencialmente, sem [P] no plano inicial.

## Integridade e evidências

- Para comportamento novo, escrever os casos antes da implementação e confirmar falha pertinente; não enfraquecer assertions para passar.
- Gate não zero exige correção antes do commit; nenhuma contagem prevista em tasks.md é resultado real.
- Casos previstos são mínimos de cenários por tarefa, não uma promessa de total antes do código existir. Qualquer ajuste precisa de justificativa ligada aos critérios, sem eliminar cobertura.
- Inspecionar telas, teclado e zoom nas páginas; registrar limitações que testes automatizados não esclareçam.
- Sem testes de eventos de analytics: toda medição saiu do escopo. Cloudflare Web Analytics automático deve permanecer desativado.
