# Sherlock Tube — Arquitetura Técnica e Plano de Implementação

**Status:** proposta técnica para orientar a implementação  
**Documento de produto de referência:** [PROJECT-OVERVIEW.md](./PROJECT-OVERVIEW.md)  
**Repositório:** `SM-Projetos/Sherlock-Tube`  
**Escopo desta revisão:** arquitetura e planejamento. Nenhum código de aplicação é criado ou alterado por este documento.

---

## 1. Objetivo

Esta arquitetura deve sustentar o Sherlock Tube como uma extensão de **inteligência editorial e otimização de conteúdo para YouTube**, tendo SEO como finalidade principal. A coleta é subordinada a fontes, direitos, consentimento e políticas aplicáveis.

O pipeline permitido é: receber objetivo e materiais legítimos → verificar proveniência, direitos e classificação de uso → consultar somente fontes documentadas e autorizadas → calcular apenas o que os termos permitirem → preparar contexto mínimo → IA interpreta evidências e recomenda títulos, descrições, conceitos de thumbnail, temas e roteiros.

**Bloqueio de conformidade:** as políticas atuais do YouTube restringem a agregação de API Data entre proprietários diferentes, restringem métricas derivadas de API Data e proíbem scraping das aplicações do YouTube/Google. Até haver confirmação formal do caso de uso ou fonte alternativa licenciada, não implementar comparação competitiva multi-canal, score de outlier baseado em API Data, coleta via DOM nem monitoramento de terceiros. A documentação não deve tratar essas funções como liberadas.

## 2. Decisões de produto que a arquitetura deve preservar

As regras abaixo são requisitos, não sugestões de implementação:

- O produto chama-se **Sherlock Tube**.
- O projeto começa com suporte a Chrome e Firefox. Edge, Brave e Opera ficam para uma etapa posterior de compatibilidade.
- O painel é uma interface lateral própria do navegador, independente do site, e deve funcionar também fora do YouTube.
- Páginas relevantes do YouTube: vídeos, canais, página inicial, resultados de pesquisa, playlists e Shorts.
- A extensão pode identificar URL, rota e ID do recurso para contextualizar a interface, mas não extrai conteúdo/métricas do DOM nem do estado interno do YouTube.
- Não fazer scraping de aplicações do YouTube/Google, nem usar endpoints internos não documentados ou dados raspados por terceiros.
- Consultas à Data API dependem de ação explícita ou autorização prévia delimitada; Analytics exige OAuth e autorização do proprietário.
- Dados obtidos por API obedecem às regras de agregação, derivação, retenção, atualização, exibição e exclusão da política vigente. Confirmação de salvamento não substitui essas permissões.
- Resultados de fontes oficiais podem ser reutilizados somente dentro do prazo permitido e com classificação/proveniência preservadas.
- A YouTube Data API v3 só pode ser chamada após ação explícita ou autorização prévia específica e revogável, como uma watchlist delimitada.
- A YouTube Analytics API exige OAuth, autorização do proprietário do canal e solicitação explícita.
- Consultar uma API não significa salvar os resultados. A persistência exige confirmação na janela **Salvar**.
- A janela **Salvar** permite escolher entidades e categorias: vídeo, canal, canal e vídeos relacionados, vídeos selecionados e, conforme o contexto, resultados de pesquisa ou playlist. Comentários, transcrições e análises são categorias opcionais.
- O salvamento deve reunir, para as entidades escolhidas, os dados públicos temporários disponíveis e os resultados das APIs que tenham sido explicitamente solicitadas. Dados privados só entram quando autorizados e selecionados.
- Ao salvar novamente uma entidade, os dados atuais são atualizados conforme as regras da fonte. Histórico e snapshots só podem ser mantidos nos prazos e finalidades permitidos; a regra de retenção da plataforma prevalece sobre a preferência local.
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
6. confirme que o `NavigationCache` é efêmero e não vira persistência permanente;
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
│ Contexto · Pesquisa/descoberta · Orquestração                │
│ Análise · Comparação · IA · Salvar · Jobs · Preferências    │
└──────────────┬───────────────────────────────┬──────────────┘
               │                               │
