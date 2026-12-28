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

Usar IndexedDB via Dexie.js. O esquema abaixo é lógico e poderá ser refinado no protótipo, mas deve preservar as regras de identidade, proveniência e persistência.

| Tabela | Responsabilidade | Persistência |
|---|---|---|
| `videos` | Estado atual dos vídeos salvos | Permanente |
| `channels` | Estado atual dos canais salvos | Permanente |
| `playlists` | Playlists explicitamente salvas | Permanente |
| `statistics_history` | Pontos de métricas por entidade e salvamento | Permanente |
| `comments` | Comentários selecionados para salvar | Permanente |
| `subtitles` | Transcrições selecionadas para salvar | Permanente |
| `ai_analyses` | Análises que o usuário decidiu persistir | Permanente |
| `search_history` | Pesquisas, somente se o produto oferecer salvamento explícito | Permanente opcional |
| `settings` | Preferências locais | Permanente |
| `providers` | Configurações de provedores de IA | Permanente, com segredos protegidos |
| `jobs` | Estado mínimo de tarefas recuperáveis | Permanente ou temporário conforme o tipo |
| `backup_history` | Histórico de backups | Permanente |
| Cache de sessão | Dados temporários de navegação | Efêmero, separado do IndexedDB persistente |

### 8.1. Campos comuns recomendados

Para entidades principais:

- ID interno;
- ID original do YouTube;
- tipo da entidade;
- campos normalizados;
- `firstSavedAt`;
- `lastSavedAt`;
- `lastObservedAt`;
- proveniência dos dados;
- versão do esquema.

Para histórico:

- ID da entidade;
- tipo da entidade;
- instante da observação/salvamento;
- métricas efetivamente disponíveis;
- origem de cada métrica;
- ID da operação de salvamento.

Não gravar snapshots completos e repetidos de todos os metadados em `statistics_history`. Essa tabela deve guardar apenas métricas necessárias à análise temporal; os dados atuais ficam nas tabelas de entidades. Isso reduz crescimento do banco.

### 8.2. Índices e unicidade

Criar índices para IDs do YouTube, tipo de entidade, data de coleta e relacionamento canal-vídeo. A combinação tipo + ID externo deve ser única. O histórico deve ter índice por entidade e timestamp.

### 8.3. Migrações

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

Os limites máximos de armazenamento, retenção e tamanho de cache ainda precisam ser definidos após testes com conjuntos reais de dados.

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

Não tratar `chrome.storage.local`, IndexedDB ou qualquer armazenamento simples da extensão como cofre seguro. Antes de implementar a tela de provedores, definir uma estratégia de proteção de credenciais, incluindo ameaça considerada, desbloqueio, criptografia em repouso quando viável e comportamento quando a chave não puder ser descriptografada. Não inventar uma garantia de segurança que a plataforma não oferece.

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

Cada etapa deve entregar algo executável, testável e reversível. Não avançar para a próxima etapa enquanto os critérios de aceite da anterior não forem atendidos.

### Etapa 0 — Protótipo de compatibilidade

- WXT, TypeScript e builds Chrome/Firefox.
- Painel lateral mínimo.
- Content script e comunicação com background.
- Prova de IndexedDB/Dexie e cache temporário.
- Testes de navegação SPA.

**Entrega:** protótipo funcional sem coleta ampla nem integrações de API.

### Etapa 1 — Esqueleto e interface aprovada

- Estrutura modular.
- Painel lateral e grade de cards.
- Contexto de página.
- Configurações básicas.
- Estados visuais e acessibilidade.

**Entrega:** interface navegável, sem persistência de conteúdo real.

### Etapa 2 — Coleta pública temporária

- Detectores de vídeo, canal, home, pesquisa, playlist e Shorts.
- Coleta parcial em segundo plano.
- Coleta completa com painel aberto.
- Cache de sessão e atualização inteligente.
- Nenhuma gravação no acervo persistente.

**Entrega:** painel com dados públicos temporários.

### Etapa 3 — Salvamento manual e banco local

- Dexie e migrações.
- Janela Salvar.
- Seleção de entidades e categorias.
- Deduplicação e substituição dos dados atuais.
- Histórico automático de métricas por salvamento.
- Estimativa de espaço e progresso.

**Entrega:** acervo local controlado pelo usuário.

### Etapa 4 — YouTube Data API v3

- Configuração da chave.
- Ações manuais de consulta.
- Paginação, quota e erros.
- Normalização e proveniência.
- Integração com janela Salvar.

**Entrega:** enriquecimento oficial sob solicitação, sem persistência implícita.

### Etapa 5 — Transcrições, comentários e pesquisa ampliada

- Extração temporária quando tecnicamente disponível.
- Seleção de categorias na janela Salvar.
- Persistência apenas após confirmação.
- Limites de volume e tratamento de indisponibilidade.

**Entrega:** conteúdo textual opcional integrado ao acervo.

### Etapa 6 — Analytics OAuth

- Fluxo OAuth e menor conjunto de escopos.
- Seleção do canal autorizado.
- Consultas manuais de Analytics.
- Proteção de tokens e indicação de dados privados.
- Salvamento seletivo.

**Entrega:** métricas privadas do canal autorizado.

### Etapa 7 — Análises, comparações e agente IA

- Ferramentas determinísticas.
- Comparação de vídeos/canais salvos.
- Relatórios e agente multi-etapas.
- Provedores de IA e controle de envio de dados.
- Salvamento explícito de análises.

**Entrega:** camada de inteligência baseada em dados rastreáveis.

### Etapa 8 — Backup, exportação e robustez

- Exportação CSV/JSON.
- Backup criptografado e restauração segura.
- Integridade, histórico e testes de falhas.
- Otimização de desempenho e armazenamento.

**Entrega:** versão preparada para uso prolongado.

## 15. Decisões técnicas ainda pendentes

Estas questões não devem ser resolvidas silenciosamente durante a implementação:

1. Versões mínimas de Chrome e Firefox suportadas.
2. Resultado do protótipo WXT e estratégia final de painel lateral em cada navegador.
3. TTL inicial e tamanho máximo do cache temporário, definidos por benchmark.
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
