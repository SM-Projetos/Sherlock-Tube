# Fase 3 — núcleo de navegação e conformidade

## Escopo desta branch

O nome `fase-3` identifica uma linha isolada de desenvolvimento. Ele não altera a sequência canônica do produto definida em `TECHNICAL-ARCHITECTURE.md`.

A arquitetura consolidada proíbe scraping das aplicações do YouTube, incluindo extração de DOM, JSON-LD, metatags, estado interno e endpoints não documentados. Por isso, esta branch não implementa coleta de conteúdo da página.

## Implementado

- Identificação de tipo e ID de recurso exclusivamente pela URL.
- Suporte ao parser para vídeos, Shorts, canais, playlists, pesquisa, página inicial e contexto desconhecido.
- Leitura da URL da aba ativa.
- Atualização do contexto ao trocar de aba ou quando a aba ativa informa mudança de URL/carregamento.
- Campo para interpretar uma URL informada pelo usuário.
- Materiais fornecidos pelo usuário mantidos somente em memória durante a sessão.
- Testes unitários do parser de URL.
- Workflow de CI configurado para executar também em pushes para `fase-3`.

## Limites deliberados

- Nenhum content script extrai conteúdo da página.
- Nenhum título, descrição, miniatura, contagem, comentário ou legenda é obtido do DOM ou de JSON-LD.
- Nenhum endpoint interno do YouTube é consultado.
- Nenhuma chamada à YouTube Data API ou Analytics API é realizada.
- Nenhum dado de navegação é salvo permanentemente.
- Nenhum dado é enviado a provedor de IA.

## Próximos passos permitidos

1. Validar os builds e testes em CI para Firefox e Chromium.
2. Validar manualmente o painel e a atualização do contexto nos dois navegadores.
3. Consolidar o fluxo de materiais locais e a preparação de contexto editorial.
4. Definir e validar o primeiro provedor de IA, com saída estruturada, orçamento e confirmação explícita antes de enviar materiais.
5. Somente depois do gate de conformidade, avaliar integrações oficiais permitidas com YouTube Data API/Analytics API.

## Teste manual

1. Instale o build gerado para Firefox ou Chromium.
2. Abra páginas de vídeo, Shorts, canais, playlists e pesquisas.
3. Abra a sidebar e use **Ler URL da aba ativa**.
4. Confira tipo e ID identificados sem exibição de metadados extraídos da página.
5. Troque de aba e navegue para outro recurso; confira a atualização do contexto.
6. Insira uma URL manualmente e use **Analisar URL**.
7. Adicione notas e arquivos de referência; feche a sidebar e confirme que os materiais de sessão não são persistidos.

## Critérios de conclusão deste incremento

- Parser reconhece corretamente os tipos de URL cobertos por testes.
- Sidebar acompanha a aba ativa e atualiza o contexto de navegação.
- Firefox e Chromium compilam sem erros.
- Testes e typecheck passam.
- Não existe coleta de conteúdo por DOM, JSON-LD, metatags ou endpoints internos.
- Não há persistência automática nem chamadas externas não solicitadas.