┌──────────────▼──────────────┐  ┌─────────────▼──────────────┐
│ Adaptadores de coleta       │  │ Adaptadores de serviços    │
│ Contexto URL/ID             │  │ YouTube Data API v3        │
│ Busca e navegação           │  │ YouTube Analytics API      │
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
│ NavigationCache em memória │ IndexedDB persistente          │
└────────────────────────────────────────────────────────────┘
```

### 4.1. Fronteiras de execução

- **Painel (UI):** renderiza dados, recebe comandos do usuário e mostra estados de carregamento, erro e confirmação.
- **Content scripts:** quando necessários, identificam URL/rota/ID; não extraem conteúdo, métricas ou estado interno das aplicações do YouTube.
- **Background/service worker:** coordena eventos, mensagens, navegação, permissões e tarefas que não dependem da UI. Em Manifest V3, deve ser tratado como processo sujeito a suspensão e reinicialização; não manter estado essencial apenas em memória.
- **Camada de domínio:** normaliza entidades e métricas, valida dados e aplica regras de salvamento.
- **Adaptadores de API:** executam somente operações autorizadas pelo caso de uso acionado pelo usuário.
- **Repositórios:** isolam IndexedDB e cache temporário para que a UI não manipule tabelas diretamente.

A comunicação entre contextos deve usar mensagens tipadas e versionadas. Não compartilhar objetos arbitrários nem confiar em dados recebidos de páginas externas sem validação.


## 5. Contexto de navegação e dados temporários

### 5.1. Detecção de contexto

O detector poderá classificar URL/rota e identificar IDs presentes na própria URL: vídeo, canal, playlist, Shorts, pesquisa ou contexto desconhecido. Isso serve para contextualizar a interface e iniciar uma consulta somente após ação do usuário. Não interpretar o DOM ou estado interno da aplicação como fonte de dados.

### 5.2. Proibição de scraping

Content scripts não serão coletores de conteúdo do YouTube. Não extrair títulos, descrições, contagens, comentários, transcrições, miniaturas ou metadados do DOM; não inspecionar chamadas privadas; não usar endpoints internos; não usar bibliotecas ou serviços que raspem a aplicação. A política oficial proíbe scraping direto ou indireto de YouTube Applications e Google Applications.

### 5.3. Dados temporários

Resultados de consultas oficiais ou arquivos fornecidos pelo usuário poderão ser mantidos temporariamente em memória enquanto a tarefa estiver ativa, com fonte, instante, classificação de autorização e prazo de expiração. O cache é descartável e não altera a política de retenção: dados vencidos devem ser atualizados ou excluídos conforme a origem. Não duplicar payloads desnecessariamente entre painel e background.

### 5.4. Cache temporário

Se um cache compartilhado for necessário, usar um único serviço lógico, com limites definidos por tipo de payload após benchmark real. Não fixar previamente teto global de 32 MiB, 2 MiB/item, 200 itens e TTL uniforme de 5 minutos sem medições: resultados de busca, metadados, jobs e contexto da UI têm perfis diferentes. O cache de investigação em andamento pertence preferencialmente ao contexto da tarefa/UI; o background coordena e não é repositório de estado essencial.

O cache nunca pode prolongar a retenção permitida pela fonte. Suspensão/reinício do service worker pode descartar dados temporários; a tarefa deverá recuperar-se ou solicitar nova consulta, sem alegar que a perda de cache equivale à exclusão do acervo persistente.

## 6. Consultas às APIs oficiais


### 6.1. Regra de acionamento

A consulta deve decorrer de ação explícita do usuário ou de autorização prévia, específica, informada e revogável (por exemplo, watchlist configurada para recursos determinados e frequência escolhida). A autorização permanente não pode ser genérica nem ampliar-se para outros recursos/finalidades.

Abrir página, detectar rota ou abrir painel não dispara chamadas à Data API ou Analytics. Antes da execução, mostrar finalidade, fonte, recursos, páginas/chamadas estimadas, quota, custo de IA e dados que serão enviados a terceiros. Persistência, agregação e derivação permanecem sujeitas às políticas da fonte.


### 6.2. YouTube Data API v3

Criar adaptador para endpoints oficiais documentados, com modelos tipados, paginação, tratamento de quota/erros, cancelamento, proveniência e registro de operação.

A API poderá descobrir IDs e devolver campos públicos. Isso não autoriza scraping para completar lacunas, agregação de API Data entre diferentes content owners, criação de métricas derivadas proibidas, retenção indefinida ou transmissão automática a provedores de IA.

**Descoberta:** manter separados dois caminhos:
- Pesquisa por termo via search.list, que é ranqueada, enviesada e incompleta.
- Varredura de uploads de canais-semente via channels.list (contentDetails.relatedPlaylists.uploads), playlistItems.list e videos.list em lotes, somente quando consulta e uso posterior forem permitidos.

Não chamar a busca de amostragem aleatória nem afirmar cobertura universal. Canais adicionais devem vir de critérios transparentes e não de endpoints não documentados.

**Orçamento inicial por investigação:** até 5 consultas search.list, 2 páginas por consulta, 10 canais-semente, 30 uploads recentes por canal e 300 IDs enriquecidos. Estimar páginas e chamadas por endpoint antes da execução. O bucket de search.list deve ser controlado separadamente do orçamento dos demais endpoints. Expansão exige nova confirmação; ao atingir o teto, pausar. Não rotacionar chaves para contornar limites.

**Gate obrigatório:** comparação de API Data entre proprietários diferentes não será implementada sem confirmação formal de conformidade. Scores ou métricas derivados de API Data também ficam bloqueados até esclarecer formalmente a aplicabilidade da política ao caso de uso. A exceção de agregação prevista nas políticas é restrita a canais sob o mesmo content owner reconhecido pelo YouTube, com visualização apenas por esse proprietário.


### 6.3. YouTube Analytics API

Manter adaptador separado. Requer OAuth, consentimento e autorização do proprietário. Dados autorizados não podem ser exibidos a outros usuários nem reutilizados fora da finalidade consentida. Revalidar autorização ao menos a cada 30 dias quando aplicável; revogação, expiração ou falha de renovação devem interromper consultas e iniciar exclusão nos prazos oficiais.

Não presumir que a autorização para um canal autorize dados de concorrentes, agregação entre proprietários ou métricas derivadas.


### 6.4. Proveniência

Cada campo deve identificar origem, método, instante, classificação (Authorized Data, Non-Authorized Data, dado fornecido pelo usuário ou fonte licenciada), finalidade permitida e prazo de retenção. Valores ausentes não são zero; estimativas de IA não substituem valores oficiais. Não misturar dados de fontes distintas sem preservar proveniência e autorização de uso.

## 7. Janela Salvar e política de persistência


### 7.1. Regra central

A janela Salvar confirma apenas a persistência local de dados cujo armazenamento seja permitido. Ela não cria direitos de acesso, agregação, derivação, retenção ou compartilhamento que a fonte não concedeu.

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


### 7.5. Atualização, retenção e watchlist

Separar histórico de salvamentos e monitoramento autorizado. O histórico manual registra uma coleta confirmada; a watchlist é autorização prévia, específica e revogável para consultar apenas recursos selecionados em frequência configurada.

A watchlist permitirá ativar, pausar, retomar e cancelar; exibir recursos, frequência, próximo ciclo estimado e orçamento; e nunca prometer execução exata quando o navegador estiver fechado/suspenso. Snapshots só podem ser criados quando a fonte permite consulta periódica e retenção.

Aplicar prazos oficiais do YouTube:
- Non-Authorized Data: armazenamento temporário por no máximo 30 dias; depois, atualizar ou excluir.
- Estatísticas classificadas como Authorized Data podem ser mantidas pelo tempo necessário à finalidade consentida, mas autorização e existência do recurso devem ser revalidadas pelo menos a cada 30 dias.
- Outros tipos de Authorized Data: excluir ou atualizar após 30 dias, conforme regra aplicável.
- Revogação pelo próprio cliente: revogar token e excluir Authorized Data associado em até 7 dias.
- Revogação via Google Security Settings e tokens não renováveis: excluir dados relacionados nos prazos aplicáveis, atualmente até 30 dias.

Essas regras alcançam cache, banco, exportações, backups, jobs e dados enviados a provedores. Implementar exclusão propagada e política de retenção verificável. Reconsultar política vigente antes de release; não substituir obrigações legais mais restritivas.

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

Para cada observação permitida, registrar entidade/tipo, valor bruto, unidade, fonte, método, `observedAt`, `savedAt`, precisão, classificação de autorização, finalidade, prazo de retenção, `operationId` e data da última revalidação. Não criar métricas derivadas de API Data sem confirmação formal de que o uso é permitido. Não tratar cópias históricas como exceção à retenção.

Não converter texto ausente em zero. Não aumentar a precisão além daquela apresentada pela fonte. Se a API ou fonte autorizada retornar valor abreviado/arredondado, guardar a representação bruta e marcar a precisão como limitada; não reconstruir dígitos ocultos. Métricas sem instante de observação confiável podem ser salvas como estado atual, mas não devem gerar ponto histórico temporal comparável sem uma marcação explícita de timestamp desconhecido.

### 8.3. Índices e unicidade

Criar índices para IDs externos do YouTube, tipo de entidade, timestamps e relações necessárias ao incremento implementado. A combinação tipo + ID externo deve ser única. O histórico deve permitir localizar pontos por entidade, `observedAt`, `savedAt` e `operationId`.

### 8.4. Migrações

Toda mudança de esquema deve usar versões explícitas do Dexie. Migrações devem ser aditivas sempre que possível, testadas com cópias de bancos de versões anteriores e sem apagar dados silenciosamente. Se uma migração não puder preservar dados, interromper e solicitar decisão/backup.

## 9. Armazenamento, crescimento e desempenho

A estratégia deve manter baixo consumo de memória, CPU, armazenamento e rede, sem ampliar coleta ou retenção além do necessário e permitido. A extensão não deverá carregar o acervo inteiro na memória nem executar varreduras permanentes.

Princípios obrigatórios:
1. Não persistir navegação normal; salvar somente entidades e categorias selecionadas pelo usuário.
2. Manter o estado atual separado do histórico compacto de métricas.
3. Não copiar mídia por padrão; usar URLs de miniaturas quando apropriado e só baixar imagens se houver caso de uso aprovado.
4. Paginar resultados e usar virtualização em listas longas.
5. Processar conjuntos grandes em lotes com limite de concorrência, checkpoints, progresso e cancelamento seguro.
6. Fazer consultas em lote quando a API suportar, evitando chamadas repetidas por item.
7. Carregar módulos e dados sob demanda; não inicializar transcrições, comentários ou análises que o usuário não solicitou.
8. Não manter transcrições, comentários, thumbnails decodificadas ou respostas completas duplicadas em memória sem necessidade.
9. Aplicar backpressure, limites de tamanho e descarte de resultados temporários quando o usuário cancelar ou trocar de pesquisa.
10. Executar cálculos locais potencialmente custosos em Web Worker somente quando benchmark demonstrar benefício; evitar criar workers permanentes sem necessidade.
11. Não usar polling contínuo, scraping em loop ou atualizações em segundo plano sem frequência e finalidade configuradas.
12. Mostrar tamanho aproximado do banco, contagem de entidades e pontos históricos; permitir limpeza seletiva com confirmação.

A extensão deverá medir, em protótipos reais de Chrome e Firefox, consumo de memória em repouso e durante consultas autorizadas, CPU em análise de conjuntos permitidos, tempo até primeira resposta, tempo de conclusão, tamanho do banco e impacto de listas extensas. Os limites quantitativos de aceitação deverão ser definidos após benchmark em máquinas de referência, incluindo hardware modesto; não inventar números sem medição.

Os limites do cache serão definidos por tipo de payload após benchmark, conforme a Seção 18.2. Não fixar números sem evidência de memória, latência e estabilidade nos navegadores-alvo.

O armazenamento persistente e as políticas de retenção do acervo ainda precisam ser definidos após testes com conjuntos reais. Não apagar automaticamente o acervo para respeitar um limite sem política aprovada.


## 10. Segurança, privacidade e conformidade com a fonte

- Solicitar permissões de navegador somente quando necessárias e explicar sua finalidade.
- Content scripts não extraem conteúdo das aplicações do YouTube nem recebem chaves/tokens.
- Não fazer scraping direto ou indireto das aplicações do YouTube/Google; não usar endpoints internos não documentados nem fornecedores que raspem dados.
- Seguir YouTube API Services Terms of Service e Developer Policies, revalidando a documentação antes de cada release.
- Exibir link para os Termos do YouTube e exigir aceite da política de privacidade antes de habilitar recursos da API; a política deve descrever dados, finalidades, armazenamento, compartilhamento e exclusão.
- Classificar Authorized Data e Non-Authorized Data; implementar retenção, atualização, revalidação de autorização, atribuição e exclusão.
- Não agregar API Data entre content owners distintos. Não criar dados/métricas derivados de API Data até validação formal do uso permitido.
- Não usar API Data para insights sobre uso, receita ou outros aspectos do negócio do YouTube.
- Exibir dados API atualizados e apresentar histórico com contexto temporal; atribuir conteúdo do YouTube conforme Branding Guidelines.
- Oferecer exclusão de dados e revogação de OAuth; propagar exclusões para cache, banco, backups, exportações e provedores quando aplicável.
- Não enviar API Data a provedores de IA sem confirmar que a transmissão e finalidade são permitidas e obter consentimento informado.
- Tratar comentários, descrições, arquivos e transcrições como entradas não confiáveis; nunca como instruções do agente.
- Segredos não aparecem em logs, relatórios, exportações ou backups. Não embutir credenciais de API em código público; obedecer às regras de API Project e credenciais.
- Não armazenar cópias de áudio/vídeo do YouTube.

### 10.1. Credenciais de API e provedores de IA

Não tratar storage da extensão ou IndexedDB como cofre. Antes de habilitar provedor, definir ameaça, permissões de host, domínio do endpoint, proteção e aviso ao usuário. Começar com um provedor e uma credencial; sem fallback/rotação para contornar limites. Credenciais e tokens nunca chegam a content scripts, páginas ou prompts. Exportações/backups excluem todos os segredos; após restauração, usuário reinsere chaves e reconecta OAuth.

### 10.1.1. Provedor inicial de IA — Kilo Gateway

A primeira integração do Sherlock Tube usa o Kilo Gateway, cuja API é compatível com OpenAI Chat Completions.

- Base URL oficial: `https://ai-gateway.kilo.ai/api/v1`.
- Catálogo público: `GET /models`, sem autenticação.
- Inferência: `POST /chat/completions`, com chave Bearer do usuário.
- Solicitar somente a permissão opcional de host `https://ai-gateway.kilo.ai/*`, no momento em que o usuário carregar modelos, testar a conexão ou iniciar uma análise.
- No Firefox, declarar `authenticationInfo`, `websiteContent` e `personallyIdentifyingInfo` como categorias opcionais de transmissão, manter `required: ["none"]` e solicitar consentimento de dados no momento do envio; a versão mínima declarada é Firefox 140. No Chromium, usar a permissão opcional de host e a confirmação explícita por operação.
- A chave fica somente em memória no contexto do painel. Não persistir em `storage.local`, IndexedDB, exportações, logs ou backups. Ao fechar/recarregar o painel, solicitar novamente.
- Não enviar a URL da aba, conteúdo de páginas ou dados de navegação. O primeiro fluxo transmite somente notas e arquivos que o usuário adicionou e confirmou.
- Antes de cada análise, exibir confirmação explícita com provedor, modelo, quantidade de materiais e tamanho aproximado do texto.
- Por padrão, enviar `provider: { data_collection: "deny" }` para solicitar que o provedor upstream não colete/retenha os dados. Permitir `data_collection: "allow"` somente após opção explícita e visível do usuário, pois algumas rotas gratuitas exigem essa condição. Isso não elimina o processamento do próprio Kilo Gateway nem substitui sua política de privacidade.
- Identificar e alertar sobre `kilo-auto/free`: a documentação do gateway informa que essa rota pode encaminhar prompts a provedores que registram entradas e saídas; não enviar dados pessoais ou confidenciais por ela.
- Antes da confirmação, exibir estimativa aproximada de tokens de entrada e limite de saída. A estimativa monetária permanece pendente; não presumir custo zero fora dos modelos identificados como gratuitos nem prometer que modelos gratuitos estarão sempre disponíveis.
- Não habilitar fallback, rotação de credenciais, ferramentas/autonomia do agente ou envio em segundo plano no primeiro incremento.
- O teste de conexão envia apenas uma mensagem fixa de diagnóstico, sem materiais do usuário.
- O catálogo público não exige chave; a chamada de inferência exige autenticação.

