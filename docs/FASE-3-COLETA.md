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
- Materiais não são enviados automaticamente; o primeiro provedor integrado é o Kilo Gateway e exige ação explícita, confirmação por operação e acesso ao domínio autorizado pelo navegador.

## Próximos passos permitidos

1. Validar os builds e testes em CI para Firefox e Chromium.
2. Validar manualmente o painel e a atualização do contexto nos dois navegadores.
3. Consolidar o fluxo de materiais locais e a preparação de contexto editorial.
4. Validar manualmente o Kilo Gateway, incluindo permissão de host, catálogo de modelos, autenticação, confirmação e análise de materiais.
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


## Kilo Gateway — integração inicial

- API OpenAI-compatible em `https://ai-gateway.kilo.ai/api/v1`.
- Catálogo de modelos consultado por `GET /models`; não exige chave.
- Inferência por `POST /chat/completions`.
- Permissão opcional de host solicitada somente quando o usuário carrega modelos, testa a conexão ou inicia uma análise.
- No Firefox 140+, o manifesto declara como opcionais as categorias de transmissão de credenciais e conteúdo; a permissão de dados é solicitada no momento do envio, junto com o acesso ao host. No Chromium, permanece a confirmação explícita por operação.
- A chave é mantida apenas no estado em memória do painel; não é gravada em `storage`, IndexedDB, logs ou backups.
- Cada análise apresenta confirmação com quantidade de materiais e caracteres antes de transmitir.
- Somente notas e arquivos importados são enviados. URL da aba e conteúdo das páginas não são incluídos.
- Por padrão, as requisições pedem `provider.data_collection = "deny"` para o provedor upstream. O usuário pode marcar uma opção explícita para permitir coleta/retenção upstream, necessária para algumas rotas gratuitas. Isso não impede o próprio Kilo Gateway de processar a solicitação.
- A confirmação mostra uma estimativa aproximada de tokens de entrada, limite de 1.800 tokens de saída e informa que ainda não há estimativa monetária.
- A rota `kilo-auto/free` recebe aviso específico: provedores de destino podem registrar prompts e respostas; não enviar dados pessoais ou confidenciais.
- Não há agente com ferramentas, fallback de modelos, roteamento automático ou envio em segundo plano nesta primeira integração.

### Teste manual do provedor

1. Abra a sidebar e localize **Kilo Gateway**.
2. Carregue o catálogo e confirme que os modelos são listados.
3. Informe sua chave e selecione/digite um ID de modelo.
4. Use **Testar conexão** e confirme a resposta.
5. Adicione uma nota ou arquivo de referência.
6. Use **Enviar materiais e analisar**; confira a confirmação com a contagem de conteúdo.
7. Cancele uma vez e confirme que nenhum material foi enviado.
8. Confirme outra análise e verifique a resposta e o uso de tokens, quando retornado.
9. Feche e reabra a sidebar; confirme que a chave não foi mantida e precisa ser informada novamente.
10. Repita no Firefox 140+ e Chromium. Confirme que a permissão de host é solicitada sob demanda.
11. No Firefox, confirme que o navegador solicita separadamente consentimento opcional para credenciais e materiais antes da transmissão; negar deve impedir a chamada autenticada.
