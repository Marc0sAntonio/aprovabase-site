# Lançamento da AprovaBase — especificação

Status: Specify consolidado; Design em design.md e tarefas em tasks.md, sem implementação.

## Problema

A AprovaBase precisa apresentar e vender materiais digitais para diferentes concursos com uma operação simples. O responsável precisa manter o catálogo sozinho, enquanto a Hotmart cuida do pagamento e do acesso aos PDFs comprados.

## Objetivos

- Lançar o mais rápido possível, sem data fixa, com pelo menos uma oferta pronta.
- Permitir encontrar, avaliar e acessar a compra de uma oferta em celular, tablet e computador.
- Permitir administrar o catálogo sem alterar código a cada nova oferta.
- Usar infraestrutura sem gasto inicial e endereço gratuito aceitável.

## Fora do escopo

Produção dos materiais; campanhas; apuração da meta de compradores; pagamento e entrega no site; contas de alunos; biblioteca de compras; carrinho; combos montados pelo comprador; sincronização com Hotmart; cadastro para acessar amostras; editor visual; edição administrativa de conteúdo institucional; toda medição de visitas e cliques, analytics, rastreamento e painel de métricas; configuração de eventos e controle de preferência associados à medição; branding completo; domínio próprio obrigatório; promessa de atualizações ou inclusão de materiais futuros.

## P1 — Encontrar uma oferta

Como visitante, quero escolher concurso e cargo para encontrar materiais adequados.

- CAT-01: QUANDO o visitante acessar o site, ENTÃO o site DEVERÁ apresentar a marca, destacar até três concursos com suas ofertas publicadas e preços e permitir chegar à listagem completa.
- CAT-02: QUANDO selecionar um concurso, ENTÃO o site DEVERÁ mostrar suas ofertas publicadas, com resumo e preço, e permitir selecionar cargo.
- CAT-03: QUANDO selecionar um cargo, ENTÃO o site DEVERÁ mostrar apenas ofertas que atendam àquele cargo.

Verificação independente: cadastrar ofertas para cargos distintos e conferir a listagem e a seleção por cargo.

## P1 — Avaliar e comprar

Como visitante, quero entender o conteúdo, consultar uma amostra quando disponível e acessar a compra.

- OFE-01: QUANDO abrir uma oferta publicada, ENTÃO o site DEVERÁ apresentar sua página própria com título, concurso, descrição, conteúdo incluído, cargos atendidos, preço, link de compra correspondente e amostra quando cadastrada.
- OFE-02: QUANDO um material possuir amostra e o visitante clicar em “Ver amostra em PDF”, ENTÃO o visitante DEVERÁ acessá-la sem cadastro, e-mail ou login; quando não possuir, a página NÃO DEVERÁ exibir esse link.
- OFE-03: QUANDO abrir um pacote, ENTÃO o site DEVERÁ mostrar a lista de materiais incluídos, suas descrições e as amostras disponíveis.
- OFE-04: QUANDO clicar em comprar, ENTÃO o site DEVERÁ encaminhar ao link cadastrado da Hotmart, deixando claro onde ocorrem pagamento e acesso ao material.

Verificação independente: publicar ofertas de teste com e sem amostra e verificar informações, presença condicional do link de amostra e encaminhamento ao link correto. A configuração real da entrega é responsabilidade do operador na Hotmart.

## P1 — Administrar catálogo e pacotes

Como responsável, quero cadastrar e manter as ofertas sem depender de mudanças no código.

- ADM-01: QUANDO o responsável acessar a administração, ENTÃO a ferramenta DEVERÁ exigir acesso protegido e permitir gerenciar concursos, cargos, materiais, pacotes e amostras. Ferramenta separada é aceitável.
- ADM-02: QUANDO cadastrar uma oferta, ENTÃO a administração DEVERÁ permitir informar título, concurso, cargos atendidos, descrição/conteúdo, preço, associação a materiais e link de compra. A amostra do material é opcional; quando informada, deve ser um PDF público válido. Materiais e pacotes têm preço e link próprios.
- ADM-03: QUANDO publicar uma oferta, ENTÃO os dados necessários à apresentação e compra DEVERÃO estar preenchidos. Rascunhos podem permanecer incompletos e não são públicos.
- PAC-01: QUANDO associar um pacote a um cargo, ENTÃO todos os materiais incluídos DEVERÃO atender àquele cargo. Um pacote pode atender a vários cargos quando sua composição atender a todos.
- PAC-02: QUANDO mudar a composição de um pacote já ofertado, ENTÃO o responsável DEVERÁ criar nova oferta. Texto e preço podem mudar na oferta existente; novos materiais não são incluídos automaticamente.

Verificação independente: pelo acesso administrativo, cadastrar concurso, cargos, material e pacote, conferir composição e publicar. O mecanismo de atualização pública será definido em Design.

## P1 — Controlar disponibilidade