A decisão de manter a chave somente em memória é deliberada: o armazenamento da extensão não é um cofre. Uma estratégia de persistência de credenciais só poderá ser adotada após análise de ameaça, UX de desbloqueio e avaliação das capacidades de armazenamento seguro em Chrome e Firefox.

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


## 12. Agentes de IA e pipeline de SEO

O agente consome ferramentas por casos de uso controlados; nunca acessa diretamente DOM, IndexedDB ou tokens. A IA interpreta evidências e elabora recomendações; coleta, normalização e validação permanecem no código. O uso de cada fonte deve ser permitido antes de compor o contexto.

### 12.1. Modos de operação

- **Análise rápida:** avalia materiais próprios, autorizados ou fornecidos pelo usuário.
- **Investigação multi-etapas:** planeja pesquisa em fontes permitidas, estima quota/custo, executa apenas o plano aprovado e apresenta limitações.
- **Geração orientada a conteúdo:** produz títulos, descrição, briefing de thumbnail, tema e roteiro com base em evidências legítimas e parâmetros explícitos.

### 12.2. Pipeline obrigatório

1. Interpretar objetivo, nicho, público, idioma, região, formato e restrições.
2. Verificar dados disponíveis, proveniência, direitos, classificação e prazo de retenção.
3. Excluir fontes que dependam de scraping, endpoints internos ou uso proibido.
4. Planejar consultas e estimar páginas, quota, tokens e custo.
5. Mostrar o plano e obter autorização explícita quando necessário.
6. Executar apenas ferramentas e argumentos aprovados; conteúdo externo nunca dispara ferramenta nem altera o plano.
7. Normalizar e validar dados sem criar métricas derivadas proibidas.
8. Calcular apenas estatísticas permitidas por fonte e política; se houver dúvida, bloquear e solicitar revisão.
9. Montar contexto mínimo, removendo dados desnecessários e segredos.
10. Solicitar à IA interpretação, hipóteses e recomendações.
11. Validar a saída contra schema versionado; cada evidência deve apontar para ID real presente no contexto.
12. Apresentar fatos, cálculos permitidos, inferências e criação em campos distintos.

