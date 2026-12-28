# Sherlock Tube — Arquitetura Técnica e Plano de Implementação

**Status:** proposta técnica para orientar a implementação  
**Documento de produto de referência:** [PROJECT-OVERVIEW.md](./PROJECT-OVERVIEW.md)  
**Repositório:** `SM-Projetos/Sherlock-Tube`  
**Escopo desta revisão:** arquitetura e planejamento. Nenhum código de aplicação é criado ou alterado por este documento.

---

## 1. Objetivo

Definir uma arquitetura implementável para a extensão Sherlock Tube, mantendo as decisões de produto aprovadas e separando claramente:

1. coleta pública temporária durante a navegação;
2. consultas explícitas às APIs oficiais do YouTube;
3. análise e apresentação dos dados;
4. salvamento persistente somente após confirmação do usuário.

O documento também estabelece responsabilidades dos módulos, modelo inicial de dados, fronteiras de segurança, estratégia multiplataforma, testes e uma sequência incremental de desenvolvimento.

## 2. Decisões de produto que a arquitetura deve preservar

As regras abaixo são requisitos, não sugestões de implementação:

- O produto chama-se **Sherlock Tube**.
- O projeto começa com suporte a Chrome e Firefox. Edge, Brave e Opera ficam para uma etapa posterior de compatibilidade.
- O painel é uma interface lateral própria do navegador, independente do site, e deve funcionar também fora do YouTube.
- Páginas relevantes do YouTube: vídeos, canais, página inicial, resultados de pesquisa, playlists e Shorts.
- A coleta pública ocorre automaticamente durante a navegação. Com o painel fechado, a coleta em segundo plano é parcial e leve; com o painel aberto, pode ser mais completa.
- A coleta pública de navegação é temporária. Visitar uma página, abrir o painel ou analisar dados não autoriza gravação no acervo persistente.
- A atualização da coleta temporária é inteligente: reutiliza dados recentes da sessão e reprocessa quando estiverem vencidos ou incompletos.
- A YouTube Data API v3 só pode ser chamada após uma ação explícita do usuário que solicite uma operação dependente da API.
- A YouTube Analytics API exige OAuth, autorização do proprietário do canal e solicitação explícita.
- Consultar uma API não significa salvar os resultados. A persistência exige confirmação na janela **Salvar**.
- A janela **Salvar** permite escolher entidades e categorias: vídeo, canal, canal e vídeos relacionados, vídeos selecionados e, conforme o contexto, resultados de pesquisa ou playlist. Comentários, transcrições e análises são categorias opcionais.
- O salvamento deve reunir, para as entidades escolhidas, os dados públicos temporários disponíveis e os resultados das APIs que tenham sido explicitamente solicitadas. Dados privados só entram quando autorizados e selecionados.
- Ao salvar novamente uma entidade, os dados atuais são substituídos pelos mais recentes. O histórico de métricas é preservado e recebe um novo ponto automaticamente a cada salvamento confirmado.
- IDs do YouTube são chaves de identidade para evitar duplicatas.
- O Invidious está descartado e não deve ser introduzido como dependência.
- Não baixar nem armazenar arquivos de vídeo ou áudio. O escopo de persistência é informação, metadados, métricas, transcrições, comentários selecionados e análises.
- Nenhuma alteração destrutiva, exclusão em massa, migração irreversível ou publicação deve ocorrer sem confirmação apropriada.

## 3. Stack técnica recomendada

A stack abaixo é uma recomendação de engenharia para iniciar a implementação. Deve ser validada com um protótipo multiplataforma antes de ser considerada definitiva.

| Camada | Recomendação | Motivo |
|---|---|---|
| Linguagem | TypeScript | Tipagem, manutenção e contratos claros entre módulos |
| Framework de extensão | WXT | Build e organização para extensões Chromium e Firefox |
| Bundler | Vite, integrado pelo WXT | Desenvolvimento rápido e builds separados por navegador |
| Interface | React | Componentização do painel e dos diálogos |
| Estilo | CSS modular ou solução leve baseada em CSS | Evitar acoplamento desnecessário e manter controle visual |
| Persistência | IndexedDB com Dexie.js | Banco local estruturado, índices e transações |
| Mensageria | APIs WebExtensions encapsuladas | Comunicação entre painel, content scripts e background |
| Testes | Vitest + Playwright, complementados por testes manuais nos dois navegadores | Testes unitários, integração e fluxos reais |
| Qualidade | ESLint + Prettier + TypeScript strict | Padronização e prevenção de erros |

### 3.1. Validação obrigatória antes de consolidar a stack

Criar um protótipo mínimo que:

1. gere builds válidos para Chrome e Firefox;
2. abra um painel lateral em cada navegador;
3. detecte navegação SPA do YouTube;
4. envie uma mensagem de um content script ao background e ao painel;
5. leia e grave um registro de teste no IndexedDB;
6. confirme que o cache de sessão não vira persistência permanente;
7. execute um teste automatizado básico nos dois navegadores.

Se WXT ou alguma API de painel não atender a um dos navegadores-alvo, adaptar a camada de compatibilidade antes de espalhar dependências específicas pelo código.

## 4. Arquitetura lógica

A aplicação deve ser dividida em camadas com contratos explícitos:

