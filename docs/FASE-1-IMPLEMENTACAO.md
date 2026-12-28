# Fase 1 — implementação incremental

## Objetivo

Construir o núcleo utilizável do Sherlock Tube: painel lateral, identificação do contexto da aba, ingestão de materiais fornecidos pelo usuário e preparação de análises editoriais assistidas por IA. A coleta deve evoluir por adaptadores para fontes autorizadas e dados fornecidos pelo usuário; a restrição é sobre métodos não autorizados, não sobre eliminar as funcionalidades centrais do produto.

## Primeiro incremento entregue no repositório

- [x] Estrutura inicial WXT + React + TypeScript.
- [x] Entrypoint de painel lateral.
- [x] Leitura da URL da aba ativa com permissão `tabs`.
- [x] Parser puro para vídeo, Shorts, canal, playlist, pesquisa e página inicial.
- [x] Testes unitários do parser.
- [x] Campo temporário para materiais fornecidos pelo usuário.
- [x] Avisos explícitos de que ainda não há scraping, persistência ou envio a serviços externos.
- [x] CI executa testes unitários, verificação TypeScript e empacotamento Chromium/Firefox.
- [x] CI corrigido para incluir a pasta oculta `.output` no upload dos ZIPs.

## Próximos incrementos

1. Confirmar que os artefatos ZIP são publicados no CI após a correção do upload.
2. Validar instalação, abertura do painel, leitura da aba ativa e comportamento do botão em Firefox e Chromium reais.
3. Formalizar o contrato de ingestão de materiais: texto colado, arquivos selecionados pelo usuário, metadados declarados e proveniência de cada item.
4. Implementar o primeiro fluxo funcional de ingestão local, com validação de tipo/tamanho, estados de erro e remoção dos materiais; sem persistência automática.
5. Comparar provedores de IA por qualidade em português, visão, saída estruturada, tool calling, privacidade, custo e limites; escolher um para a primeira integração.
6. Implementar análise editorial de materiais próprios com schema de saída validado, referências rastreáveis e contexto mínimo enviado ao provedor.
7. Projetar persistência, retenção, exclusão e restauração antes de armazenar dados entre sessões.
8. Avaliar adaptadores de fontes autorizadas/licenciadas para coleta e descoberta; não implementar scraping de DOM/endpoints privados nem métricas derivadas de API Data enquanto o gate de conformidade não for resolvido.

## Fora do escopo deste incremento

- Scraping do DOM ou de endpoints privados do YouTube.
- Coleta automática de conteúdo ao abrir uma página.
- OAuth e consultas à YouTube Data API.
- Comparação competitiva multi-canal, scores de outlier ou métricas derivadas de API Data.
- Monitoramento em segundo plano.
- Envio de materiais a um provedor de IA.

Esses itens estão fora do incremento atual, não necessariamente fora do produto. A coleta e a inteligência editorial continuam no escopo do Sherlock Tube, usando métodos autorizados e fontes cuja licença permita o tratamento pretendido.

## Critério de conclusão do primeiro protótipo

- Build Chrome/Chromium concluído.
- Build Firefox concluído.
- ZIPs de ambos os navegadores publicados como artefatos do CI.
- Painel abre e apresenta a interface nos dois navegadores.
- URL ativa é lida sem extrair conteúdo da página.
- Parser coberto por testes.
- TypeScript sem erros.
- Permissões justificadas e mínimas.

## Estado verificado

- Testes unitários: 8 aprovados.
- TypeScript: aprovado.
- Build/ZIP Chromium: concluído.
- Build/ZIP Firefox: concluído.
- Upload de artefatos: falhou no workflow de 28/12/2026 porque `.output` é uma pasta oculta e `include-hidden-files` estava desativado; correção aplicada, aguardando novo CI.
- Instalação e comportamento em navegadores reais: ainda não validados manualmente.
- Nenhum scraping, OAuth, API do YouTube, persistência ou integração de IA implementados neste incremento.
