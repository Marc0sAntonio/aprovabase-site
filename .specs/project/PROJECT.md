# AprovaBase

Status: Specify e Design definidos; Tasks documentado; sem implementação.

## Visão

Site de uma marca de materiais digitais para concursos públicos, inicialmente em PDF. A AprovaBase apresenta o catálogo, disponibiliza amostras e encaminha compras à Hotmart, responsável pelo pagamento e pelo acesso aos materiais adquiridos.

## Público e objetivos

- Candidatos a concursos e cargos atendidos pelas ofertas cadastradas; o site não fica restrito a um primeiro concurso.
- Permitir ao responsável publicar e manter o catálogo sozinho, com acesso administrativo protegido.
- Lançar o mais rápido possível, com uma oferta pronta, sem exigir um catálogo amplo.
- Apoiar a intenção comercial de conseguir os primeiros 10 compradores; contagem, prazo dessa meta e estratégia comercial ficam fora do escopo do site por orientação do usuário.

## Escopo inicial

- Apresentação da marca, listagem de concursos, página de concurso com seleção de cargo e páginas próprias de ofertas.
- Materiais individuais e pacotes, cada oferta com preço e link próprios na Hotmart.
- Amostras opcionais em PDF acessíveis sem cadastro; pacotes reutilizam as amostras disponíveis dos materiais incluídos.
- Administração de concursos, cargos, materiais, pacotes e amostras, aceita em ferramenta separada do site.
- Rascunho, publicação e arquivamento das ofertas.
- Atendimento por e-mail, com primeira resposta em até cinco dias úteis.
- Layout adequado a celular, tablet e computador.
- Identidade simples: marca em destaque, fundo claro, aparência sóbria, tipografia legível e uma cor de destaque.

## Fora do escopo

- Produção dos materiais, que é trabalho do usuário.
- Pagamento, entrega dos PDFs comprados, contas de alunos e biblioteca de compras no site.
- Carrinho e composição de combos pelo comprador.
- Sincronização automática com a Hotmart.
- Captação de e-mail ou login para acessar amostras.
- Editor visual e edição administrativa de textos institucionais ou layout.
- Toda medição de visitas e cliques, ferramentas de analytics, rastreamento e painel de métricas.
- Campanhas e apuração de compradores.
- Projeto completo de branding e domínio próprio obrigatório.
- Promessa de novos materiais, correções ou atualizações futuras como benefício das ofertas.

## Restrições

- Custo inicial zero de infraestrutura do site; nenhum serviço pago obrigatório no lançamento.
- Endereço gratuito da hospedagem é aceitável.
- Sem data limite, com prioridade de rapidez.
- Cadastro e manutenção manual no site e na Hotmart.
- Tecnologia proposta em Design: Astro/TypeScript, Cloudflare Pages Free e Sanity Free. Compatibilidade documental pesquisada; contas e funcionamento serão verificados na implementação.
- Uma oferta pronta basta para lançar, mas o sistema deve suportar o catálogo e os pacotes definidos.
- Não implementar durante o interrogatório. Esta entrega contém apenas documentação.

## Método

Usar `/tlc-spec-driven`, conforme as regras do usuário: Specify sempre; Design apenas quando houver decisões de arquitetura; Tasks apenas quando necessário; Execute com passos atômicos e verificação. Se a listagem de Execute revelar mais de cinco passos ou dependências que invalidem o salto de Tasks, criar tasks.md antes de continuar. Implementação futura em commits pequenos, seguida de PR com contexto, solução, evidências de teste e solicitação automática de revisão.

Spec: ../features/lancamento/spec.md. Decisões da discussão: ../features/lancamento/context.md. Desenho técnico: ../features/lancamento/design.md. Tarefas: ../features/lancamento/tasks.md. Verificações: TESTING.md.