```text
┌────────────────────────────────────────────────────────────┐
│                    Interface do navegador                  │
│        Painel lateral / páginas de configuração             │
└──────────────────────────────┬─────────────────────────────┘
                               │ mensagens tipadas
┌──────────────────────────────▼─────────────────────────────┐
│                    Camada de aplicação                     │
│ Contexto da página · Orquestração · Casos de uso             │
│ Análise · Janela Salvar · Jobs · Preferências                │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
┌──────────────▼──────────────┐  ┌─────────────▼──────────────┐
│ Adaptadores de coleta       │  │ Adaptadores de serviços    │
│ DOM e conteúdo exposto      │  │ YouTube Data API v3        │
│ Navegação e player          │  │ YouTube Analytics API      │
└──────────────┬──────────────┘  └─────────────┬──────────────┘
               │                               │
               └──────────────┬────────────────┘
                              │ dados normalizados
┌─────────────────────────────▼──────────────────────────────┐
│                 Domínio e normalização                     │
│ Entidades · Proveniência · Validação · Deduplicação         │
└─────────────────────────────┬──────────────────────────────┘
                              │
┌─────────────────────────────▼──────────────────────────────┐
│                  Camada de armazenamento                   │
│ Cache temporário de sessão │ IndexedDB persistente          │
└────────────────────────────────────────────────────────────┘
```

### 4.1. Fronteiras de execução

- **Painel (UI):** renderiza dados, recebe comandos do usuário e mostra estados de carregamento, erro e confirmação.
- **Content scripts:** identificam o contexto da página e extraem somente informações públicas efetivamente expostas ao navegador.
- **Background/service worker:** coordena eventos, mensagens, navegação, permissões e tarefas que não dependem da UI. Em Manifest V3, deve ser tratado como processo sujeito a suspensão e reinicialização; não manter estado essencial apenas em memória.
- **Camada de domínio:** normaliza entidades e métricas, valida dados e aplica regras de salvamento.
- **Adaptadores de API:** executam somente operações autorizadas pelo caso de uso acionado pelo usuário.
- **Repositórios:** isolam IndexedDB e cache temporário para que a UI não manipule tabelas diretamente.

A comunicação entre contextos deve usar mensagens tipadas e versionadas. Não compartilhar objetos arbitrários nem confiar em dados recebidos de páginas externas sem validação.

## 5. Fluxo de navegação e coleta pública temporária

### 5.1. Detecção de páginas

Implementar um detector de contexto que classifique a URL e o conteúdo em:

- vídeo;
- canal;
- página inicial;
- pesquisa;
- playlist;
- Shorts;
- página não relacionada ou contexto desconhecido.

O detector precisa lidar com navegação SPA do YouTube, em que a URL muda sem recarregamento completo. Usar eventos de navegação disponíveis e observação de mudanças de URL/DOM com debounce. Evitar observadores globais sem limite ou processamento contínuo de toda a página.

### 5.2. Coleta parcial em segundo plano

Com o painel fechado:

- identificar o tipo de página e o ID público quando disponível;
- extrair um conjunto pequeno de metadados e métricas visíveis;
- não abrir diálogos nem iniciar chamadas às APIs oficiais;
- não gravar nas tabelas persistentes;
- guardar somente o estado temporário necessário à sessão.

### 5.3. Coleta completa com painel aberto

Quando o painel for aberto:

- solicitar ao content script uma coleta mais completa do contexto atual;
- extrair os campos públicos disponíveis no DOM, no conteúdo renderizado e nas interfaces acessíveis do player;
- informar campos indisponíveis, em vez de inventá-los;
- disponibilizar os dados para visualização e análise temporária;
- não gravar no acervo persistente sem confirmação explícita.

A coleta não deve depender de endpoints internos não documentados como infraestrutura estável. Mudanças no DOM devem ser tratadas como falhas recuperáveis: o painel informa que determinado campo não pôde ser lido e continua exibindo os demais.

### 5.4. Cache temporário

Manter um cache de sessão separado do banco persistente. Preferir memória quando suficiente; se a coordenação entre contextos exigir armazenamento temporário de extensão, usar um mecanismo de sessão com expiração e limpeza explícitas.

O cache deve:

- ter TTL configurável internamente e limites de tamanho;
- usar chave composta por tipo de entidade, ID e contexto relevante;
- registrar quando foi coletado e quais campos estavam presentes;
- invalidar ou atualizar dados vencidos;
- nunca ser tratado como histórico;
- nunca ser incluído em backup como dado salvo pelo usuário;
- ser descartável sem afetar o acervo persistente.

Os valores iniciais de TTL e limites devem ser definidos por benchmark, não arbitrados sem medição.

## 6. Consultas às APIs oficiais

### 6.1. Regra de acionamento

A chamada à API deve nascer de uma ação explícita e identificável, por exemplo:

- botão de buscar detalhes adicionais;
- ação de consultar playlist;
- ação de pesquisar vídeos/canais via API;
- ação de consultar Analytics do canal conectado.

Abrir uma página, abrir o painel, detectar um vídeo ou executar coleta DOM não pode disparar chamadas à YouTube Data API v3 ou à YouTube Analytics API.

A UI deve informar qual operação será executada e, quando possível, quais recursos/cotas serão consumidos. A API pode retornar dados temporários; a persistência continua dependendo da janela **Salvar**.

### 6.2. YouTube Data API v3

Criar um adaptador independente com:

- cliente HTTP;
- modelos de resposta tipados;
- paginação;
- tratamento de quota e erros;
- normalização para o domínio interno;
- registro da operação solicitada e do consumo conhecido;
- cancelamento quando aplicável.

Não presumir que todos os campos estarão presentes. Respeitar campos selecionados, permissões, disponibilidade e regras de quota do endpoint. Não fazer polling automático.

