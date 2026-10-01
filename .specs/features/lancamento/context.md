# Contexto do lançamento

Status: decisões do interrogatório consolidadas para revisão.

## Fronteira

Definir o site da AprovaBase e sua ligação por links com a Hotmart. Não produzir materiais nem definir campanhas. Nenhuma implementação durante esta discussão.

## Decisões do usuário

### Objetivo e condições de lançamento

- Intenção comercial inicial de validar pagamento com 10 compradores. O usuário dispensou aprofundar a contagem ou implementar sua apuração no site.
- O site deve receber materiais de qualquer concurso atendido, sem ficar restrito a um único concurso/cargo.
- Lançar com uma oferta pronta na Hotmart, descrição, preço, contato e funcionamento em diferentes telas; a amostra é opcional.
- Sem data limite; lançar o mais rápido possível.
- Sem gasto inicial com infraestrutura, inclusive sem domínio próprio.

### Catálogo e jornada

- Concurso pode ter vários materiais, cargos e pacotes.
- Visitante escolhe concurso, seleciona cargo e vê ofertas correspondentes.
- Cada material ou pacote tem página própria, resumo, preço, descrição, conteúdo incluído, cargos atendidos, compra na Hotmart e amostra quando disponível.
- Materiais individuais e pacotes têm preços e links de compra próprios.
- Amostras são opcionais. Quando cadastradas, são PDFs acessíveis sem cadastro, e-mail ou login; pacotes mostram as amostras disponíveis dos materiais incluídos.

### Pacotes e manutenção

- Incluir apenas os materiais explicitamente listados; novos materiais não entram automaticamente.
- Todos os materiais precisam servir ao cargo anunciado. Pacote pode atender vários cargos se todos forem atendidos pela composição.
- Alterar composição exige nova oferta; ajustes de texto e preço podem ocorrer na oferta existente.
- Arquivar um material individual não altera pacotes que o incluem; descrição e amostra continuam acessíveis nas páginas desses pacotes.
- Site e Hotmart são mantidos manualmente, sem sincronização automática.

### Administração e disponibilidade

- Usuário administra concursos, cargos, materiais, pacotes e amostras sozinho, com acesso protegido.
- Ferramenta administrativa separada do site é aceitável.
- Textos institucionais e layout ficam definidos no projeto inicial, sem editor administrativo.
- Ofertas com rascunho, publicada e arquivada.
- Arquivada sai do catálogo, mas seu link mantém página com “Oferta indisponível”, sem compra, e acesso às ofertas disponíveis.

### Atendimento e conteúdo

- Um e-mail de atendimento nas páginas das ofertas e no rodapé.
- Primeira resposta em até cinco dias úteis; não é promessa de resolução nesse prazo.
- Apresentação pública pela marca AprovaBase.
- Nenhuma promessa de correção ou atualização futura dos PDFs como benefício da oferta. O tratamento de problemas com conteúdo vendido não foi resolvido pelo interrogatório.
- Materiais são produzidos pelo próprio usuário e ficam fora do trabalho do site.

### Visual

- Identidade simples, nome da marca em destaque, paleta curta, tipografia legível e padrão consistente para materiais.
- Visual claro, organizado, confiável e sóbrio; fundo claro e uma cor de destaque na navegação e compra.
- Funcionar bem no celular, tablet e computador.
- TikTok e anúncios no Instagram são canais informados, mas a estratégia de divulgação fica fora do projeto.

### Simplificação posterior ao Design

- O usuário retirou toda a medição do lançamento: visitas e cliques, analytics, rastreamento, configuração de eventos e controle de preferência associado à medição.
- Essa decisão substitui a intenção anterior de usar uma ferramenta simples de métricas. Dados de vendas continuam na Hotmart, fora da implementação do site.
- Medição fica apenas como possibilidade futura, caso apareça uma necessidade concreta.

## Escolhas ainda abertas

Stack, serviços, planos gratuitos, arquivos e mecanismo de publicação são tratados em Design. Paleta, tipografia e textos finais seguirão as direções acima, sem presumir credenciais, depoimentos ou abrangência de edital não informada.

## Método acordado

Specify sempre; Design e Tasks dimensionados pelo escopo; Execute apenas na futura implementação, com passos atômicos, verificação e commits pequenos. Se a listagem inicial de Execute revelar mais de cinco passos ou dependências que exijam planejamento formal, criar tasks.md. PR com contexto, solução e evidência de teste, com solicitação automática de revisão.
