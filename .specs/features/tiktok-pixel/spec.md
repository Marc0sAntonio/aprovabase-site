# Pixel TikTok

## Objetivo

Instalar o código base fornecido pelo usuário para medir visitas provenientes da divulgação da AprovaBase.

## Escopo e aceite

- Pixel DAVQCJ3C77U5PB60JTJG no cabeçalho compartilhado de todas as páginas públicas.
- Uma carga assíncrona do SDK e uma chamada page por carregamento no domínio aprovabase.pages.dev.
- InitiateCheckout é enviado pela integração WEB da Hotmart ao abrir o checkout. O site não envia esse evento no clique, evitando duplicidade.
- Evento padrão ViewContent ao abrir uma página de oferta, com os mesmos dados comerciais.
- Nenhuma carga do SDK em localhost ou domínios de preview.
- Preservar catálogo, checkout externo e navegação.

## Fora do escopo

API de Eventos, painel de métricas, evento Purchase no site e configuração da conta Hotmart. O clique de checkout não comprova uma venda; a confirmação da compra deve vir da Hotmart.

## Execução

Mudança pequena sem decisão arquitetural nova ou necessidade de tasks separadas: adicionar código ao layout, validar comportamento e publicar. A ampliação do escopo original está registrada no STATE.md.