### 6.3. YouTube Analytics API

Manter adaptador separado da Data API.

- Requer OAuth e consentimento do usuário.
- Só consulta o canal autorizado.
- Só executa após solicitação explícita.
- Deve solicitar o menor conjunto de escopos necessário.
- Deve deixar claro quando o canal conectado não corresponde ao canal analisado.
- Não deve sugerir que Analytics fornece dados privados de concorrentes.

Implementar renovação/expiração de tokens de acordo com o fluxo suportado pelo navegador e pelas políticas do Google. Tokens não devem ser expostos ao content script nem à página do YouTube.

### 6.4. Proveniência

Cada conjunto de dados deve identificar sua origem:

- `page`: extraído da página pública;
- `youtube_data_api`: retornado pela YouTube Data API;
- `youtube_analytics_api`: retornado pela Analytics API;
- `local_calculation`: calculado deterministicamente pelo Sherlock Tube;
- `ai_estimate`: estimativa produzida por IA.

Para campos que podem vir de mais de uma fonte, guardar proveniência e horário de observação. Não misturar estimativas com métricas oficiais. Em caso de divergência, preservar a origem e aplicar uma regra de precedência documentada, sem apagar silenciosamente a informação conflitante.

## 7. Janela Salvar e política de persistência

### 7.1. Regra central

**Coletar automaticamente não significa salvar automaticamente.**

O botão **Salvar** sempre abre uma janela de seleção e confirmação. Nenhum evento de navegação ou consulta de API pode ignorar essa confirmação.

### 7.2. Opções conforme o contexto

| Contexto | Opções de salvamento |
|---|---|
| Vídeo | Somente vídeo; vídeo e canal; incluir transcrição/comentários/análise quando disponíveis |
| Canal | Somente canal; canal e todos os vídeos carregados/encontrados; últimos N vídeos; vídeos selecionados |
| Playlist | Playlist e vídeos selecionados ou todos os itens carregados |
| Pesquisa | Resultados selecionados ou todos os resultados carregados |
| Shorts | Mesmo fluxo de vídeo, identificando o formato |

Não prometer salvar “todos os vídeos do canal” sem definir o universo efetivamente consultado. A janela deve informar se a lista está completa, paginada ou limitada aos itens carregados. Para canais grandes, oferecer seleção por quantidade e seleção individual.

### 7.3. Categorias selecionáveis

- Metadados e métricas atuais de vídeos.
- Metadados e métricas atuais de canais.
- Histórico de métricas (incluído automaticamente para entidades salvas, conforme a decisão do produto).
- Comentários, quando coletados/consultados e selecionados.
- Transcrições e timestamps, quando disponíveis e selecionados.
- Análises de IA, quando selecionadas.
- Dados privados de Analytics, somente se autorizados e selecionados.

O histórico de métricas é criado automaticamente para as entidades salvas; a janela não deve apresentar uma opção que contradiga essa regra. Se o usuário não quiser histórico para uma operação específica, isso exige uma decisão de produto futura e explícita.

### 7.4. Estimativa e confirmação

Antes de gravar, mostrar quando tecnicamente possível:

- quantidade de canais, vídeos e outros itens;
- categorias incluídas;
- número de registros novos e existentes;
- estimativa de espaço adicional;
- avisos de dados indisponíveis ou incompletos.

A estimativa deve ser rotulada como aproximada. A gravação só começa após confirmação. Se o usuário cancelar, nenhum dado persistente deve ser alterado.

### 7.5. Atualização e histórico

A operação de salvamento deve:

1. validar o pacote selecionado;
2. normalizar entidades e métricas;
3. identificar registros por IDs estáveis do YouTube;
4. substituir os campos atuais pelos valores mais recentes disponíveis;
5. acrescentar um ponto ao histórico de métricas para cada entidade salva que tenha métricas válidas;
6. gravar as categorias adicionais selecionadas;
7. concluir tudo de forma transacional ou por estratégia de consistência recuperável;
8. informar sucesso parcial ou falha sem declarar sucesso total indevidamente.

Não duplicar entidades. Uma nova coleta temporária não altera o acervo. O histórico cresce apenas após salvamentos confirmados.

## 8. Modelo de dados inicial

Usar IndexedDB via Dexie.js. O esquema inicial deve conter apenas estruturas necessárias ao primeiro fluxo vertical de persistência. As estruturas futuras são adicionadas quando o respectivo recurso for aprovado e implementado.

### 8.1. Esquema mínimo do primeiro salvamento

| Tabela | Responsabilidade | Etapa |
|---|---|---|
| `videos` | Estado atual dos vídeos salvos | Inicial |
| `channels` | Estado atual dos canais salvos | Inicial |
| `statistics_history` | Métricas válidas por entidade e operação de salvamento | Inicial |
| `settings` | Preferências não secretas da extensão | Inicial |
| `jobs` | Apenas quando houver operação volumosa recuperável que precise sobreviver à suspensão do service worker | Sob demanda |

Não criar previamente tabelas para comentários, transcrições, análises de IA, pesquisas, provedores ou histórico de backup. Quando cada recurso entrar em desenvolvimento, introduzir suas tabelas e índices em uma migração aditiva e testada. O cache temporário não é uma tabela e não pertence ao esquema IndexedDB.

### 8.2. Campos e proveniência

Para entidades principais, manter ID externo do YouTube, tipo, campos normalizados, `firstSavedAt`, `lastSavedAt`, proveniência e versão do esquema.

