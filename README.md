# Sherlock Tube

Extensão de navegador para pesquisa, inteligência editorial e otimização de conteúdo no YouTube. O objetivo principal é transformar materiais e evidências legítimas em recomendações úteis de título, descrição, thumbnail, tema e roteiro.

## Estado atual

O projeto está no início da **Fase 1**. O primeiro protótipo implementa:
- painel lateral com React;
- configuração multiplataforma com WXT;
- leitura da URL da aba ativa;
- identificação de tipo e ID de recurso exclusivamente a partir da URL;
- campo de materiais fornecidos pelo usuário, ainda mantido somente em memória;
- testes unitários do parser de URLs.

Ainda não há coleta de dados da YouTube API, persistência, OAuth ou integração com provedor de IA.

## Regras de implementação

- Não fazer scraping do DOM, chamadas a endpoints internos ou coleta indireta de conteúdo das aplicações do YouTube.
- Não implementar agregação competitiva, métricas derivadas ou scores de outlier com YouTube API Data enquanto o gate de conformidade da arquitetura não for resolvido.
- Não tratar termos encontrados em conteúdo como volume ou demanda de busca.
- Não enviar materiais a serviços externos sem ação explícita do usuário.
- Não incluir chaves, tokens ou segredos no repositório.

## Requisitos

- Node.js 20.19+ ou 22.12+.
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

A stack e os alvos de navegador ainda precisam passar pela prova de conceito descrita em `docs/TECHNICAL-ARCHITECTURE.md`.