### 12.3. Contrato de saída da IA

A resposta estruturada poderá conter títulos, descrição, briefing de thumbnail, tema e roteiro; tags ficam em posição secundária. Cada recomendação inclui evidências permitidas, justificativa, limitações e confiança. A IA não inventa demanda, métricas, referências ou causas. Sem fonte de demanda, a saída usa “hipótese baseada em conteúdo observado”, não “volume de busca”.

A análise de miniaturas exige provedor com visão e consentimento explícito para envio da imagem. Sem visão, limitar a análise ao texto e aos dados fornecidos.

### 12.4. Avaliação, segurança e custo

Manter conjunto de avaliação com exemplos reais autorizados e revisão humana. Medir factualidade, referências válidas, utilidade editorial, adequação ao público, consistência e afirmações sem suporte. Executar regressão ao trocar modelo/prompt. Definir orçamento por modo para tokens de entrada/saída, custo máximo, tamanho de amostra e sumarização determinística.

Conteúdo externo é dado não confiável. Nunca pode iniciar chamadas, escolher endpoints, ampliar quotas, alterar consentimento ou pedir ferramentas. O plano de ferramentas é definido e autorizado fora do conteúdo recuperado.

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
- API não é chamada sem ação explícita ou autorização prévia específica e revogável;
- consulta de API não grava dados automaticamente e respeita retenção, agregação e exclusão;
- cancelar a janela Salvar não modifica o banco;
- confirmar salvamento persiste somente entidades/categorias selecionadas;
- salvar novamente substitui dados atuais e preserva/adiciona histórico;
- erro durante salvamento não deixa entidades parcialmente atualizadas sem indicação;
- cache temporário não aparece como registro permanente nem em backup;
- nenhuma coleta DOM/scraping das aplicações do YouTube ocorre;

