# Fase 1 — implementação incremental

## Objetivo

Construir o núcleo utilizável do Sherlock Tube sem scraping: painel lateral, identificação de contexto por URL/ID, materiais fornecidos pelo usuário e preparação de um fluxo de análise por IA com um único provedor inicial.

## Primeiro incremento entregue no repositório

- [x] Estrutura inicial WXT + React + TypeScript.
- [x] Entrypoint de painel lateral.
- [x] Leitura da URL da aba ativa com permissão `tabs`.
- [x] Parser puro para vídeo, Shorts, canal, playlist, pesquisa e página inicial.
- [x] Testes unitários do parser.
- [x] Campo temporário para materiais fornecidos pelo usuário.
- [x] Avisos explícitos de que não há scraping, persistência ou envio a serviços externos.

## Próximos incrementos

1. Validar instalação, build e abertura do painel em Chromium e Firefox.
2. Revisar compatibilidade do entrypoint lateral e permissões nos dois navegadores.
3. Definir o contrato de materiais e sua proveniência, sem persistir antes de implementar o fluxo de salvamento e retenção.
4. Comparar provedores de IA por qualidade em português, visão, saída estruturada, tool calling, privacidade, custo e limites; escolher somente um para a primeira integração.
5. Implementar análise de materiais próprios com schema de saída validado e referências rastreáveis.
6. Adicionar persistência/exportação somente depois de fechar o desenho de retenção, exclusão e restauração.

## Fora do escopo deste incremento

- Scraping do DOM ou de endpoints privados do YouTube.
- Coleta automática de conteúdo ao abrir uma página.
- OAuth e consultas à YouTube Data API.
- Comparação competitiva multi-canal, scores de outlier ou métricas derivadas de API Data.
- Monitoramento em segundo plano.
- Envio de materiais a um provedor de IA.

## Critério de conclusão do primeiro protótipo

- Build Chrome/Chromium concluído.
- Build Firefox concluído.
- Painel abre e apresenta a interface nos dois navegadores.
- URL ativa é lida sem extrair conteúdo da página.
- Parser coberto por testes.
- TypeScript sem erros.
- Permissões justificadas e mínimas.

**Estado:** código inicial criado; builds e testes ainda não executados neste ambiente.