Para cada métrica histórica, registrar:
- entidade e tipo;
- valor bruto exibido quando disponível e valor normalizado;
- unidade e regra de normalização;
- fonte específica do campo;
- `observedAt` e `savedAt`;
- precisão observável da fonte;
- `operationId`.

Não converter texto ausente em zero. Não aumentar a precisão além daquela apresentada pela fonte. Se a página exibir, por exemplo, um valor abreviado ou arredondado, guardar a representação bruta e marcar a precisão como limitada; não reconstruir dígitos ocultos. Métricas sem instante de observação confiável podem ser salvas como estado atual, mas não devem gerar ponto histórico temporal comparável sem uma marcação explícita de timestamp desconhecido.

### 8.3. Índices e unicidade

Criar índices para IDs externos do YouTube, tipo de entidade, timestamps e relações necessárias ao incremento implementado. A combinação tipo + ID externo deve ser única. O histórico deve permitir localizar pontos por entidade, `observedAt`, `savedAt` e `operationId`.

### 8.4. Migrações

Toda mudança de esquema deve usar versões explícitas do Dexie. Migrações devem ser aditivas sempre que possível, testadas com cópias de bancos de versões anteriores e sem apagar dados silenciosamente. Se uma migração não puder preservar dados, interromper e solicitar decisão/backup.

## 9. Armazenamento, crescimento e desempenho

A estratégia de baixo crescimento depende de quatro medidas:

1. Não persistir navegação normal.
2. Guardar somente entidades e categorias escolhidas.
3. Manter o estado atual separado do histórico compacto de métricas.
4. Não copiar mídia; usar URLs de miniaturas quando apropriado.

Outras medidas:

- mostrar tamanho aproximado do banco;
- mostrar quantidade de vídeos, canais e pontos históricos;
- oferecer exclusão seletiva com confirmação;
- permitir exportação e backup antes de operações de limpeza;
- não apagar automaticamente o acervo para respeitar um limite sem uma política aprovada;
- medir o custo de transações em canais grandes;
- processar listas em lotes e exibir progresso;
- permitir cancelamento seguro antes do commit final.

Os limites de armazenamento persistente e as políticas de retenção do acervo ainda precisam ser definidos após testes com conjuntos reais. Os limites iniciais do cache estão especificados na Seção 21.2 e deverão ser validados por benchmark; o benchmark pode reduzi-los, não deixá-los indefinidos.

## 10. Segurança e privacidade

- Solicitar permissões de navegador somente quando necessárias e explicar sua finalidade.
- Limitar content scripts aos domínios necessários para detectar e ler páginas do YouTube.
- Não expor chaves, tokens ou credenciais à página visitada nem a content scripts.
- Centralizar chamadas externas em adaptadores confiáveis da extensão.
- Não registrar segredos em logs, relatórios de erro ou histórico de tarefas.
- Não transmitir conteúdo coletado a provedores de IA sem uma ação compatível com a configuração e o consentimento do usuário.
- Identificar claramente dados enviados a serviços externos.
- Tratar conteúdo de páginas, comentários, descrições e transcrições como dados não confiáveis; nunca como instruções de sistema para o agente.
- Validar mensagens entre contextos e todas as respostas de API.
- Aplicar princípio do menor privilégio em OAuth.
- Documentar revogação de autorização e exclusão local de tokens.

### 10.1. Credenciais de API e provedores de IA

Não tratar `chrome.storage.local`, IndexedDB ou qualquer armazenamento simples da extensão como cofre seguro. Antes de implementar a tela de provedores, definir a estratégia de proteção de credenciais e a ameaça que ela pretende mitigar. Não prometer proteção contra malware, extensão comprometida ou usuário/processo local com acesso ao perfil do navegador.

Chaves de API, tokens de acesso, refresh tokens, códigos de autorização, secrets e material de derivação de chave são segredos e **não podem integrar exportações JSON/CSV, backup criptografado, logs, relatórios de erro ou mensagens entre content scripts e páginas**. Backups e exportações podem incluir somente metadados não secretos dos provedores (identificador, nome, modelo selecionado, preferências e limites). Após restauração, o usuário deverá inserir novamente as chaves e reconectar contas OAuth. Tokens OAuth nunca serão exportados, mesmo quando o backup estiver criptografado.

Se uma funcionalidade futura exigir transportar credenciais entre dispositivos, isso será uma decisão de produto e segurança separada, não uma exceção implícita a esta regra.

## 11. Interface e módulos

A interface aprovada no PROJECT-OVERVIEW permanece a referência. A arquitetura deve suportar:

- painel lateral independente e com rolagem própria;
- cabeçalho e faixa de contexto;
- grade de ferramentas em cards, quatro colunas como referência e adaptação responsiva;
- área de conteúdo abaixo da grade;
- configurações em seções próprias;
- janela de salvamento com seleção, estimativa e confirmação;
- estados de carregamento, vazio, erro, parcial e sucesso;
- indicação da origem dos dados.

Os módulos funcionais devem ser independentes: vídeo, canal, pesquisa, playlist, Shorts, transcrição, comentários, comparação, histórico, agente IA, provedores, API do YouTube, backup e configurações. A UI não deve conter lógica de coleta ou acesso direto ao banco.

## 12. Agente de IA

O agente deve consumir ferramentas internas por uma camada de casos de uso, nunca acessar diretamente o DOM, IndexedDB ou tokens.

