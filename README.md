# Sherlock Tube

Extensão de navegador para pesquisa, inteligência editorial e otimização de conteúdo no YouTube. O objetivo principal é transformar materiais e evidências legítimas em recomendações úteis de título, descrição, thumbnail, tema e roteiro.

## Estado atual

A branch `fase-3` mantém o núcleo de navegação e materiais do usuário:
- painel lateral com React e configuração multiplataforma via WXT;
- leitura da URL da aba ativa e atualização ao trocar de aba ou navegar;
- identificação de tipo e ID de recurso exclusivamente a partir da URL;
- suporte a vídeos, Shorts, canais, playlists, pesquisa, página inicial e contexto desconhecido;
- notas e arquivos de referência fornecidos pelo usuário, mantidos somente em memória;
- testes unitários do parser de URLs.

**Não há coleta de conteúdo das páginas do YouTube.** Títulos, descrições, métricas, comentários, transcrições e miniaturas não são extraídos do DOM, JSON-LD, metatags, estado interno ou endpoints não documentados.

Ainda não há integração com YouTube Data API/Analytics, persistência ou OAuth. O primeiro provedor de IA integrado é o **Kilo Gateway**, com catálogo público de modelos, teste de conexão e análise sob confirmação explícita.

## Regras de implementação

- Não fazer scraping direto ou indireto das aplicações do YouTube/Google.
- Não usar endpoints internos não documentados nem dados raspados por terceiros.
- Não implementar agregação competitiva, métricas derivadas ou scores de outlier com YouTube API Data enquanto os gates de conformidade da arquitetura não forem resolvidos.
- Não tratar termos encontrados em conteúdo como volume ou demanda de busca.
- Não enviar materiais a serviços externos sem ação explícita e confirmação do usuário.
- A integração inicial com Kilo Gateway usa chave mantida somente em memória, sem persistência local.
- A análise envia apenas notas e arquivos selecionados; URL e conteúdo da página do YouTube não são enviados.
- O adaptador solicita `data_collection: deny` ao gateway para o provedor upstream, sem prometer que o próprio gateway não processe a solicitação.
- Não incluir chaves, tokens ou segredos no repositório ou no bundle público.
- Consultas a APIs oficiais dependem de finalidade, autorização e regras de uso documentadas.

## Requisitos

- Node.js 20.19+ ou 22.12+.
- Firefox 140+ para o fluxo nativo de consentimento de transmissão de dados.
- npm.

## Desenvolvimento

```bash
npm install
npm run dev
```

Para Firefox:

```bash
npm run dev:firefox
```

## Build

```bash
npm run build
npm run build:firefox
```

## Verificações

```bash
npm test
npm run typecheck
```

A sequência canônica de implementação e os gates de conformidade estão documentados em `docs/TECHNICAL-ARCHITECTURE.md`.