Como responsável, quero preparar, publicar e retirar ofertas de venda no site.

- DISP-01: QUANDO gerenciar uma oferta, ENTÃO a administração DEVERÁ permitir os estados rascunho, publicada e arquivada; apenas publicada aparece no catálogo.
- DISP-02: QUANDO acessar o link de uma oferta arquivada, ENTÃO o site DEVERÁ manter a página acessível com “Oferta indisponível”, sem botão de compra, e com acesso às ofertas disponíveis.
- DISP-03: QUANDO arquivar uma venda individual, ENTÃO o sistema NÃO DEVERÁ alterar a disponibilidade ou composição dos pacotes que a incluem. Descrição e amostra do material continuam nas páginas desses pacotes.

Verificação independente: arquivar a oferta de um material incluído em pacote publicado e conferir catálogo, link antigo e pacote.

## P1 — Atendimento e apresentação

- ATD-01: QUANDO visitar uma oferta ou o rodapé, ENTÃO o visitante DEVERÁ encontrar o e-mail da AprovaBase e a informação de primeira resposta em até cinco dias úteis.
- VIS-01: QUANDO navegar em celular, tablet ou computador, ENTÃO o visitante DEVERÁ conseguir ler informações, selecionar cargo, acessar amostras disponíveis e usar compra/contato sem conteúdo ou controles inacessíveis por problemas de layout. Seguir fundo claro, aparência sóbria, tipografia legível, paleta curta e cor de destaque.

Verificação independente: inspecionar a jornada em diferentes telas e o contato.

## Regras operacionais

- Em pacotes, o valor de comparação riscado representa a soma dos preços avulsos e deve trazer a legenda “Comprando separadamente”; em ofertas individuais, representa o preço anterior. Ambos são opcionais. Contato público definido pelo responsável: marcos.agb.brito@gmail.com.

- A oferta permite preço anterior opcional e manual em centavos. Se informado, deve ser inteiro maior que o preço atual e aparecer riscado em vermelho nos cards e detalhes; preço atual aparece em verde. Ausência ou remoção do campo exibe somente o preço atual. Ordenação continua usando o preço atual, sem sincronização com Hotmart.

- Site e Hotmart são configurados e mantidos manualmente. Arquivar no site não encerra a venda na Hotmart; preço, composição, entrega e disponibilidade devem ser conferidos pelo responsável nos dois lugares.
- O preço anunciado corresponde ao preço informado manualmente; mudanças exigem manutenção, sem sincronização.
- O site não prometerá correções, atualizações futuras ou materiais futuros como benefício. Tratamento de problemas nos materiais vendidos permanece pendente; esta decisão não é conclusão sobre obrigações aplicáveis.
- “Completo” não presume cobertura de todo o edital: a abrangência real precisa estar explícita na oferta.

## Casos de borda para detalhar em Design

- Concurso ou cargo sem ofertas publicadas: apresentar situação compreensível, sem links de compra indisponíveis.
- Material arquivado com pacote ativo: preservar a apresentação do material no pacote, sem reativar a venda individual.
- Oferta incompleta: manter como rascunho até preencher dados de publicação.
- Limite de serviço gratuito incompatível: adaptar a solução, sem contratação paga automática.

## Rastreabilidade

Todos os 17 requisitos identificados acima estão definidos em Specify e mapeados ao Design e às tarefas em tasks.md. Execute e verificação permanecem pendentes. Nenhum requisito está implementado ou verificado. MET-01 foi retirado por decisão do usuário e seu ID não será reutilizado.

| Grupo | Requisitos | Estado |
| --- | --- | --- |
| Catálogo | CAT-01 a CAT-03 | Em Tasks |
| Ofertas | OFE-01 a OFE-04 | Em Tasks |
| Administração | ADM-01 a ADM-03 | Em Tasks |
| Pacotes | PAC-01 a PAC-02 | Em Tasks |
| Disponibilidade | DISP-01 a DISP-03 | Em Tasks |
| Atendimento | ATD-01 | Em Tasks |
| Visual | VIS-01 | Em Tasks |

## Critério de lançamento

Pelo menos uma oferta real configurada na Hotmart e publicada no site com descrição, preço, link correto e e-mail real. Se houver amostra, ela deve abrir publicamente; sua ausência não bloqueia a publicação. Jornada pública e gestão administrativa verificadas, incluindo as regras de pacotes e disponibilidade, sem exigir múltiplos produtos reais para abrir vendas. Publicação em endereço gratuito, sem gasto inicial obrigatório.

## Pendências antes de implementação/publicação

- Seleção técnica e validação atual dos planos gratuitos, arquivos, publicação e acesso administrativo.
- Textos e elementos visuais finais; dados da primeira oferta e endereço de atendimento.
- Tratamento de problemas nos materiais e informações correspondentes de atendimento/compra.
- Repositório e mecanismo de PR com solicitação de revisão.