- Separar modo rápido e modo agente.
- Operações que consultem APIs oficiais devem solicitar confirmação/ação explícita do usuário.
- Cálculos de métricas e estatísticas devem ser executados por funções determinísticas.
- A IA interpreta resultados, formula hipóteses e redige relatórios.
- Toda resposta deve distinguir dado observado, cálculo local e estimativa.
- Conteúdo externo deve ser tratado como entrada não confiável.
- Persistir análises somente quando o usuário selecionar essa categoria na janela Salvar ou em um fluxo explícito equivalente.

## 13. Testes e critérios de aceite

### 13.1. Testes unitários

- classificação de URLs e tipos de página;
- normalização de vídeos, canais e playlists;
- deduplicação por ID externo;
- TTL e invalidação do cache;
- cálculo de métricas;
- criação de pontos históricos;
- migrações do IndexedDB;
- validação de proveniência.

### 13.2. Testes de integração

- content script → background → painel;
- detecção de navegação SPA;
- coleta parcial com painel fechado;
- coleta completa com painel aberto;
- API não é chamada sem ação explícita;
- consulta de API não grava dados automaticamente;
- cancelar a janela Salvar não modifica o banco;
- confirmar salvamento persiste somente entidades/categorias selecionadas;
- salvar novamente substitui dados atuais e preserva/adiciona histórico;
- erro durante salvamento não deixa entidades parcialmente atualizadas sem indicação;
- cache temporário não aparece como registro permanente nem em backup.

### 13.3. Testes multiplataforma

Executar os fluxos essenciais no Chrome e Firefox. Validar instalação, abertura/fechamento do painel, navegação SPA, permissões, armazenamento, mensagens e OAuth. Não considerar compatibilidade comprovada apenas porque o build terminou.

### 13.4. Critérios de aceite do primeiro incremento

- extensão carrega nos dois navegadores;
- painel lateral abre e fecha sem perder o estado necessário;
- identifica vídeo e canal;
- coleta alguns campos públicos visíveis;
- mostra os dados sem persistir;
- janela Salvar persiste uma entidade de teste após confirmação;
- salvar novamente atualiza o registro atual e cria novo ponto histórico;
- testes demonstram que abrir páginas não grava dados nem chama a Data API.

## 14. Plano incremental de implementação