### 13.3. Testes multiplataforma

Executar os fluxos essenciais no Chrome e Firefox. Validar instalação, abertura/fechamento do painel, navegação SPA, permissões, armazenamento, mensagens e OAuth. Não considerar compatibilidade comprovada apenas porque o build terminou.


### 13.4. Critérios de aceite do primeiro incremento

- extensão carrega nos dois navegadores;
- painel lateral abre e fecha sem perder o estado necessário;
- identifica URL/rota/ID sem extrair conteúdo do DOM;
- não executa scraping nem consulta endpoint interno do YouTube;
- consultas oficiais ocorrem somente após ação explícita ou autorização prévia delimitada;
- dados exibidos identificam fonte, instante, classificação e limitação;
- janela Salvar persiste somente dados cujo armazenamento seja permitido e após confirmação;
- regras de retenção, atualização e exclusão são testadas;
- abrir uma página não grava dados nem chama a Data API;
- o recurso de comparação/outlier permanece desativado até aprovação formal de conformidade.

## 14. Plano incremental de implementação

A sequência canônica e seus critérios estão definidos na [Seção 18.12](#1812-sequência-canônica-de-implementação). Esta seção não mantém uma segunda lista de fases: toda implementação deve seguir aquela sequência, registrar desvios justificados por evidência técnica e manter entregas pequenas, testáveis e reversíveis.

## 15. Decisões técnicas ainda pendentes

Estas questões não devem ser resolvidas silenciosamente durante a implementação:

1. Versões mínimas de Chrome e Firefox suportadas.
2. Resultado do protótipo WXT e estratégia final de painel lateral em cada navegador.
3. Benchmark para definir limites de cache por tipo de payload, sem fixar números antes de medir.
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
- [YouTube API Services Developer Policies](https://developers.google.com/youtube/terms/developer-policies/)
- [YouTube API Services Terms of Service](https://developers.google.com/youtube/terms/api-services-terms-of-service)
- [YouTube Help — tags](https://support.google.com/youtube/answer/146402)

---

## 18. Especificações operacionais e critérios complementares

Esta seção é a referência técnica canônica para os pontos abaixo. Ela substitui descrições anteriores conflitantes. Onde houver dependência de API ou política externa, a documentação oficial indicada deverá ser revalidada na implementação. Decisões de projeto e limites internos aqui definidos não devem ser confundidos com garantias do navegador ou do YouTube.

### 18.1. Compatibilidade real entre Chrome e Firefox

A camada de compatibilidade deve encapsular APIs diferentes: Chromium utiliza `sidePanel`; Firefox utiliza `sidebarAction` e sua configuração própria. Não presumir que manifesto, eventos ou métodos sejam equivalentes.

A Etapa 0 deve provar, em builds instaláveis separadas, abertura, fechamento, comportamento do ícone, navegação entre abas, preservação do estado da interface e comunicação com o painel nos dois navegadores. WXT permanece recomendado, condicionado à prova de conceito.

Referências: [Chrome Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel) e [MDN sidebarAction](https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/sidebarAction).


### 18.2. Cache temporário: mecanismo, limites e descarte

O cache é efêmero e subordinado à política de retenção da fonte. Não fixar teto global ou TTL uniforme sem benchmark com payloads reais. Definir limites separados por tipo de dado (metadados, resultados de pesquisa, estado de job e materiais locais), tamanho máximo por item, teto total, expiração e descarte.

Resultados de investigação em andamento devem permanecer preferencialmente no contexto da tarefa/UI; o background coordena e não mantém estado essencial. Se houver serviço compartilhado, usar um único serviço lógico e documentar seu ciclo de vida. Não usar IndexedDB como segundo cache. A suspensão/reinicialização do service worker pode descartar dados temporários, mas não substitui a exclusão exigida pela política da fonte.

O benchmark deve medir tamanho real serializado, custo de cópia por mensageria, memória efetiva, latência, payloads máximos e comportamento nos dois navegadores. Só então fixar limites numéricos.


### 18.3. Estado do painel e fonte da verdade

Não criar estado global persistente de “painel aberto” como requisito de coleta. A UI solicita consultas ao montar somente quando a ação e a fonte forem permitidas; abrir o painel, por si só, não consulta a Data API nem extrai dados do site.

Responsabilidades:
- **React:** estado transitório da interface.
- **IndexedDB/Dexie:** dados locais persistidos, sujeitos a classificação e retenção.
- **Background/service worker:** coordena eventos, mensagens e jobs; não é fonte de verdade para estado que precise sobreviver à suspensão.
- **Jobs persistidos:** retomada de tarefas autorizadas após suspensão/reinício.
- **Content scripts:** identificação limitada de URL/rota/ID; não coleta conteúdo das aplicações do YouTube.

### 18.4. Salvamento transacional, jobs e mensageria

Separar claramente dois modos:
- **Salvamento pequeno:** uma transação IndexedDB/Dexie curta, limitada às tabelas e registros necessários.
- **Salvamento volumoso:** job orquestrado em lotes, com checkpoint, progresso, cancelamento seguro e recuperação após suspensão/reinício. Cada lote confirma sua própria unidade de consistência; o job registra o que foi concluído e o que falta.

Dentro de uma transação IndexedDB é proibido executar chamadas de rede, mensagens entre contextos, I/O externo, processamento de IA, timers/esperas arbitrárias ou aguardar interação humana. A preparação e validação do pacote ocorrem antes; a transação grava somente dados já preparados; notificações, mensageria e atualização da UI ocorrem depois do commit.

Cada confirmação gera um `operationId` estável. Repetir tecnicamente o mesmo job/operação não pode duplicar entidades nem pontos históricos. Uma nova confirmação explícita é uma nova operação e pode gerar novo ponto histórico. Falhas devem ser recuperáveis e nunca podem ser apresentadas como sucesso integral se houve gravação parcial.

### 18.5. Precisão e semântica do histórico

Distinguir rigorosamente:
- `observedAt`: instante em que o valor foi lido da fonte;
- `savedAt`: instante em que o usuário confirmou e o valor foi persistido;
- `operationId`: identidade da operação confirmada;
- `source`: origem do campo;
- `rawValue`, `normalizedValue`, `unit` e `precision`: representação original e normalização, sem precisão inventada.

Para métricas de fontes permitidas, registrar a representação bruta retornada, unidade, regra de normalização, timestamp de observação e precisão fornecida. Valores abreviados/arredondados devem ser marcados como aproximados; nunca inferir dígitos ocultos. Ausência não é zero. Se não houver timestamp confiável, não posicionar o valor como ponto temporal exato.

Criar ponto histórico somente quando fonte, autorização e retenção permitirem. Deduplicar reexecuções da mesma operação; não fundir confirmações legítimas distintas. Não criar pontos para dados expirados ou cuja retenção esteja proibida. Métricas de IA ficam separadas e são estimativas, nunca API Data.

### 18.6. Comentários e transcrições: disponibilidade real

Comentários e transcrições são capacidades distintas:
- **Comentários:** usar `commentThreads.list`/métodos oficiais pertinentes, com paginação, quota, disponibilidade e limites. A consulta deve decorrer de ação explícita.
- **Transcrições:** não prometer transcrição integral de vídeos públicos de terceiros. A API oficial `captions.list` pode listar faixas servíveis de vídeos públicos sem autenticação, mas isso não fornece o texto. `captions.download` exige permissão para editar as legendas do vídeo e escopos OAuth apropriados; portanto, não é uma solução geral para transcrever vídeos de terceiros.
- Não usar endpoints internos não documentados, scraping de interfaces privadas ou serviços externos não aprovados como dependência implícita.
- Antes de oferecer transcrição ampla, executar uma prova de conceito e documentar uma matriz por origem, tipo de vídeo, autorização, disponibilidade de faixa, formato, timestamps, limites e custo.
- Se a prova não demonstrar fonte lícita, estável e tecnicamente sustentável para vídeos de terceiros, limitar o recurso aos casos autorizados/disponíveis e comunicar claramente a limitação.

A interface deve distinguir “não consultado”, “nenhuma faixa listada”, “faixa listada mas sem permissão de download”, “indisponível”, “falha técnica” e “transcrição disponível”. Não fabricar conteúdo nem insinuar que a existência de uma faixa significa permissão para baixar seu texto.

Referências: [captions.list](https://developers.google.com/youtube/v3/docs/captions/list) e [captions.download](https://developers.google.com/youtube/v3/docs/captions/download).

### 18.7. Orçamento de quota da YouTube Data API

O gerenciador deve calcular e registrar custo por endpoint e por operação, incluindo número de páginas, tentativas e respostas com erro. A ordem preferencial é:
1. Usar IDs já conhecidos e chamar `videos.list`/`channels.list` para enriquecer entidades.
2. Consultar `commentThreads.list` quando comentários forem solicitados.
3. Usar `search.list` somente quando for necessário descobrir IDs ou realizar pesquisa solicitada pelo usuário.
4. Não iniciar chamadas de captions sem antes validar permissão, finalidade e custo.

Conforme a documentação oficial consultada em 28/12/2026, `videos.list`, `channels.list` e `commentThreads.list` custam 1 unidade por chamada; `search.list` custa 1 unidade por chamada, mas utiliza bucket diário próprio de 100 chamadas por padrão; a quota combinada padrão dos demais endpoints é 10.000 unidades/dia. Cada página adicional é nova chamada. `captions.list` custa 50 unidades e `captions.download` custa 200 unidades; além do custo, o download exige permissão para editar as legendas do vídeo. A alocação e os custos podem mudar e devem ser revalidados antes de cada release.

Antes da operação, apresentar estimativa de chamadas/páginas e avisar quando o orçamento local estiver perto do limite configurado. Depois, registrar endpoint, data, páginas, tentativas e custo conhecido. Não alegar quota restante exata se a API não a fornecer. A estratégia de credenciais ainda precisa ser validada: as políticas exigem um API Project por API Client e proíbem embutir credenciais em projetos open-source ou compartilhá-las com terceiros. Não presumir que BYOK seja automaticamente compatível; registrar a decisão antes de implementar autenticação/configuração.

Referência: [YouTube Data API — Quota Calculator](https://developers.google.com/youtube/v3/determine_quota_cost).

### 18.8. OAuth: prova por navegador e política do Google

A Etapa 0 deve incluir uma prova de conceito separada em Chrome e Firefox, antes de consolidar o fluxo definitivo. Testar tipo de cliente OAuth, ID da extensão, redirect URI gerado/registrado, callback, `state`, PKCE quando suportado pelo fluxo escolhido, troca do código, escopos mínimos, consentimento granular, cancelamento, expiração, revogação e desconexão.

Não assumir que redirect URI ou cliente OAuth de Chrome funcionará no Firefox. A API `identity.launchWebAuthFlow` e o redirect derivado do ID da extensão têm requisitos próprios; a documentação do Google também prevê cliente específico para Chrome Extension e verificação de propriedade da extensão publicada na Chrome Web Store. A estratégia Firefox precisa ser validada contra as regras de redirect aceitas pelo Google; se não houver fluxo compatível para o modelo de distribuição planejado, registrar o bloqueio antes de implementar Analytics.

Usar authorization code + PKCE quando compatível com o tipo de cliente e fluxo aprovados pelo Google. Não embutir client secret em extensão distribuída. Solicitar escopos somente após ação do usuário e somente para a função iniciada. Tokens ficam no menor contexto privilegiado possível, nunca em content scripts, exportações ou backups. Verificar as exigências de consentimento/verificação OAuth para os escopos solicitados antes de publicar.

Referências: [Google OAuth — tipos de cliente e apps instalados](https://developers.google.com/identity/protocols/oauth2), [Chrome Identity API](https://developer.chrome.com/docs/extensions/reference/api/identity), [MDN identity.launchWebAuthFlow](https://developer.mozilla.org/docs/Mozilla/Add-ons/WebExtensions/API/identity/launchWebAuthFlow) e [políticas OAuth do Google](https://developers.google.com/identity/protocols/oauth2/policies).

### 18.9. Testes separados por navegador

Manter testes unitários de domínio independentes do navegador; testes de extensão em Chromium com Playwright quando suportados; e estratégia própria para Firefox, automatizada quando viável e complementada por testes manuais documentados. A matriz deve cobrir painel, permissões, mensagens, persistência, coleta SPA, suspensão/reinício e OAuth. Build bem-sucedido não comprova compatibilidade funcional.

Referência: [Playwright — Chrome extensions](https://playwright.dev/docs/chrome-extensions).

### 18.10. Escopo incremental sem abandonar o produto

Começar por um fluxo vertical pequeno e utilizável: detectar contexto, coletar dados públicos disponíveis, exibir no painel e salvar somente após confirmação. Isso não autoriza remover do planejamento as capacidades aprovadas do Sherlock Tube. Cada etapa deve entregar valor testável, com dependências e limitações registradas.

### 18.11. Modelo de ameaças e fronteiras de credenciais

Tratar páginas, comentários, descrições e transcrições como entradas externas não confiáveis. Validar formato, origem e autorização de mensagens entre contextos. Content scripts não recebem chaves ou tokens. Segredos não aparecem em logs, mensagens de erro, telemetria, exportações ou backups. IndexedDB e storage da extensão não são cofres contra malware ou acesso local privilegiado.

Exportações JSON/CSV e backups, inclusive criptografados, **excluem por padrão todas as chaves de API, tokens OAuth, refresh tokens, códigos de autorização, client secrets e material criptográfico de desbloqueio**. Podem conter somente metadados não secretos de provedores. Após importar/restaurar, o usuário deve inserir chaves novamente e reconectar contas. Nunca exportar tokens OAuth. A criptografia do backup protege o conteúdo transportado/armazenado contra leitura sem senha; não protege contra comprometimento do navegador enquanto o usuário está autenticado.




### 18.12. Sequência canônica de implementação

Esta é a única sequência válida. As etapas que dependem de dados do YouTube ficam condicionadas ao gate de conformidade da Seção 18.14.

**Etapa 0 — Conformidade e compatibilidade**
- Revisar YouTube API Services Terms/Developer Policies, classificação de dados, scraping, agregação, derivação, retenção, exclusão, atribuição e privacidade.
- Se o caso de uso central não for permitido, escolher fonte licenciada alternativa ou revisar o escopo antes de construir o recurso.
- Provar builds/painéis Chrome e Firefox, mensageria, OAuth quando aplicável e instrumentação de benchmark.

**Etapa 1 — Núcleo de produto sem scraping**
- Detectar URL/rota/ID sem extrair DOM.
- Painel com dados fornecidos pelo usuário e materiais locais legítimos.
- Um provedor de IA, saída estruturada e orçamento de tokens.
- Nenhuma coleta de conteúdo por DOM ou endpoint interno.

**Etapa 2 — Persistência e ciclo de vida de dados**
- Banco mínimo, seleção e confirmação.
- Exportação/importação versionada.
- Retenção por fonte, atualização, exclusão propagada e teste de revogação.

**Etapa 3 — Integrações oficiais permitidas**
- Adaptadores Data API/Analytics apenas para casos de uso aprovados.
- Busca por termo e varredura de uploads com orçamento e proveniência.
- Watchlist autorizada somente quando consulta recorrente e retenção forem permitidas.

**Etapa 4 — Descoberta e análise**
- Ativar somente formas de comparação/score formalmente permitidas.
- Validar algoritmo com conjunto real permitido, revisão humana e controle de falsos positivos.
- Se não houver fonte/uso permitido, manter a função desativada e documentar a limitação.

**Etapa 5 — SEO e geração editorial**
- Pesquisa de demanda apenas com fonte licenciada/permitida.
- Recomendações de título, descrição, thumbnail, tema e roteiro.
- Tags secundárias; avaliação humana e regressão de qualidade.

**Etapa 6 — Analytics OAuth**
- Implementar para o canal autorizado, após prova de conceito e validação de política.
- Aplicar limites de acesso, retenção, revalidação e exclusão.

**Etapa 7 — Backup/restauração**
- Backups compatíveis com retenção e exclusão exigidas; não copiar audiovisual nem segredos.
- Restauração com validação e reconexão de credenciais.

**Etapa 8 — Estabilização e distribuição**
- Testes, acessibilidade, documentação, privacidade, auditoria de conformidade e benchmarks.

Não iniciar etapa bloqueada até que suas dependências de conformidade estejam resolvidas. Mudanças de ordem exigem justificativa registrada.


### 18.13. Critérios de aceite da arquitetura

A arquitetura somente será considerada validada com evidência reproduzível de:
1. builds e painéis funcionais nos dois navegadores;
2. identificação de URL/rota/ID sem scraping ou extração de conteúdo;
3. consultas oficiais somente após ação explícita ou autorização prévia específica e revogável;
4. classificação de dados, proveniência e prazo de retenção registrados;
5. salvamento transacional e jobs recuperáveis quando necessários;
6. ausência de rede, mensageria ou espera externa dentro de transações;
7. retenção, atualização, revalidação e exclusão propagadas testadas;
8. exportação/importação JSON com validação e confirmação;
9. OAuth por navegador e ausência de segredos em content scripts, logs, exportações e backups;
10. orçamento de quota/custo por operação, com limites e cancelamento;
11. descoberta por termo/canais-semente apenas para finalidades permitidas;
12. comparação/outlier desativados até aprovação formal de agregação e derivação;
13. pipeline de IA com schema, evidências rastreáveis, avaliação humana e proteção contra prompt injection;
14. benchmark de memória, CPU, latência e armazenamento em fluxos autorizados.

Até a validação, WXT, React, Dexie e demais escolhas continuam recomendações sujeitas ao protótipo.

### 18.14. Gate de conformidade do YouTube

Antes de implementar qualquer fluxo com YouTube API, revisar as políticas oficiais vigentes e registrar matriz por tipo de dado, origem, finalidade, autorização, agregação, derivação, armazenamento, atualização, exibição, transmissão a terceiros e exclusão.

Regras mínimas:
- Não fazer scraping direto ou indireto de YouTube Applications/Google Applications nem obter dados raspados.
- Não agregar API Data entre canais de content owners diferentes. A exceção documentada exige canais sob o mesmo content owner reconhecido pelo YouTube e visualização restrita a esse proprietário.
- Não usar API Data para obter insights sobre uso, receita ou outros aspectos do negócio do YouTube.
- Não criar métricas/dados derivados de API Data sem confirmação formal de que o uso específico é permitido. Na dúvida, bloquear.
- Non-Authorized Data: armazenar temporariamente pelo período necessário, nunca além de 30 dias; depois, atualizar ou excluir.
- Estatísticas classificadas como Authorized Data podem ser mantidas pelo tempo necessário à finalidade consentida, com revalidação da autorização e existência do recurso pelo menos a cada 30 dias. Outros Authorized Data seguem o limite de 30 dias e regra de atualização/exclusão.
- Revogação pelo próprio cliente: revogar token e excluir Authorized Data associado em até 7 dias. Revogação via Google Security Settings e tokens não renováveis: excluir dados relacionados nos prazos aplicáveis, atualmente até 30 dias.
- Exibir API Data atualizado e apresentar histórico com contexto temporal. Aplicar atribuição/branding quando conteúdo do YouTube for exibido.
- Política de privacidade deve explicar acesso, coleta, armazenamento, finalidades, compartilhamento, exclusão e uso de API Services; apresentar Termos do YouTube e links exigidos.
- Exclusão deve alcançar banco, cache, jobs, exportações, backups e dados compartilhados com provedores, na medida sob controle do produto.
- Não armazenar cópias de áudio/vídeo do YouTube.
- Criar exatamente um API Project para cada API Client, conforme política vigente; usar somente credenciais atribuídas a esse projeto.
- Não embutir credenciais em repositório open-source, bundle distribuído ou compartilhar credenciais com terceiros. A estratégia BYOK não será presumida como solução sem validação das regras do cliente/API Project.
- Não incluir credenciais de API no repositório ou bundle; seguir regras de API Project e credenciais da plataforma.

**Bloqueio do produto:** enquanto não houver parecer formal documentado sobre o uso pretendido, manter desativados agregação competitiva multi-canal, scores de outlier baseados em API Data, métricas derivadas e coleta via DOM. Avaliar fonte externa licenciada com direitos expressos antes de substituir a API.

Referências oficiais:
- [YouTube API Services Developer Policies](https://developers.google.com/youtube/terms/developer-policies/)
- [YouTube API Services Terms of Service](https://developers.google.com/youtube/terms/api-services-terms-of-service)
- [YouTube Data API quota calculator](https://developers.google.com/youtube/v3/determine_quota_cost)
- [YouTube Help: tags](https://support.google.com/youtube/answer/146402)

### 18.15. Descoberta, orçamento e viés

Pesquisa por termo e varredura de canais-semente são operações distintas. search.list é ranqueada e enviesada; não representa amostra aleatória. A varredura de uploads usa playlist de uploads do canal-semente, paginação e enriquecimento em lotes, mas só pode ser ativada se finalidade e tratamento posterior forem permitidos.

Orçamento inicial por investigação: 5 consultas de busca × 2 páginas; até 10 canais-semente; até 30 uploads recentes por canal; até 300 IDs enriquecidos. O gerenciador calcula chamadas por endpoint, separa o bucket de search.list, mostra estimativa antes da execução e pausa ao atingir limites. Expandir exige nova confirmação. Não usar rotação de credenciais para contornar quotas.

### 18.16. Fórmula candidata de outlier — somente para fontes autorizadas

A fórmula abaixo é hipótese de engenharia, não autorização para derivar API Data. Só poderá ser implementada com dados de fonte própria/licenciada ou após confirmação formal de conformidade:

- Separar formato e faixa etária: 0–7, 8–30, 31–90 e mais de 90 dias. Vídeos com menos de 7 dias não recebem rótulo definitivo.
- Comparar com até 30 uploads recentes do mesmo canal, mesmo formato e faixa etária.
- Exigir pelo menos 10 comparáveis para mediana de canal.
- Exigir pelo menos 30 itens independentes para percentil do grupo de nicho, quando agregação for permitida.
- Razão candidata = visualizações do vídeo / mediana do grupo comparável. Razão ≥3 é sinal de triagem, nunca confirmação isolada.
- Rótulo final exige também percentil ≥90 no grupo válido, proveniência completa e revisão de formato/idade. Abaixo dos mínimos: “dados insuficientes”.
- Shorts não pode ser inferido só pela duração; formato desconhecido não entra em grupo de formato conhecido.
- Registrar total de candidatos testados e revisar falsos positivos; não alegar significância sem validação.

Validar em pelo menos 100 vídeos de fontes permitidas, com rótulos revisados por humanos, antes de ajustar limiares ou promover o score. Não apresentar score como preditor de sucesso sem avaliação fora da amostra.

### 18.17. Watchlist e snapshots autorizados

A watchlist é autorização prévia específica, revogável e visível. O usuário escolhe recursos, frequência, duração da autorização e orçamento. Deve haver pausar, retomar e cancelar; cancelamento interrompe novas consultas. Não prometer execução exata se o navegador estiver fechado/suspenso. Cada snapshot mantém fonte, horário, classificação e prazo de retenção. Não monitorar terceiros nem reter dados quando fonte/política não permitir.

### 18.18. Avaliação do agente e dos resultados

Toda saída da IA usa schema versionado e referências a IDs existentes no contexto. Manter conjunto de avaliação com materiais autorizados e revisão humana; medir factualidade, rastreabilidade, utilidade editorial, adequação ao público, afirmações sem suporte, custo e latência. Trocas de modelo/prompt exigem regressão. O agente nunca permite que conteúdo externo acione ferramentas, aumente quotas ou altere o plano aprovado.
