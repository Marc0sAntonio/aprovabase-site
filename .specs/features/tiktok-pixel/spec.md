# Pixel TikTok

## Objetivo

Instalar o código base fornecido pelo usuário para medir visitas provenientes da divulgação da AprovaBase.

## Escopo e aceite

- Pixel DAVQCJ3C77U5PB60JTJG no cabeçalho compartilhado de todas as páginas públicas.
- Uma carga assíncrona do SDK e uma chamada page por carregamento no domínio aprovabase.pages.dev.
- Nenhuma carga do SDK em localhost ou domínios de preview.
- Preservar catálogo, checkout externo e navegação.

## Fora do escopo

API de Eventos, painel de métricas, eventos de compra no site e configuração da conta Hotmart. O código base não comprova vendas.

## Execução

Mudança pequena sem decisão arquitetural nova ou necessidade de tasks separadas: adicionar código ao layout, validar comportamento e publicar. A ampliação do escopo original está registrada no STATE.md.