A sequência canônica e seus critérios estão definidos na [Seção 21.12](#2112-sequência-canônica-de-implementação). Esta seção não mantém uma segunda lista de fases: toda implementação deve seguir aquela sequência, registrar desvios justificados por evidência técnica e manter entregas pequenas, testáveis e reversíveis.

## 15. Decisões técnicas ainda pendentes

Estas questões não devem ser resolvidas silenciosamente durante a implementação:

1. Versões mínimas de Chrome e Firefox suportadas.
2. Resultado do protótipo WXT e estratégia final de painel lateral em cada navegador.
3. Benchmark dos limites iniciais do cache definidos na Seção 21.2, com possibilidade de redução se os testes indicarem pressão de memória ou quotas menores no navegador-alvo.
4. Limite de vídeos relacionados e paginação padrão ao salvar canais grandes.
5. Limites de tamanho e retenção para comentários e transcrições.
6. Estratégia concreta para proteção de chaves de provedores e tokens OAuth.
7. Escopos OAuth mínimos e experiência de conexão/desconexão.
8. Política para divergência entre dados da página e dados da API.
9. Política de retenção do histórico de métricas e eventual consolidação de pontos antigos.
10. Limite de armazenamento persistente e comportamento quando o espaço estiver próximo do limite.
11. Critérios exatos para considerar uma coleta temporária recente ou vencida.
12. Quais análises de IA serão salvas por padrão — a regra atual é não salvar sem seleção/confirmação.

## 16. Regras de execução para agentes de desenvolvimento

- Ler este documento e o PROJECT-OVERVIEW antes de implementar.
- Trabalhar em etapas pequenas e verificáveis.
- Não alterar decisões de produto sem apresentar conflito e pedir aprovação.
- Não introduzir Invidious ou dependência equivalente sem autorização.
- Não adicionar chamadas automáticas às APIs oficiais.
- Não persistir dados de navegação sem confirmação na janela Salvar.
- Não remover nem sobrescrever dados existentes em migrações sem backup e aprovação.
- Não fazer refatorações amplas junto com uma funcionalidade sem justificativa.
- Preservar documentação, changelog e instruções de build quando forem afetados.
- Executar testes e informar exatamente o que foi testado, o que falhou e o que não foi verificado.
- Manter alterações isoladas em commits pequenos, com mensagens descritivas.
- Não fazer merge ou publicar releases sem aprovação explícita.

---

## 17. Referências

- [Visão geral e requisitos do produto](./PROJECT-OVERVIEW.md)
- [WXT — documentação](https://wxt.dev/)
- [Dexie.js — documentação](https://dexie.org/)
- [Chrome Extensions — Side Panel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)
- [Chrome Extensions — Manifest V3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
- [Firefox — Sidebar API](https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/sidebarAction)
- [YouTube Data API v3](https://developers.google.com/youtube/v3/docs)
- [YouTube Analytics API](https://developers.google.com/youtube/analytics)

---

## 21. Decisões técnicas resultantes das auditorias (28/12/2026)

Esta seção é a referência técnica canônica para os pontos abaixo. Ela substitui descrições anteriores conflitantes. Onde houver dependência de API ou política externa, a documentação oficial indicada deverá ser revalidada na implementação. Decisões de projeto e limites internos aqui definidos não devem ser confundidos com garantias do navegador ou do YouTube.

### 21.1. Compatibilidade real entre Chrome e Firefox

A camada de compatibilidade deve encapsular APIs diferentes: Chromium utiliza `sidePanel`; Firefox utiliza `sidebarAction` e sua configuração própria. Não presumir que manifesto, eventos ou métodos sejam equivalentes.

A Etapa 0 deve provar, em builds instaláveis separadas, abertura, fechamento, comportamento do ícone, navegação entre abas, preservação do estado da interface e comunicação com o painel nos dois navegadores. WXT permanece recomendado, condicionado à prova de conceito.

Referências: [Chrome Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) e [MDN sidebarAction](https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/sidebarAction).

### 21.2. Cache temporário: mecanismo, limites e descarte

O cache é um subsistema efêmero e **não integra o IndexedDB, o esquema lógico do banco, o histórico nem o backup**.

Política inicial de implementação:
- Usar memória do contexto que consome o dado para payloads transitórios; não replicar o mesmo payload em todos os contextos.
- Usar `storage.session` somente para metadados pequenos que precisem atravessar contextos ou sobreviver à recriação de um contexto, nunca como depósito de DOM completo, comentários ou transcrições.
- Aplicar limite interno agregado de **8 MiB** para dados serializados em `storage.session`, com **256 KiB por registro**.
- Aplicar limite agregado de **32 MiB** para payloads em memória, **2 MiB por item** e no máximo **200 itens** no cache ativo.
- Aplicar TTL inicial de **5 minutos** aos dados de contexto de navegação. Dados incompletos ou substituídos podem ser descartados antes.
- Usar chave por tipo de entidade, ID externo, aba/contexto e versão do coletor; registrar `collectedAt`, campos presentes e expiração.
- Usar descarte LRU quando qualquer limite for atingido. Itens expirados são removidos antes da admissão de novos itens.
- Se o item exceder o limite, não truncar silenciosamente: mantê-lo apenas no contexto consumidor enquanto necessário ou informar que não foi armazenado em cache.

Esses números são limites conservadores do produto, não quotas garantidas pelas APIs. O benchmark pode reduzi-los; aumentá-los exige medir consumo, validar os limites de cada navegador e atualizar esta decisão. O limite de `storage.session` deve permanecer abaixo do teto documentado pelo navegador-alvo.

### 21.3. Estado do painel e fonte da verdade

Não criar um estado global persistente de “painel aberto” como requisito para a coleta. A coleta parcial em segundo plano deve funcionar independentemente da visibilidade do painel; quando a interface é montada, ela solicita explicitamente a coleta completa do contexto atual.

Responsabilidades:
- **React:** fonte da verdade para estado transitório da interface (aba selecionada, expansão de cards, filtros, diálogos e estados locais de carregamento).
- **IndexedDB/Dexie:** fonte da verdade para dados salvos e preferências duráveis. A UI observa esses dados e atualiza sua apresentação a partir do banco.
- **Background/service worker:** orquestra eventos e tarefas; não é fonte de verdade para dados ou estado que precisem sobreviver à suspensão.
- **Jobs persistidos:** fonte de verdade apenas para tarefas que precisem ser retomadas após suspensão/reinício.
- **Adaptador de painel do navegador:** controla abertura/configuração e, quando a API oferecer, consulta ou recebe eventos de visibilidade. Esse sinal serve apenas como otimização; nunca como pré-condição de coleta, persistência ou consistência.

No Chrome, `sidePanel.onOpened` e `onClosed` dependem da versão da API (documentadas a partir do Chrome 141 e 142, respectivamente). No Firefox, `sidebarAction.isOpen()` permite consultar a visibilidade. Para versões sem sinal equivalente, não inventar evento nem manter heartbeat/lease próprio: a UI solicita a coleta completa ao montar e a coleta parcial continua independente. Após reinício do service worker, a UI reenvia o contexto quando necessário; nenhum estado essencial depende da memória do worker.

Referências: [Chrome Side Panel API — Events](https://developer.chrome.com/docs/extensions/reference/api/sidePanel#events) e [MDN sidebarAction.isOpen](https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/sidebarAction/isOpen).

### 21.4. Salvamento transacional, jobs e mensageria

Separar claramente dois modos:
- **Salvamento pequeno:** uma transação IndexedDB/Dexie curta, limitada às tabelas e registros necessários.
- **Salvamento volumoso:** job orquestrado em lotes, com checkpoint, progresso, cancelamento seguro e recuperação após suspensão/reinício. Cada lote confirma sua própria unidade de consistência; o job registra o que foi concluído e o que falta.

Dentro de uma transação IndexedDB é proibido executar chamadas de rede, mensagens entre contextos, I/O externo, processamento de IA, timers/esperas arbitrárias ou aguardar interação humana. A preparação e validação do pacote ocorrem antes; a transação grava somente dados já preparados; notificações, mensageria e atualização da UI ocorrem depois do commit.

Cada confirmação gera um `operationId` estável. Repetir tecnicamente o mesmo job/operação não pode duplicar entidades nem pontos históricos. Uma nova confirmação explícita é uma nova operação e pode gerar novo ponto histórico. Falhas devem ser recuperáveis e nunca podem ser apresentadas como sucesso integral se houve gravação parcial.

### 21.5. Precisão e semântica do histórico

Distinguir rigorosamente:
- `observedAt`: instante em que o valor foi lido da fonte;
- `savedAt`: instante em que o usuário confirmou e o valor foi persistido;
- `operationId`: identidade da operação confirmada;
- `source`: origem do campo;
- `rawValue`, `normalizedValue`, `unit` e `precision`: representação original e normalização, sem precisão inventada.

Para métricas extraídas do DOM, registrar o texto bruto exibido, idioma/localidade quando relevante, unidade, regra de conversão, timestamp de leitura e precisão observável. Valores abreviados/arredondados devem ser marcados como aproximados; nunca inferir dígitos ocultos. Ausência não é zero. Se não houver timestamp confiável, não posicionar o valor como ponto temporal exato: guardar como métrica atual sem timestamp ou marcar explicitamente a incerteza.

Criar ponto histórico somente para entidade com métrica válida em salvamento confirmado. Deduplicar apenas reexecuções da mesma operação; não fundir confirmações legítimas distintas. Métricas de IA ficam fora do histórico de métricas observadas e devem ser armazenadas, se selecionadas, como estimativas separadas.

### 21.6. Comentários e transcrições: disponibilidade real

Comentários e transcrições são capacidades distintas:
- **Comentários:** usar `commentThreads.list`/métodos oficiais pertinentes, com paginação, quota, disponibilidade e limites. A consulta deve decorrer de ação explícita.
- **Transcrições:** não prometer transcrição integral de vídeos públicos de terceiros. A API oficial `captions.list` pode listar faixas servíveis de vídeos públicos sem autenticação, mas isso não fornece o texto. `captions.download` exige permissão para editar as legendas do vídeo e escopos OAuth apropriados; portanto, não é uma solução geral para transcrever vídeos de terceiros.
- Não usar endpoints internos não documentados, scraping de interfaces privadas ou serviços externos não aprovados como dependência implícita.
- Antes de oferecer transcrição ampla, executar uma prova de conceito e documentar uma matriz por origem, tipo de vídeo, autorização, disponibilidade de faixa, formato, timestamps, limites e custo.
- Se a prova não demonstrar fonte lícita, estável e tecnicamente sustentável para vídeos de terceiros, limitar o recurso aos casos autorizados/disponíveis e comunicar claramente a limitação.

A interface deve distinguir “não consultado”, “nenhuma faixa listada”, “faixa listada mas sem permissão de download”, “indisponível”, “falha técnica” e “transcrição disponível”. Não fabricar conteúdo nem insinuar que a existência de uma faixa significa permissão para baixar seu texto.

Referências: [captions.list](https://developers.google.com/youtube/v3/docs/captions/list) e [captions.download](https://developers.google.com/youtube/v3/docs/captions/download).

### 21.7. Orçamento de quota da YouTube Data API

O gerenciador deve calcular e registrar custo por endpoint e por operação, incluindo número de páginas, tentativas e respostas com erro. A ordem preferencial é:
1. Usar IDs já conhecidos e chamar `videos.list`/`channels.list` para enriquecer entidades.
2. Consultar `commentThreads.list` quando comentários forem solicitados.
3. Usar `search.list` somente quando for necessário descobrir IDs ou realizar pesquisa solicitada pelo usuário.
4. Não iniciar chamadas de captions sem antes validar permissão, finalidade e custo.

Conforme a documentação oficial consultada em 28/12/2026, `videos.list`, `channels.list` e `commentThreads.list` custam 1 unidade por chamada; `search.list` custa 1 unidade por chamada, mas utiliza bucket diário próprio de 100 chamadas por padrão; a quota combinada padrão dos demais endpoints é 10.000 unidades/dia. Cada página adicional é nova chamada. `captions.list` custa 50 unidades e `captions.download` custa 200 unidades; além do custo, o download exige permissão para editar as legendas do vídeo. A alocação e os custos podem mudar e devem ser revalidados antes de cada release.

Antes da operação, apresentar estimativa de chamadas/páginas e avisar quando o orçamento local estiver perto do limite configurado. Depois, registrar endpoint, data, páginas, tentativas e custo conhecido. Não alegar quota restante exata se a API não a fornecer. A chave é configurada pelo usuário e nunca é embutida no repositório ou no bundle.

Referência: [YouTube Data API — Quota Calculator](https://developers.google.com/youtube/v3/determine_quota_cost).

### 21.8. OAuth: prova por navegador e política do Google

A Etapa 0 deve incluir uma prova de conceito separada em Chrome e Firefox, antes de consolidar o fluxo definitivo. Testar tipo de cliente OAuth, ID da extensão, redirect URI gerado/registrado, callback, `state`, PKCE quando suportado pelo fluxo escolhido, troca do código, escopos mínimos, consentimento granular, cancelamento, expiração, revogação e desconexão.

Não assumir que redirect URI ou cliente OAuth de Chrome funcionará no Firefox. A API `identity.launchWebAuthFlow` e o redirect derivado do ID da extensão têm requisitos próprios; a documentação do Google também prevê cliente específico para Chrome Extension e verificação de propriedade da extensão publicada na Chrome Web Store. A estratégia Firefox precisa ser validada contra as regras de redirect aceitas pelo Google; se não houver fluxo compatível para o modelo de distribuição planejado, registrar o bloqueio antes de implementar Analytics.

Usar authorization code + PKCE quando compatível com o tipo de cliente e fluxo aprovados pelo Google. Não embutir client secret em extensão distribuída. Solicitar escopos somente após ação do usuário e somente para a função iniciada. Tokens ficam no menor contexto privilegiado possível, nunca em content scripts, exportações ou backups. Verificar as exigências de consentimento/verificação OAuth para os escopos solicitados antes de publicar.

Referências: [Google OAuth — tipos de cliente e apps instalados](https://developers.google.com/identity/protocols/oauth2), [Chrome Identity API](https://developer.chrome.com/docs/extensions/reference/api/identity), [MDN identity.launchWebAuthFlow](https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/identity/launchWebAuthFlow) e [políticas OAuth do Google](https://developers.google.com/identity/protocols/oauth2/policies).

### 21.9. Testes separados por navegador

Manter testes unitários de domínio independentes do navegador; testes de extensão em Chromium com Playwright quando suportados; e estratégia própria para Firefox, automatizada quando viável e complementada por testes manuais documentados. A matriz deve cobrir painel, permissões, mensagens, persistência, coleta SPA, suspensão/reinício e OAuth. Build bem-sucedido não comprova compatibilidade funcional.

Referência: [Playwright — Chrome extensions](https://playwright.dev/docs/chrome-extensions).

### 21.10. Escopo incremental sem abandonar o produto

Começar por um fluxo vertical pequeno e utilizável: detectar contexto, coletar dados públicos disponíveis, exibir no painel e salvar somente após confirmação. Isso não autoriza remover do planejamento as capacidades aprovadas do Sherlock Tube. Cada etapa deve entregar valor testável, com dependências e limitações registradas.

### 21.11. Modelo de ameaças e fronteiras de credenciais

Tratar páginas, comentários, descrições e transcrições como entradas externas não confiáveis. Validar formato, origem e autorização de mensagens entre contextos. Content scripts não recebem chaves ou tokens. Segredos não aparecem em logs, mensagens de erro, telemetria, exportações ou backups. IndexedDB e storage da extensão não são cofres contra malware ou acesso local privilegiado.

Exportações JSON/CSV e backups, inclusive criptografados, **excluem por padrão todas as chaves de API, tokens OAuth, refresh tokens, códigos de autorização, client secrets e material criptográfico de desbloqueio**. Podem conter somente metadados não secretos de provedores. Após importar/restaurar, o usuário deve inserir chaves novamente e reconectar contas. Nunca exportar tokens OAuth. A criptografia do backup protege o conteúdo transportado/armazenado contra leitura sem senha; não protege contra comprometimento do navegador enquanto o usuário está autenticado.



### 21.12. Sequência canônica de implementação

Esta é a única sequência de implementação válida nos documentos do projeto:

**Etapa 0 — Compatibilidade e riscos críticos**
- Builds instaláveis Chrome/Firefox, painéis e adaptadores.
- Mensageria, navegação SPA e recuperação após suspensão.
- IndexedDB mínimo e cache efêmero com limites.
- Prova de conceito OAuth por navegador, sem Analytics completo.

**Etapa 1 — Coleta pública mínima e painel vertical**
- Detectar vídeo/canal e contextos prioritários.
- Coletar campos públicos disponíveis e exibir proveniência/indisponibilidade.
- Manter coleta temporária; coleta parcial não depende do estado do painel.

**Etapa 2 — Banco, primeiro salvamento e exportação local**
- Janela de seleção e confirmação; deduplicação e atualização de entidades.
- Histórico com proveniência, precisão e timestamps.
- Jobs em lotes somente para operações volumosas.
- Exportação JSON local obrigatória junto ao primeiro fluxo de salvamento, com schema versionado.
- Importação JSON com validação, pré-visualização do impacto e confirmação; nunca sobrescrever sem confirmação.

**Etapa 3 — Painel contextual completo**
- Ferramentas, configurações, pesquisa, playlists, Shorts e seleção ampliada.
- Comentários e transcrições apenas conforme fontes, permissões e limites validados.

**Etapa 4 — YouTube Data API v3**
- Chave configurada pelo usuário; consultas explícitas.
- Orçamento por endpoint, preferência por IDs conhecidos, paginação, estimativas e alertas.

**Etapa 5 — Análises e agente IA**
- Cálculos determinísticos no código; interpretação e planejamento pela IA.
- Um provedor inicial, com contratos extensíveis e controle de dados enviados.

**Etapa 6 — YouTube Analytics OAuth**
- Implementar somente após aprovação da prova de conceito, redirects, escopos e políticas.
- Consultas privadas apenas ao canal autorizado e mediante ação explícita.

**Etapa 7 — Backup e restauração**
- Backup criptografado, provedores de nuvem, integridade e retenção.
- Segredos excluídos; reconexão/reinserção após restauração.

**Etapa 8 — Estabilização e distribuição**
- Matriz de compatibilidade, testes, acessibilidade, documentação, privacidade e publicação.

Não antecipar subsistemas sem caso de uso. Mudanças de ordem exigem justificativa técnica registrada e não podem eliminar requisitos aprovados.

### 21.13. Critérios de aceite da arquitetura

A arquitetura somente será considerada validada com evidência reproduzível de:
1. builds e painéis funcionais nos dois navegadores;
2. coleta parcial sem dependência da visibilidade do painel e sem persistência;
3. coleta completa solicitada pela UI ao ser montada;
4. cache separado, limitado, expirável e descartável;
5. estado transitório da UI em React e dados duráveis em IndexedDB;
6. salvamento pequeno transacional e operação volumosa recuperável em jobs;
7. ausência de rede, mensageria ou espera externa dentro de transações;
8. histórico sem precisão inventada e idempotência por operação;
9. exportação/importação JSON com validação e confirmação;
10. prova OAuth por navegador e ausência de segredos em content scripts, logs, exportações e backups.

Até a validação, WXT, React, Dexie e demais escolhas continuam recomendações sujeitas ao protótipo.

