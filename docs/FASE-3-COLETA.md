# Fase 3 — coleta inicial de metadados públicos

## Objetivo deste incremento

Validar um primeiro fluxo de coleta de metadados disponíveis publicamente na página atual do YouTube, mantendo a coleta sob ação explícita do usuário e sem persistência permanente.

## Implementado nesta branch

- Content script WXT para páginas YouTube, subdomínios do YouTube e youtu.be.
- Mensagem da sidebar ao content script para solicitar a coleta.
- Extração de JSON-LD VideoObject quando presente.
- Fallback para metadados públicos (og:title, twitter:title, og:description, description, imagens) e título do documento.
- Normalização de título, descrição, miniatura, canal, data, duração e contador de visualizações quando presentes na fonte.
- Proveniência por campo e timestamp da coleta.
- Apresentação dos campos encontrados na sidebar.
- Testes unitários para dados estruturados, fallback e JSON-LD inválido.

## Limitações conhecidas

- A disponibilidade e a forma dos metadados variam por tipo de página, região, sessão e alterações do YouTube.
- O contador de visualizações só é apresentado quando vem de interactionStatistic em JSON-LD; não é inferido do DOM nem de endpoints internos.
- Não há garantia de que JSON-LD ou meta tags contenham todos os campos esperados.
- Este incremento não usa YouTube Data API, não pede OAuth e não persiste dados.
- O content script precisa estar carregado na página; se a aba já estava aberta antes da instalação/atualização da extensão, recarregue-a para injetar o script.
- Testes automatizados não substituem validação manual em Firefox e Chromium reais.

## Teste manual

1. Instale o build de desenvolvimento ou ZIP da branch fase-3.
2. Abra/recarregue uma página de vídeo, Short, canal ou playlist do YouTube.
3. Abra a sidebar Sherlock Tube.
4. Confirme o tipo de contexto identificado.
5. Clique em Coletar metadados públicos.
6. Verifique os campos exibidos e a mensagem de erro/ausência de dados, quando aplicável.
7. Repita nos dois navegadores e em diferentes tipos de página.
8. Confirme que fechar a sidebar não salva os dados permanentemente.

## Próximas etapas sugeridas

- Verificar builds e testes automatizados no CI.
- Testar manualmente coleta e navegação SPA no Firefox e Chromium.
- Melhorar atualização de contexto ao navegar sem reload.
- Só então avaliar coleta adicional e integração sob demanda com YouTube Data API, considerando suas cotas, restrições e campos realmente acessíveis.
