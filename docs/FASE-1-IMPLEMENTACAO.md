# Fase 1 — implementação incremental

## Objetivo

Construir o núcleo utilizável do Sherlock Tube: painel lateral, identificação do contexto da aba, ingestão de materiais fornecidos pelo usuário e preparação de análises editoriais assistidas por IA. A coleta deve evoluir por adaptadores para fontes autorizadas e dados fornecidos pelo usuário; a restrição é sobre métodos não autorizados, não sobre eliminar as funcionalidades centrais do produto.

## Entregue

- [x] Estrutura inicial WXT + React + TypeScript.
- [x] Entrypoint de painel lateral.
- [x] Leitura da URL da aba ativa com permissão `tabs`.
- [x] Parser puro para vídeo, Shorts, canal, playlist, pesquisa e página inicial.
- [x] Testes unitários do parser.
- [x] Campo para notas e briefing fornecidos pelo usuário.
- [x] Importação de arquivos TXT, MD, CSV e JSON selecionados explicitamente pelo usuário.
- [x] Limite de 5 arquivos, 1 MB por arquivo e 3 MB no total.
- [x] Validação de extensão, tamanho, conteúdo vazio e presença de byte nulo.
- [x] Proveniência básica dos arquivos importados: origem selecionada pelo usuário e instante da importação.
- [x] Remoção individual e limpeza de todos os materiais da sessão.
- [x] Pré-visualização sob demanda, com limite de 20.000 caracteres por arquivo e sem interpretar HTML.
- [x] Materiais mantidos somente no estado da interface; sem persistência e sem transmissão externa.
- [x] Testes unitários das regras de validação dos materiais.
- [x] CI corrige a inclusão da pasta oculta `.output` no upload dos ZIPs.

## Próximos incrementos

1. Confirmar CI para o incremento de ingestão e validar os ZIPs atualizados.
2. Validar instalação, abertura do painel, leitura da aba ativa e comportamento do botão em Firefox e Chromium reais.
3. Refinar o contrato de materiais, incluindo origem, tipo, tamanho, data de importação, direitos declarados e referências internas.
4. Implementar edição e exportação local dos materiais, mantendo a decisão de persistência separada.
5. Comparar provedores de IA por qualidade em português, visão, saída estruturada, tool calling, privacidade, custo e limites; escolher um para a primeira integração.
6. Implementar análise editorial de materiais próprios com schema de saída validado, referências rastreáveis e contexto mínimo enviado ao provedor, sempre após confirmação.
7. Projetar persistência, retenção, exclusão e restauração antes de armazenar dados entre sessões.
8. Avaliar adaptadores de fontes autorizadas/licenciadas para coleta e descoberta; não implementar scraping de DOM/endpoints privados nem métricas derivadas de API Data enquanto o gate de conformidade não for resolvido.

## Fora do incremento atual

- Scraping do DOM ou de endpoints privados do YouTube.
- Coleta automática de conteúdo ao abrir uma página.
- OAuth e consultas à YouTube Data API.
- Comparação competitiva multi-canal, scores de outlier ou métricas derivadas de API Data.
- Monitoramento em segundo plano.
- Envio de materiais a um provedor de IA.
- Persistência entre sessões.

Esses itens estão fora do incremento atual, não necessariamente fora do produto. A coleta e a inteligência editorial continuam no escopo do Sherlock Tube, usando métodos autorizados e fontes cuja licença permita o tratamento pretendido.

## Critério de conclusão do primeiro protótipo

- Build Chrome/Chromium concluído.
- Build Firefox concluído.
- ZIPs de ambos os navegadores publicados como artefatos do CI.
- Painel abre e apresenta a interface nos dois navegadores.
- URL ativa é lida sem extrair conteúdo da página.
- Parser e validação de materiais cobertos por testes.
- TypeScript sem erros.
- Permissões justificadas e mínimas.

## Estado verificado

- CI anterior (28/12/2026): testes, TypeScript, ZIP Chromium, ZIP Firefox e upload dos artefatos aprovados.
- Artefato `sherlock-tube-browser-builds` publicado com sucesso; retenção informada pelo GitHub Actions de 14 dias.
- Incremento de ingestão local: implementado na branch `fase-1`; validação de arquivos e domínio aprovada no CI run 17. A pré-visualização sob demanda foi adicionada depois e aguarda seu próprio CI.
- Instalação e comportamento em navegadores reais: ainda não validados manualmente.
- Nenhum scraping, OAuth, API do YouTube, persistência ou integração de IA implementados.
