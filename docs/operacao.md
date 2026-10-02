# Operação da AprovaBase

## Acesso administrativo

- Studio hospedado: https://aprovabase-admin.sanity.studio
- Projeto Sanity: `ab8bltox`
- Dataset do catálogo: `production`
- A edição exige login em uma conta autorizada no projeto. O código não guarda senha, token ou outra credencial.
- O projeto está em um teste gratuito do plano Growth a US$ 0 e o próprio painel informa rebaixamento automático para o plano Free ao fim do período. Não foi configurada assinatura paga.
- A telemetria do Sanity CLI foi desativada para a conta usada na configuração.

Para executar o Studio localmente, crie `.env` a partir de `.env.example`, preencha o projeto e o dataset acima e rode:

```sh
npm run studio:dev
```

O arquivo `.env` é ignorado pelo Git. Use `production` para a operação real.

## Ordem de cadastro

1. Cadastre o **Concurso** com nome e endereço.
2. Cadastre cada **Cargo** e associe-o ao concurso correto.
3. Cadastre o **Material**, incluindo descrição, lista do conteúdo, concurso e cargos atendidos. A amostra pública em PDF é opcional.
4. Cadastre a **Oferta** como material individual ou pacote. Informe título, endereço, resumo, descrição, preço em centavos, link da Hotmart, concurso e cargos.
5. Em pacote, liste explicitamente os materiais incluídos e confira a ordem. Todos precisam atender a todos os cargos anunciados.
6. Publique somente depois de configurar a venda correspondente na Hotmart e conferir preço e link. Se cadastrar uma amostra, confira também se ela abre publicamente.

O PDF pago permanece na Hotmart. Se optar por uma amostra, envie ao Sanity somente o arquivo que pode ser aberto publicamente.

O campo **Preço de comparação em centavos (opcional)** permite exibir um valor riscado em vermelho. Em ofertas individuais, use o preço anterior real. Em pacotes, use a soma dos materiais avulsos, apresentada como “Comprando separadamente”. O valor deve ser maior que o atual. Deixe vazio ou remova o valor e republique para mostrar somente o preço atual em verde. A ordem das ofertas usa o preço atual. O valor cobrado continua sendo configurado manualmente na Hotmart.

Contato público: **marcos.agb.brito@gmail.com**, com primeira resposta em até cinco dias úteis. É o contato padrão do site; a variável `PUBLIC_CONTACT_EMAIL` permite substituí-lo.

## Regras das ofertas

- O preço usa centavos: `2990` representa R$ 29,90.
- Ajustes de texto e preço podem ser publicados na oferta existente.
- O endereço e o material ou a composição de uma oferta publicada ficam preservados. Para mudar a composição, use **Duplicar como nova oferta**, defina um novo endereço e publique a nova oferta.
- **Arquivar oferta** remove a compra do catálogo no próximo build e preserva a página pública como indisponível.
- **Republicar oferta** restaura a disponibilidade depois de revalidar os dados.
- Arquivar uma oferta individual não remove o Material nem altera pacotes que o incluem.
- Cadastro e atualização na Hotmart e no site são manuais e independentes.

## Atualização do site

O site é estático e lê somente documentos publicados durante o build. Alterações no Sanity não aparecem para visitantes até ocorrer uma nova publicação válida do site. A configuração desse deploy automático pertence à T17.

### Publicação pública

- Site: https://aprovabase.pages.dev
- Repositório privado: https://github.com/Marc0sAntonio/aprovabase-site
- Hospedagem: Cloudflare Pages, projeto `aprovabase`, branch de produção `main`.
- Build: `npm run build`; saída estática em `dist`.
- Ambiente de build: `SANITY_STUDIO_PROJECT_ID=ab8bltox`, `SANITY_STUDIO_DATASET=production` e `NODE_VERSION=24.16.0`.
- Cada envio para `main` inicia um novo build pelo vínculo com o GitHub.

O Cloudflare possui um deploy hook chamado `sanity-production` para a branch `main`. A URL desse hook é uma credencial e não deve ser registrada no repositório, em documentação, mensagens ou capturas de tela.

O Sanity possui o webhook `Cloudflare Pages — AprovaBase` no dataset `production`, com método POST, eventos Create/Update/Delete e filtro `_type in ["concurso", "cargo", "material", "oferta"]`. Drafts e versões ficam desativados, de modo que a edição de rascunhos não inicie builds. A primeira publicação real deverá comprovar a entrega do webhook e o novo build antes de considerar essa automação validada.

Em 26 de setembro de 2026, o endereço público foi aberto com sucesso e não carregou scripts de analytics. O recurso não deve ser habilitado durante o lançamento.

## Evidência de validação da T16

Em 26 de setembro de 2026, a conta autorizada validou em um dataset temporário separado:

- login obrigatório e formulários de Concurso, Cargo, Material e Oferta;
- upload e abertura pública de uma amostra PDF sintética, sem conteúdo pago ou dados pessoais;
- publicação de pacote e alteração posterior de preço;
- recusa da alteração do endereço depois da primeira publicação;
- duplicação como novo rascunho sem endereço ou metadados congelados;
- arquivamento e republicação da oferta;
- build do Studio e hospedagem protegida no endereço administrativo acima.

O dataset `production` permaneceu vazio durante essa validação. Os dados temporários deverão ser excluídos depois do teste, com autorização do responsável pela conta.
