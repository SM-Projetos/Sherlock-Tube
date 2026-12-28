# Sherlock Tube — Visão geral e especificação do produto

> **Status:** planejamento e especificação inicial; não representa funcionalidades já implementadas.  
> **Natureza:** projeto open-source.  
> **Objetivo principal:** otimização estratégica de SEO e desempenho de conteúdo no YouTube, apoiada por descoberta de oportunidades, coleta e análise de dados e inteligência artificial.

## Documentos de referência

- [Arquitetura técnica e plano de implementação](./TECHNICAL-ARCHITECTURE.md) — proposta de stack, camadas, fluxos de coleta e salvamento, modelo de dados, segurança, testes e etapas de desenvolvimento.
- Este documento define os requisitos e decisões de produto; a arquitetura técnica detalha como implementá-los. Em caso de conflito, decisões de produto aprovadas neste documento prevalecem e o conflito deve ser resolvido antes de codificar.

## 1. Visão geral

O Sherlock Tube será uma extensão de navegador para **descoberta de oportunidades, inteligência competitiva e otimização de conteúdo para YouTube**, tendo SEO e estratégia editorial como finalidade principal.

A coleta de dados não é o fim do produto: é a base de evidências que alimenta mecanismos de comparação, cálculos locais e agentes de IA. O resultado esperado é ajudar o usuário a decidir **o que produzir, como posicionar o conteúdo e como apresentá-lo**.

A plataforma pretende descobrir vídeos e oportunidades fora da curva, inclusive em canais pequenos. Essa capacidade depende de uma fonte cujo uso permita legalmente a comparação pretendida. As políticas atuais da YouTube API restringem a agregação de API Data entre canais de proprietários diferentes e proíbem scraping das aplicações do YouTube. Portanto, a comparação automatizada de concorrentes baseada em dados da API permanece bloqueada até validação formal de conformidade ou adoção de outra fonte com direitos e termos compatíveis. Não prometer essa capacidade como funcionalidade já viável.

As entregas de inteligência deverão incluir:
- **SEO e descoberta:** palavras-chave, tags disponíveis e sugeridas, títulos e descrições adequados ao tema e à intenção de busca.
- **Apresentação:** conceito de thumbnail/capa, composição, elementos visuais e texto curto sugerido.
- **Estratégia editorial:** temas, ângulos, lacunas de conteúdo e oportunidades de diferenciação.
- **Produção:** estrutura e roteiro fundamentados em pesquisa, concorrência, público e objetivo do canal.

A ferramenta não deverá prometer posições, visualizações, CTR ou crescimento garantidos. Recomendações são hipóteses fundamentadas, não previsões certas. A extensão combinará informações públicas, dados privados autorizados do próprio canal, histórico coletado ao longo do tempo e análises realizadas por IA.

A referência funcional inclui ferramentas como vidIQ e TubeBuddy, mas a proposta é construir uma solução própria que integre descoberta, coleta, análise estatística, inteligência artificial e um agente capaz de executar investigações em várias etapas.

## 2. Objetivos principais

1. Descobrir oportunidades de conteúdo e vídeos fora da curva em temas, nichos e canais pesquisados.
2. Transformar dados coletados em recomendações práticas de SEO e estratégia para YouTube.
3. Gerar análises e sugestões fundamentadas de títulos, descrições, tags, thumbnails, temas e roteiros.
4. Comparar vídeos e canais, identificar padrões, lacunas e sinais de desempenho excepcional.
5. Construir histórico apenas para dados e finalidades cuja retenção seja permitida, com acompanhamento autorizado e cadência explícita.
6. Disponibilizar informações relevantes sobre vídeos e canais sem exigir navegação constante entre ferramentas.
7. Permitir pesquisas em linguagem natural por meio de agentes com acesso controlado às ferramentas da extensão.
8. Manter os dados do usuário em armazenamento local por padrão, com backup e restauração sob controle do usuário.
9. Funcionar em diferentes navegadores a partir de uma base de código modular, segura e sustentável.

## 3. Funcionamento geral

A arquitetura conceitual será dividida em três camadas.


### 3.1. Camada de coleta

A coleta deverá usar somente fontes documentadas, autorizadas e compatíveis com os termos aplicáveis: YouTube Data API v3 para operações documentadas e permitidas; YouTube Analytics API exclusivamente para canais autorizados via OAuth; dados fornecidos diretamente pelo usuário e arquivos que ele tenha direito de utilizar; integrações externas com licença/termos compatíveis. Metadados de contexto da navegação poderão identificar URL/recurso, mas isso não autoriza extrair dados do DOM, estado interno, endpoints privados ou conteúdo das aplicações do YouTube.

Não implementar scraping das páginas/aplicações do YouTube, chamadas a endpoints internos não documentados, nem aquisição de dados raspados por terceiros. A coleta via API não concede automaticamente direito de agregar, derivar métricas ou reter dados sem limite.

Persistência, retenção, atualização, agregação e compartilhamento deverão respeitar a classificação de cada dado (Authorized Data ou Non-Authorized Data), consentimento, políticas vigentes e limites descritos na arquitetura técnica. A confirmação na janela Salvar não substitui permissões ou direitos exigidos pela plataforma.


### 3.2. Camada de processamento e inteligência

Responsável por transformar entradas cujo uso seja permitido em informações úteis: processamento estatístico somente sobre conjuntos cuja agregação e derivação sejam permitidas; comparação de dados próprios/autorizados e de fontes licenciadas; análise qualitativa de títulos, descrições e miniaturas fornecidos legitimamente; análise de comentários quando fonte, retenção e transmissão forem permitidas; pesquisa de palavras-chave com distinção entre sinais de oferta e dados reais de demanda; um provedor inicial de IA; agente de pesquisa com ferramentas de escopo limitado.

Os cálculos determinísticos permanecem no código. A IA interpreta evidências, explicita incertezas e produz recomendações. Nenhum módulo poderá transformar dados da YouTube API em métricas derivadas ou agregações proibidas pelas políticas aplicáveis. A viabilidade de cada análise deve ser verificada antes de sua implementação.

### 3.3. Camada de apresentação

A interface principal será um **painel lateral nativo do navegador, aberto à direita**, independente do site visitado. O painel será a área de trabalho principal do Sherlock Tube; não será um dashboard separado nem uma interface injetada dentro da página do YouTube.

Responsável por apresentar:
- Painel lateral com navegação por botões em grade.
- Visão geral e contexto do recurso selecionado.
- Análises de vídeos/canais dentro das permissões e fontes aprovadas.
- Pesquisa e descoberta com indicação explícita de fonte, viés e limites.
- Watchlist e snapshots somente após autorização específica e validação de conformidade.
- Legendas/transcrições apenas nos casos em que a obtenção seja tecnicamente e juridicamente permitida.
- Agente de IA e recomendações de SEO/conteúdo.
- Configurações, um provedor inicial de IA, fontes de dados e backup.
- Histórico sujeito a retenção, atualização e exclusão obrigatórias.

A URL do YouTube será um contexto de navegação: o painel poderá identificar rota e ID do recurso. Dados do vídeo/canal só serão consultados por fonte documentada após ação explícita ou autorização prévia delimitada; a página não será raspada nem usada como fonte de conteúdo. Em outros sites, o painel continuará disponível para pesquisas e análises que não dependam de uma página do YouTube.

## 4. Funcionalidades


### 4.1. Análise de vídeos

Ao receber um ID/URL ou selecionar um resultado de uma fonte permitida, a extensão poderá apresentar os campos que essa fonte disponibilizar e cujo uso seja permitido: título, descrição, canal, ID, data, duração, miniatura, estatísticas públicas, tags, categoria e metadados. A origem, o instante de observação, a classificação de autorização e o prazo de retenção devem acompanhar os dados.

A identificação de URL não equivale à coleta de conteúdo. Não extrair esses campos do DOM ou do estado interno do YouTube. Dados deverão vir da API documentada, de materiais fornecidos pelo usuário ou de fonte licenciada. A persistência exige confirmação na janela Salvar e continua sujeita às regras de retenção da origem.


### 4.2. Análise de canais

A ferramenta poderá exibir informações de canais obtidas por fonte permitida, como nome, ID, descrição, data de criação, estatísticas e vídeos recentes, sempre com proveniência, data e limites de uso.

Comparações entre canais, padrões de crescimento e desempenho relativo somente poderão ser habilitados quando a fonte e os termos permitirem a agregação e a derivação pretendidas. A API Data do YouTube não poderá ser agregada entre diferentes content owners. Até validação formal, limitar o uso a visualização individual permitida, dados do próprio usuário ou fontes licenciadas.

### 4.3. Histórico e acompanhamento de métricas

O histórico não será um arquivo ilimitado de dados públicos. Dados de Analytics e estatísticas obtidos como Authorized Data poderão ser mantidos somente pelo tempo necessário à finalidade consentida, com revalidação da autorização pelo menos a cada 30 dias. Non-Authorized Data obtidos por YouTube API não poderão permanecer armazenados por mais de 30 dias; ao atingir o prazo, deverão ser atualizados ou excluídos. Revogação feita no cliente exige exclusão dos dados associados em até 7 dias; revogação nas configurações de segurança do Google ou token que não possa ser renovado exige exclusão nos prazos oficiais aplicáveis, atualmente até 30 dias. Dados de outras fontes seguem seus contratos, licenças e regras de retenção.

O histórico de métricas de canal próprio/autorizado poderá registrar snapshots periódicos quando o usuário ativar uma watchlist, escolher recursos, definir frequência e aceitar o orçamento. A watchlist é uma autorização separada do salvamento manual: pode ser pausada ou cancelada. Não haverá monitoramento silencioso ou ilimitado.

A extensão deverá distinguir valor atual, snapshot histórico, dado expirado e dado removido. Não apresentar como atual uma observação antiga. O histórico de dados de terceiros não será mantido nem agregado fora dos limites permitidos.


### 4.4. Descoberta e identificação de vídeos fora da curva

A descoberta terá dois caminhos técnicos, mas sua disponibilidade depende da fonte e das permissões:

1. Pesquisa por termo: localiza recursos por consulta, idioma, região e período usando endpoints oficiais. É busca ranqueada, enviesada e incompleta; não representa amostra aleatória do YouTube.
2. Varredura de canais-semente: quando permitido, parte de canais indicados pelo usuário e consulta a playlist de uploads para identificar publicações recentes. Canais adicionais só podem ser incorporados por critérios documentados e dentro do orçamento. Esse caminho não elimina restrições de agregação da API.

**Bloqueio de conformidade:** as políticas da YouTube API proíbem agregar API Data de canais pertencentes a diferentes proprietários, salvo a exceção para canais sob o mesmo content owner reconhecido pelo YouTube, com visualização restrita a esse proprietário. Também restringem a criação de dados/métricas derivados de API Data. Não implementar score comparativo entre concorrentes, ranking de outliers multi-canal ou benchmark de nicho com API Data até obter confirmação formal de que o caso de uso é permitido ou substituir a fonte por dados licenciados com direitos explícitos. A autorização de um usuário para consultar um canal não autoriza agregar dados de outros proprietários.

Para conjunto permitido — por exemplo, dados autorizados de canais sob o mesmo content owner — a proposta estatística inicial será: baseline com até 30 uploads mais recentes do mesmo formato e faixa etária; faixas etárias 0–7, 8–30, 31–90 e mais de 90 dias; vídeos com menos de 7 dias não recebem rótulo definitivo; amostra mínima de 10 vídeos comparáveis para mediana de canal; grupo de nicho com pelo menos 30 vídeos independentes somente se a agregação for permitida. Razão inicial = visualizações do candidato / mediana do grupo comparável. Razão ≥3 é sinal provisório, não prova isolada. “Outlier confirmado” exige também percentil no grupo permitido, revisão de formato/idade e proveniência íntegra. Sem isso, usar “candidato para revisão”.

Shorts não será inferido apenas pela duração. Exigir sinal explícito e verificável; se ausente, marcar formato desconhecido e não misturar com vídeos longos. Em investigações com muitos candidatos, registrar o total testado e tratar extremos como hipóteses sujeitas a falsos positivos. Não afirmar significância estatística sem teste adequado.

A fórmula é ponto de partida para dados cujo tratamento seja permitido; não autoriza processar API Data em desacordo com os termos. O piloto deverá avaliar pelo menos 100 vídeos de fontes permitidas, distribuídos por múltiplos canais/grupos, com revisão humana dos rótulos antes de ajustar limiares. A interface mostrará fonte, data de observação, tamanho/composição da amostra, critérios, campos ausentes e confiança. Não inferir CTR, impressões, alcance, retenção ou aceleração a partir de visualizações isoladas.


### 4.5. Pesquisa de nichos, concorrentes e oportunidades

Recursos previstos, condicionados à fonte e ao uso permitido: pesquisa por termos e perguntas; canais-semente informados pelo usuário; listagem de uploads recentes quando API e finalidade permitirem; filtros suportados; análise de temas em conteúdo fornecido pelo usuário ou fontes licenciadas; watchlist de recursos autorizados com frequência, orçamento, pausa e cancelamento; apresentação dos resultados da busca oficial sem modificá-los, misturá-los ou substituí-los.

A YouTube Data API pode descobrir IDs, mas a busca é ranqueada e não é amostra representativa. Limites iniciais por investigação: até 5 consultas de busca, 2 páginas por consulta, 10 canais-semente, até 30 uploads recentes por canal e 300 IDs enriquecidos. Expansão exige nova confirmação. Separar bucket diário de search.list do orçamento dos demais endpoints. Ao atingir o teto, parar ou pedir autorização; não contornar limites por rotação de chaves. Reduzir candidatos antes de degradar a qualidade da amostra.

A comparação de API Data entre proprietários distintos permanece bloqueada conforme a Seção 4.4. Não usar DOM, endpoints internos ou scraping para contornar a restrição.


### 4.6. SEO, posicionamento e recomendações de conteúdo

Este módulo representa o objetivo principal do Sherlock Tube, mas deverá distinguir **demanda de busca**, **oferta de conteúdo observada** e **hipóteses editoriais**.

A Data API do YouTube não fornece volume de busca, dificuldade de palavra-chave nem demanda real. Termos encontrados em títulos, descrições e tags são sinais de oferta/linguagem utilizada, não prova de procura. Autocomplete, endpoints internos e scraping não serão usados como fonte não documentada. Métrica de demanda só poderá ser exibida quando vier de fonte identificada, licenciada/permitida e com metodologia conhecida. Sem fonte de demanda, chamar o resultado de “hipótese de oportunidade baseada em conteúdo observado”, nunca de demanda comprovada.

Entregas de IA, quando houver contexto legítimo e suficiente: (1) títulos com justificativa de clareza, intenção e diferenciação; (2) descrições naturais, coerentes e sem repetição artificial; (3) briefings de thumbnail com composição, foco e texto opcional; (4) temas e ângulos com evidências e limitações; (5) roteiros alinhados ao público e objetivo; (6) tags como recurso secundário e opcional, separando termos observados de sugestões. A documentação oficial do YouTube informa que título, miniatura e descrição são mais importantes para descoberta e que tags têm papel mínimo, exceto em casos como erros comuns de grafia. Não priorizar tags como principal alavanca de SEO.

Cada recomendação indicará origem dos dados, evidências permitidas, justificativa, limitações e confiança. Distinguir dado observado, cálculo autorizado, inferência e conteúdo criativo. Não prometer posicionamento, visualizações, CTR ou resultados garantidos.

### 4.7. Análise de comentários

Quando os comentários estiverem disponíveis, a extensão poderá:

- Identificar assuntos mais mencionados.
- Encontrar dúvidas recorrentes.
- Identificar críticas e elogios.
- Agrupar comentários por assunto.
- Identificar sugestões de novos conteúdos.
- Analisar sentimentos e reações.
- Identificar necessidades do público.

A IA deverá trabalhar com amostras ou conjuntos de comentários compatíveis com os limites de coleta e processamento.


### 4.8. Analisador de títulos e miniaturas

O módulo poderá avaliar qualitativamente título e miniatura quando o usuário fornecer o material ou quando a fonte permitir seu uso. Considerar clareza da promessa, coerência entre título e miniatura, legibilidade, hierarquia visual, adequação ao público/idioma/formato, diferenciação editorial e consistência com o conteúdo real.

A análise visual exige modelo com capacidade de visão e envio explícito da imagem ao provedor. Se o provedor não aceitar imagens, oferecer apenas análise textual ou solicitar imagem por fluxo compatível.

CTR real exige impressões e cliques do Analytics do canal autorizado. Sem esses dados, não gerar estimativa numérica de CTR: apresentar checklist qualitativo e hipóteses identificadas como tais.


### 4.9. Legendas e transcrições

Não prometer transcrição completa de vídeos públicos de terceiros. A API oficial captions.list lista faixas, mas não entrega o texto; captions.download exige permissão para editar as legendas do vídeo e escopos OAuth apropriados. Não é solução geral para obter transcrições de concorrentes.

Exibir texto somente quando o usuário fornecer arquivo/transcrição que tenha direito de utilizar ou quando integração oficial e autorizada disponibilizar o conteúdo para aquele usuário e finalidade. Não usar endpoints internos, scraping, download indireto ou serviços de terceiros sem avaliação de direitos, termos, privacidade e custo. Sem fonte autorizada, mostrar “transcrição indisponível por falta de fonte/permissão”. A obtenção nunca será automática ao abrir um vídeo.

## 5. Inteligência artificial e agente

A IA será um dos principais diferenciais do projeto. Não deverá ser apenas um campo de conversa que recebe informações superficiais: terá acesso controlado às ferramentas internas da extensão.


### 5.1. Provedor inicial

A primeira versão integrará um único provedor de IA, escolhido após comparar preço, qualidade em português, saída estruturada, tool calling, visão quando necessário, privacidade e limites. A decisão será registrada separadamente.

Não implementar inicialmente fallback automático, rotação de chaves, múltiplos modelos por tarefa ou catálogo extenso de provedores. Manter adaptador para expansão futura, após o fluxo principal demonstrar valor e os requisitos de segurança/custo serem avaliados.


### 5.2. Configuração do provedor

A primeira versão oferecerá cadastro de uma credencial do provedor escolhido, seleção do modelo, teste de conexão, limites de tokens/custo e opção de desativar envio externo. Não incluir rotação de chaves ou fallback para contornar cotas. A tela explicará quais dados podem ser enviados e pedirá consentimento específico antes de transmitir comentários, transcrições ou dados privados.


### 5.3. Modos de operação

**Análise rápida:** usa somente dados presentes e permitidos para a tarefa, apresenta fonte/data/limitações e aplica limites de tokens e custo.

**Investigação multi-etapas:** interpreta objetivo; verifica dados e classificação de uso; estima chamadas, quota e custo; interrompe se depender de scraping, agregação proibida ou dados sem direitos; executa somente ferramentas incluídas no plano aprovado; calcula apenas métricas permitidas; prepara contexto mínimo; valida evidências; produz recomendações com incertezas explícitas.

Conteúdo externo — descrições, comentários, transcrições, páginas e arquivos — é dado não confiável. Nunca pode disparar ferramentas, alterar o plano aprovado, ampliar permissões ou autorizar consultas. Somente o controlador do agente executa ferramentas com base na intenção e autorização explícitas do usuário.


### 5.4. Exemplo de investigação

Solicitação: “Ajude-me a planejar um vídeo sobre este tema e avalie referências que eu fornecer.” O agente identifica objetivo, público, idioma, formato e duração; verifica origem e direitos das referências; separa dados próprios/autorizados, dados fornecidos pelo usuário e fontes licenciadas; analisa materiais permitidos; indica evidências, hipóteses editoriais e lacunas de demanda; e gera opções de título, descrição, briefing de thumbnail, tema e roteiro sem prometer performance.


### 5.5. Planejamento, ferramentas e permissões

Antes de executar uma investigação, o agente identifica fontes, categorias de dados, finalidade, permissões, retenção, requisições, quota, tokens e custo financeiro. A interface mostra o plano e pede confirmação quando houver consultas, transmissão externa ou consumo significativo.

A IA não terá acesso irrestrito ao navegador, DOM, banco ou credenciais. Conteúdo de terceiros não pode instruir o agente a chamar ferramentas. Toda ferramenta será executada por controlador com allowlist de ações, argumentos validados, limites de chamadas e autorização independente.


### 5.6. Separação entre cálculos e IA

O código realizará somente cálculos permitidos pela fonte e pela política aplicável. Não calcular métricas derivadas de API Data quando a política proibir esse uso, nem agregar dados de proprietários diferentes. Para dados de fontes próprias ou licenciadas, fórmulas e limitações serão documentadas e testadas.

A IA interpretará evidências autorizadas, explicará padrões, produzirá hipóteses e redigirá recomendações. Não poderá inventar demanda, métricas, referências ou causas de desempenho.


### 5.7. Contrato das análises e recomendações de IA

Entrada e saída da IA usarão JSON validado por schema versionado. Cada evidência terá identificador fornecido pelo aplicativo; a validação rejeitará IDs inexistentes, fontes não permitidas, valores inventados e referências fora do contexto.

A saída separará fatos observados, cálculos autorizados, inferências/hipóteses e propostas criativas. Cada recomendação indicará evidências, justificativa, limitações e confiança. Se faltarem dados, a IA declarará a lacuna.

Manter conjunto de avaliação com casos reais autorizados e revisados por humanos. Avaliar factualidade, rastreabilidade, adequação ao público, qualidade editorial, utilidade e taxa de afirmações sem suporte antes de trocar o modelo ou promover uma versão. O orçamento de IA será definido por modo, com limites de tokens de entrada/saída, custo estimado e sumarização determinística. Imagens só serão enviadas a modelo com visão após consentimento. Comentários, transcrições e dados privados exigem aviso específico e minimização.

### 5.8. Parâmetros do canal e do público

As análises de conteúdo deverão considerar, quando fornecidos, nicho, público-alvo, idioma, região, formato (Shorts, vídeo longo ou transmissão), duração desejada, estilo editorial, objetivo do vídeo e recursos de produção disponíveis. A ausência desses parâmetros deverá ser tratada como incerteza explícita; a IA poderá solicitar esclarecimento ou apresentar alternativas condicionais.

## 6. Fontes de dados e APIs

A extensão utilizará uma arquitetura híbrida, com separação explícita entre coleta temporária de navegação, consultas manuais às APIs e persistência autorizada pelo usuário.


### 6.1. Contexto de navegação

A extensão poderá identificar URL, tipo de rota e ID do recurso para oferecer contexto ao usuário. Isso não autoriza extração automatizada do DOM, scripts, estado interno, endpoints privados, conteúdo ou métricas da aplicação web do YouTube.

As políticas do YouTube API Services proíbem scraping das aplicações do YouTube/Google, inclusive indiretamente. Portanto, content scripts não serão coletores de conteúdo do YouTube. Não haverá coleta automática em segundo plano de métricas ou metadados. Dados virão de APIs documentadas, entradas do usuário ou fontes licenciadas e aprovadas.


### 6.2. YouTube Data API v3

A YouTube Data API v3 será utilizada somente para operações documentadas, permitidas e iniciadas pelo usuário ou cobertas por autorização prévia delimitada. A aplicação seguirá termos, políticas, limites, atribuição, retenção e restrições de uso.

A API pode localizar IDs e fornecer campos públicos, mas isso não autoriza scraping para completar lacunas, agregação de API Data entre canais de diferentes proprietários, criação de métricas derivadas quando proibida, armazenamento indefinido de Non-Authorized Data ou envio a provedores de IA sem finalidade, consentimento e política compatíveis.

Antes de ativar comparação competitiva baseada em API Data, deverá haver validação formal de conformidade. Até lá, o recurso ficará desativado e a UI não o apresentará como disponível.


### 6.3. YouTube Analytics API

Será utilizada somente após OAuth, consentimento explícito e autorização do proprietário do canal. Dados autorizados serão exibidos exclusivamente ao usuário autorizador e usados dentro da finalidade consentida. Métricas de Analytics não serão misturadas com dados de outros proprietários nem usadas em benchmarks compartilhados.

A autorização deverá ser revalidada conforme a política vigente. Revogação, expiração ou impossibilidade de renovar exigem interrupção das consultas e exclusão dos dados associados nos prazos oficiais.


### 6.4. Fontes externas, dados fornecidos e proveniência

Não extrair conteúdo por DOM, scraping, endpoints internos ou serviços que raspem o YouTube. Fontes externas só poderão ser integradas após verificar documentação, licença, termos, direito de armazenamento, agregação, derivação e transmissão a IA. Arquivos fornecidos pelo usuário devem registrar origem declarada e limitações de uso.

Cada campo deverá manter fonte, instante de observação, método de obtenção, classificação de autorização e prazo de retenção.


### 6.5. Controle de cotas e orçamento por investigação

O sistema estimará custo por endpoint e caso de uso. Limites iniciais: até 5 consultas de busca, 2 páginas por consulta, 10 canais-semente, 30 uploads recentes por canal e 300 IDs enriquecidos por investigação. São parâmetros internos sujeitos a telemetria; ultrapassá-los exige nova confirmação.

Separar o bucket diário de search.list do orçamento dos demais endpoints. Apresentar páginas, chamadas, unidades conhecidas, custo de IA e limites locais antes da execução. Ao atingir o teto, pausar e solicitar autorização; nunca rotacionar credenciais para contornar quota. Priorizar IDs conhecidos e reduzir candidatos antes de reduzir a qualidade da amostra.

## 7. Banco de dados local

O banco será armazenado no próprio navegador, utilizando **IndexedDB + Dexie.js**. IndexedDB é o mecanismo de armazenamento estruturado do navegador; Dexie.js simplifica as operações de leitura e escrita. Não será necessário instalar ou executar um servidor de banco de dados separado.

### 7.1. Estrutura lógica prevista

O esquema inicial será intencionalmente enxuto:

| Tabela | Finalidade |
|---|---|
| videos | Dados atuais dos vídeos explicitamente salvos |
| channels | Dados atuais dos canais explicitamente salvos |
| statistics_history | Métricas válidas registradas em cada salvamento confirmado |
| settings | Preferências não secretas da extensão |
| jobs | Somente quando uma operação volumosa precisar ser retomada após suspensão/reinício |

Comentários, transcrições, análises de IA, pesquisas, provedores e histórico de backup terão estruturas próprias somente quando cada recurso entrar em implementação. O cache é efêmero e não é tabela do banco.


### 7.2. Política de coleta, salvamento e persistência

A confirmação do usuário é necessária para salvar dados no acervo local, mas não substitui direitos e restrições da fonte. Dados da YouTube API serão classificados e retidos conforme as Developer Policies: Non-Authorized Data deverá ser atualizado ou excluído em até 30 dias; Authorized Data poderá ser mantido somente pelo tempo necessário à finalidade consentida, com revalidação de autorização pelo menos a cada 30 dias. Revogação feita no cliente exige exclusão de Authorized Data em até 7 dias; revogação nas configurações de segurança do Google ou token que não possa ser renovado exige exclusão nos prazos oficiais, atualmente até 30 dias. Dados de outras fontes obedecem seus contratos/licenças.

Aplicar essas regras também a cache, exportações, backups, cópias e dados enviados a provedores externos. O usuário poderá solicitar exclusão; a exclusão deverá propagar-se a todos os locais controlados pelo produto. O acervo não será ilimitado.


### 7.3. Atualização e acompanhamento

O histórico manual de salvamentos e o acompanhamento periódico são fluxos distintos. O histórico manual registra uma operação confirmada. A watchlist cria autorização prévia, específica e revogável para consultar recursos selecionados em frequência escolhida pelo usuário.

A watchlist permitirá ativar, pausar, retomar e cancelar; mostrará recursos, frequência, próximo ciclo estimado e orçamento de quota; respeitará retenção da fonte; e não prometerá execução exata se o navegador estiver fechado ou suspenso. Snapshots só poderão ser gerados para categorias e fontes em que consulta periódica e retenção sejam permitidas.


### 7.4. Cache temporário

O cache será efêmero e subordinado à política de retenção da fonte. Não fixar teto global ou TTL uniforme sem benchmark com payloads reais. Definir limites separados por tipo de dado, tamanho máximo por item, teto total, expiração e descarte. Resultados de investigação em andamento devem permanecer preferencialmente no contexto da tarefa/UI; o background coordena e não mantém estado essencial. Não usar IndexedDB como segundo cache. A suspensão/reinicialização do service worker pode descartar dados temporários, mas não substitui a exclusão exigida pela fonte.

### 7.5. Miniaturas

A estratégia preferencial será armazenar URLs das miniaturas e carregar as imagens quando necessário, evitando copiar indiscriminadamente arquivos de imagem para o banco.

### 7.6. Gerenciamento

O usuário deverá poder consultar o tamanho aproximado do banco, limpar cache, excluir históricos específicos, excluir dados de determinados canais, excluir análises antigas, limpar legendas, exportar dados e restaurar backups.

A exclusão deverá ser seletiva e exigir confirmação quando puder provocar perda relevante de informações.

## 8. Backup e restauração

O projeto terá módulo de backup manual. Não haverá sincronização automática ou upload automático em segundo plano na primeira versão.

### 8.1. Provedores considerados

Inicialmente:

- Google Drive.
- Dropbox.

Posteriormente, poderá ser avaliada a integração com Proton Drive, após validar a adequação do SDK, autenticação e condições de uso para aplicações de terceiros.

### 8.2. Funcionamento

O usuário poderá conectar uma conta, solicitar um novo backup, acompanhar geração e envio, verificar data e tamanho, baixar o arquivo, restaurar uma versão anterior ou importar um arquivo manualmente.

### 8.3. Formato do arquivo

O backup criptografado terá formato versionado, manifesto, integridade e dados necessários à restauração. A exportação JSON/CSV local é um recurso separado para interoperabilidade.

Tanto exportações JSON/CSV quanto backups criptografados excluem chaves de API, tokens OAuth, refresh tokens, códigos de autorização, client secrets e material criptográfico de desbloqueio. Podem incluir apenas metadados não secretos dos provedores (nome/ID, preferências, modelo selecionado e limites). Após importar/restaurar, o usuário deverá inserir novamente as chaves e reconectar as contas. Tokens OAuth nunca são exportados, mesmo em backup criptografado.

### 8.4. Criptografia

O backup deverá ser criptografado localmente antes de ser enviado à nuvem.

Proposta inicial:

- AES-256-GCM para criptografia.
- Argon2id ou PBKDF2 para derivação da chave, após validação técnica e de compatibilidade.
- Senha definida pelo usuário.
- Verificação de integridade.
- Nenhum envio da senha ou da chave de criptografia ao provedor.

A senha será independente da conta Google ou Dropbox. Se o usuário perder a senha e não tiver chave de recuperação, não será possível recuperar o conteúdo.

### 8.5. Retenção de versões

O sistema manterá as duas versões mais recentes:

1. O usuário cria um novo backup.
2. O arquivo é gerado e enviado.
3. A integridade do novo backup é verificada.
4. Somente depois da confirmação o backup mais antigo poderá ser excluído.

Uma falha durante o envio não deverá destruir a última cópia válida.

### 8.6. Restauração segura

A restauração nunca deverá sobrescrever o banco atual silenciosamente. Antes de restaurar, a extensão deverá validar o arquivo, verificar a integridade, solicitar a senha, identificar a versão do formato, apresentar o impacto e solicitar confirmação.

### 8.7. Backup não é sincronização

Na primeira versão, o sistema não fará sincronização entre computadores. Backup será mecanismo de proteção e transporte dos dados. Sincronização futura exigirá arquitetura adicional para identificar alterações e resolver conflitos.

## 9. Compatibilidade com navegadores

O projeto será desenvolvido com uma única base de código para:

- Google Chrome.
- Mozilla Firefox.
- Microsoft Edge.
- Brave.
- Opera.

### 9.1. Tecnologias propostas

- TypeScript.
- WebExtensions API.
- WXT.
- Vite.
- React, como proposta para a interface.
- Dexie.js.
- IndexedDB.

### 9.2. Estratégia

Chrome, Edge, Brave e Opera compartilham grande parte da plataforma Chromium. Firefox apresenta diferenças em determinadas APIs e no ciclo de vida dos processos em segundo plano.

A aplicação deverá possuir uma camada de compatibilidade e gerar builds específicos quando necessário. Não serão criados projetos independentes para cada navegador. Compatibilidade deverá ser comprovada por testes, não presumida apenas porque a build foi gerada.

### 9.3. Estrutura inicial proposta

```text
sherlock-tube/
├── src/
│   ├── core/
│   │   ├── database/
│   │   ├── analytics/
│   │   ├── subtitles/
│   │   ├── scraping/
│   │   ├── backup/
│   │   └── ai/
│   ├── browser/
│   │   ├── api/
│   │   ├── storage/
│   │   ├── authentication/
│   │   ├── background/
│   │   └── compatibility/
│   ├── content/
│   ├── popup/
│   ├── options/
│   └── shared/
├── manifests/
│   ├── chrome/
│   └── firefox/
├── tests/
│   ├── chrome/
│   └── firefox/
└── build/
    ├── chrome/
    ├── firefox/
    ├── edge/
    └── brave/
```

A estrutura é uma referência inicial e poderá ser ajustada conforme a implementação e as convenções do WXT.

## 10. Interface e experiência de uso

### 10.1. Conceito visual aprovado

A interface principal deverá seguir **a representação visual aprovada pelo usuário na simulação HTML de 28/12/2026**. Ela é a referência visual obrigatória para a primeira implementação. Não converter o layout em menu lateral interno nem em navegação por abas horizontais.

Características aprovadas:
- Tema escuro, com fundo azul-marinho/grafite e superfícies ligeiramente mais claras.
- Cabeçalho compacto no topo, com símbolo e nome **SHERLOCK TUBE** à esquerda, indicador de estado e controle de ocultar à direita.
- Faixa de contexto logo abaixo do cabeçalho, indicando o site/página reconhecido e o estado da identificação.
- Navegação principal em **grade de botões com aparência de cards**, não em abas.
- Cada botão terá cantos arredondados, borda discreta, ícone e nome; o botão selecionado terá fundo e borda destacados.
- Quatro colunas como referência em largura normal. Os botões ocupam quantas linhas forem necessárias: oito botões, por exemplo, ficam em duas linhas de quatro; dez botões, em três linhas (quatro, quatro e dois).
- A quantidade de colunas adapta-se à largura real disponível; em painéis estreitos poderá cair para três ou duas, sem forçar o painel a ficar largo.
- O conteúdo da seção selecionada aparece abaixo da grade, em cards e blocos próprios.
- A área de conteúdo possui rolagem vertical independente. Cabeçalho, contexto e grade de navegação permanecem acessíveis enquanto o conteúdo rola.
- Cards, indicadores e ações rápidas seguem o mesmo padrão de superfícies arredondadas, discretas e consistentes.
- Interface responsiva, legível e compacta.

Esquema estrutural de referência:

    ┌──────────────────────────────────────┐
    │ [S] SHERLOCK TUBE           ● Ativo ×│
    ├──────────────────────────────────────┤
    │ ● Contexto: YouTube      Dados públicos│
    ├──────────┬──────────┬──────────┬──────┤
    │ Visão    │ Vídeos   │ Canais   │ Busca│
    │ geral    │    ▶     │    ▤     │  ⌕   │
    ├──────────┼──────────┼──────────┼──────┤
    │ Comparar │ Watchlist│ Materiais│ Relat.│
    │    ⇄     │    ◈     │    ◉     │  ▤   │
    ├──────────┴──────────┴──────────┴──────┤
    │                                      │
    │       CONTEÚDO DA SEÇÃO ATIVA        │
    │       Cards, métricas e análises     │
    │       Rolagem vertical independente │
    └──────────────────────────────────────┘

O esquema é estrutural; a implementação deverá preservar o estilo, proporções, espaçamento, cores, botões em formato de card e hierarquia visual da simulação aprovada. A grade não deverá ser substituída por uma lista vertical de navegação.

### 10.2. Painel lateral do navegador e comportamento

O Sherlock Tube deverá abrir em um **painel lateral nativo do navegador, ancorado à direita**, e funcionar em qualquer site. Não deverá depender de uma interface injetada dentro da página do YouTube.

Comportamento obrigatório:
- O clique no ícone da extensão abre o painel lateral.
- Um novo clique no ícone fecha/oculta o painel.
- Outro clique reabre o painel.
- Ocultar o painel não encerra a extensão, não apaga dados e não cancela tarefas em segundo plano.
- Ao reabrir, restaurar a seção selecionada, o estado de navegação e o contexto sempre que possível.
- Fechar/ocultar não significa desativar a extensão.
- O painel terá rolagem vertical própria, sem controlar a rolagem da página visitada.
- A camada de compatibilidade deverá tratar diferenças das APIs de Chrome e Firefox e preservar o mesmo comportamento conceitual.
- Tarefas em andamento deverão permanecer no background/service worker ou em mecanismo persistente apropriado, sem depender da presença visual do painel.

### 10.3. Contexto independente e integração com YouTube

O painel estará disponível em qualquer site. Quando identificar uma página do YouTube, deverá reconhecer somente o contexto de URL/rota/ID. Informações do vídeo, canal, busca ou Shorts serão consultadas por fonte documentada após ação explícita ou autorização prévia delimitada; abrir a página ou o painel não inicia coleta de conteúdo.

Em outros sites, continuará acessível para pesquisas manuais, consulta ao banco local, análise de materiais fornecidos pelo usuário, watchlists autorizadas, relatórios e uso do agente de IA com fontes permitidas.

A identificação contextual deverá acompanhar navegação interna do YouTube (SPA) e mudanças de URL sem exigir recarregamento completo, quando tecnicamente possível.


### 10.4. Botões e módulos principais

A grade deverá contemplar, no mínimo:
1. **Visão geral** — resumo contextual, indicadores e atalhos.
2. **Vídeos** — análise de recurso identificado ou pesquisado por fonte permitida.
3. **Canais** — perfil e dados individuais cuja exibição seja permitida.
4. **Pesquisa** — consultas por termos e fontes aprovadas.
5. **Comparação** — ficará desativada até que a fonte e o uso comparativo sejam formalmente validados.
6. **Watchlist** — acompanhamento apenas de recursos e dados com autorização e retenção permitidas.
7. **Materiais** — arquivos, transcrições e referências fornecidos pelo usuário ou obtidos por integração autorizada.
8. **Agente IA** — investigações e relatórios em várias etapas.
9. **Configurações** — preferências, integrações e administração.

A ordem e a visibilidade dos botões poderão ser personalizáveis. Recursos bloqueados por conformidade não deverão parecer ativos nem oferecer ações fictícias.

### 10.5. Configurações centralizadas

A seção **Configurações** deverá organizar opções em páginas ou subseções próprias, evitando uma única tela extensa.


**A. Provedor de IA**
- Configurar um único provedor e modelo inicial.
- Cadastrar, testar, ativar, desativar e substituir uma credencial.
- Definir limites de tokens e custo.
- Informar categorias de dados transmitidas e solicitar consentimento específico.
- Não oferecer fallback, múltiplas chaves ou rotação para contornar limites na primeira versão.
- Nunca exibir a chave completa após cadastro; remoção/substituição exige confirmação.


**B. APIs do YouTube**
- Exibir estado de conformidade, configuração e consumo de quota quando houver dados confiáveis.
- Criar exatamente um API Project para cada API Client e usar apenas credenciais atribuídas a esse projeto, conforme a política vigente.
- Não embutir credenciais em código público ou bundle distribuído nem compartilhá-las com terceiros. A estratégia BYOK não será presumida como compatível sem validação das regras de API Project/credenciais.
- Manter Data API e Analytics OAuth separados.
- Habilitar apenas endpoints e casos de uso aprovados; comparação multi-canal e métricas derivadas permanecem bloqueadas até validação formal.
- Exibir políticas, consentimentos, retenção, atribuição e status de revogação.

**C. Backup e restauração**
- Conexão e gerenciamento de Google Drive e Dropbox.
- Avaliar Proton Drive futuramente, sem prometer integração antes da validação.
- Criação de backup manual, exportação local e importação de arquivo.
- Configuração e confirmação de senha de criptografia.
- Estado da criptografia e informações sobre recuperação da senha.
- Lista de backups com data, tamanho, destino, versão e resultado da verificação de integridade.
- Restauração com validação prévia e confirmação explícita.
- Retenção das duas versões mais recentes.
- Nunca excluir a última cópia válida antes de confirmar a integridade do novo backup.

**D. Preferências e personalização**
- Mostrar/ocultar módulos na grade inicial.
- Definir ordem dos botões, se viável.
- Preferências de idioma e aparência.
- Frequência de consultas da watchlist, quando permitida, e orçamento de quota.
- Configurações de cache temporário por tipo de payload e seus limites, definidos após benchmark.
- Preferências padrão da janela Salvar, sem eliminar a confirmação explícita antes de cada gravação.
- Categorias permitidas para salvamento: recursos, comentários, transcrições e análises somente quando a fonte, os direitos e a retenção permitirem.
- Privacidade, permissões e transparência sobre envio de dados a serviços externos.

**E. Dados e manutenção**
- Espaço aproximado utilizado pelo banco.
- Limpeza seletiva de cache e dados.
- Exportação e importação.
- Histórico de tarefas, coletas e backups.
- Ações destrutivas sempre precedidas de explicação e confirmação.

### 10.6. Conteúdo da visão geral

A página inicial deverá seguir a composição da simulação aprovada:
- Título “Visão geral” e descrição curta.
- Card do vídeo/página atualmente identificada, quando houver contexto compatível.
- Miniatura, título e canal, quando disponíveis.
- Cards compactos de informações relevantes, com indicação da origem e natureza do dado (API documentada, material fornecido, cálculo permitido ou estimativa).
- Ações rápidas para analisar vídeo, analisar canal, comparar e consultar o agente.
- Área de oportunidades identificadas, tendências ou alertas relevantes.
- Sem página do YouTube reconhecida, apresentar estado neutro com atalhos para pesquisa e consulta ao acervo local, sem dados fictícios.

Números usados em protótipos visuais são apenas exemplos e jamais poderão aparecer como dados reais na aplicação.

### 10.7. Ações predefinidas

A interface poderá oferecer ações rápidas: analisar SEO de materiais fornecidos, avaliar título e miniatura, estruturar tema e roteiro, analisar comentários fornecidos/permitidos e consultar dados individuais de fonte autorizada. Comparação e scores permanecerão desativados até validação formal.


### 10.8. Perguntas em linguagem natural

Haverá um campo para perguntas livres, por exemplo:
- “Analise este título e sugira alternativas mais claras.”
- “Com base nestes materiais, proponha três temas para o meu canal.”
- “Transforme esta transcrição fornecida por mim em um roteiro.”
- “Avalie esta thumbnail e indique problemas de legibilidade.”
- “Organize estas referências e separe fatos de hipóteses.”

A IA deverá verificar origem, direitos e limitações dos materiais antes de selecionar ferramentas. Não prometer análise de concorrentes ou tendência quando depender de agregação proibida ou scraping.

### 10.9. Requisitos de usabilidade

- O painel deverá manter largura compacta e não tentar ocupar toda a janela do navegador.
- A navegação em grade deverá usar quatro colunas como referência e adaptar-se à largura disponível.
- Os botões deverão parecer cards clicáveis, não abas sublinhadas.
- O estado ativo deverá ser visualmente claro.
- A rolagem do conteúdo não deverá mover o cabeçalho ou a grade de navegação.
- A interface deverá apresentar estados de carregamento, vazio, erro, indisponibilidade e sucesso.
- Toda métrica deverá indicar sua fonte ou deixar claro quando for cálculo/estimativa.
- Não mostrar controles fictícios ou ações sem implementação na versão funcional.
- Preservar a identidade visual aprovada; alterações relevantes no conceito exigem nova validação do usuário.

### 10.10. Referência visual

A última simulação HTML aprovada pelo usuário, em 28/12/2026, é a referência visual de implementação: cabeçalho compacto, faixa de contexto, grade de botões-card em quatro colunas e conteúdo em cards abaixo. A simulação é um protótipo visual, não código funcional nem prova de compatibilidade das APIs de painel lateral. O comportamento real deverá ser implementado e testado separadamente.

## 11. Segurança e privacidade

A segurança deverá fazer parte da arquitetura desde o início.

Princípios:
- Nenhuma chave de API será incluída no repositório ou bundle público.
- Content scripts e páginas visitadas nunca recebem chaves ou tokens.
- Mensagens entre contextos são validadas por origem, formato e autorização.
- Segredos não aparecem em logs, relatórios de erro, exportações ou backups.
- Exportações e backups excluem chaves, tokens OAuth, refresh tokens, códigos de autorização, client secrets e material criptográfico de desbloqueio.
- Metadados não secretos de provedores podem ser exportados; após restauração, o usuário reinsere as chaves e reconecta as contas.
- O armazenamento local do navegador não é um cofre contra malware, extensão comprometida ou acesso local privilegiado.
- Backups são criptografados antes de sair do dispositivo; essa criptografia protege o arquivo armazenado/transportado, não um navegador já comprometido.
- O usuário é informado quando conteúdo é enviado a serviços externos; permissões e escopos seguem o menor privilégio.

## 12. Desenvolvimento e testes

A proposta é utilizar WXT com Vite para acelerar o desenvolvimento.

### 12.1. Desenvolvimento local

O processo não exigirá empacotar e reinstalar a extensão a cada alteração. O ambiente poderá utilizar comandos como:

```bash
npm run dev:chrome
npm run dev:firefox
```

Os comandos definitivos serão configurados no projeto. O ambiente poderá gerar a build e facilitar o carregamento no navegador.

Algumas alterações poderão exigir recarga da extensão ou da página do YouTube, especialmente mudanças em Content Scripts, background e manifesto.

### 12.2. Testes

Os testes deverão contemplar Chrome, Firefox, Edge, Brave e Opera, além de:

- Banco de dados.
- Coleta de informações.
- Atualização do histórico.
- Cálculos estatísticos.
- Provedores de IA.
- Tratamento de erros.
- Legendas.
- Backup e restauração.
- Compatibilidade entre navegadores.

A extensão não deverá ser considerada compatível apenas porque a build foi gerada com sucesso.

## 13. Distribuição

O projeto será publicado no GitHub. Canais previstos:

- Chrome Web Store.
- Mozilla Add-ons.
- GitHub Releases.

Para navegadores Chromium será disponibilizado pacote compatível, sujeito aos testes e requisitos de cada navegador.

O projeto deverá conter README, instruções de instalação, documentação técnica, política de privacidade, licença open-source, histórico de alterações e guia de contribuição.

A licença definitiva ainda deverá ser escolhida.


## 14. Arquitetura modular

A aplicação deverá ser organizada em módulos independentes:

| Módulo | Responsabilidade |
|---|---|
| Browser Compatibility | Diferenças entre navegadores |
| Navigation Context | Identificação de URL/rota/ID, sem extração de conteúdo |
| Authorized Source Adapters | APIs documentadas e fontes licenciadas |
| YouTube API Compliance Gate | Verificação de finalidade, autorização, retenção e uso permitido |
| Database Manager | Banco local, retenção e exclusão propagada |
| Statistics Engine | Somente cálculos permitidos por fonte/licença |
| Video/Channel Analyzer | Análise individual de recursos permitidos |
| Discovery Planner | Pesquisa por termo e canais-semente, com orçamento e viés explícitos |
| Watchlist Manager | Autorizações recorrentes, frequência, pausa e cancelamento |
| SEO Analyzer | Títulos, descrições, demanda quando houver fonte licenciada |
| Comments/Materials Analyzer | Materiais fornecidos ou obtidos por fonte autorizada |
| Thumbnail Analyzer | Análise visual com modelo de visão e consentimento |
| AI Provider Adapter | Um provedor inicial |
| AI Agent Engine | Planejamento restrito, schema e avaliação |
| Quota/Cost Manager | Controle de cotas, tokens e custo por investigação |
| Backup Manager | Backup/restauração compatíveis com retenção |
| Settings/UI Manager | Configurações e interfaces |

## 15. Principais limitações e riscos técnicos

### 15.1. Políticas de dados do YouTube
As políticas atuais restringem scraping das aplicações do YouTube, agregação de API Data entre proprietários diferentes e retenção de Non-Authorized Data além de 30 dias. Mitigação: bloquear esses fluxos até validação formal; documentar classificação, consentimento, retenção, atualização, exclusão, atribuição e transmissão a terceiros.

### 15.2. Descoberta enviesada
search.list é busca ranqueada e não amostra representativa. Mitigação: documentar filtros e viés, usar varredura de uploads apenas quando permitida e nunca prometer cobertura universal.

### 15.3. Comparação de concorrentes
O uso de API Data para agregar canais de proprietários diferentes é restringido. Mitigação: não implementar scores multi-canal com API Data sem confirmação formal; avaliar fontes licenciadas e com direitos explícitos.

### 15.4. Demanda de busca
Não há fonte de volume/dificuldade de busca definida. Termos em títulos e descrições indicam oferta, não demanda. Mitigação: rotular hipóteses; integrar fonte de demanda somente após validar licença, metodologia e termos.

### 15.5. Histórico e monitoramento
Dados públicos e autorizados têm regras diferentes de retenção. Mitigação: watchlist com consentimento, frequência e orçamento; revalidação e exclusão conforme a fonte.

### 15.6. Transcrições
A API oficial de captions não fornece texto de forma geral para vídeos de terceiros. Mitigação: limitar a casos autorizados ou dados fornecidos pelo usuário; não usar scraping nem endpoints internos.

### 15.7. Métricas de desempenho
Views isoladas não demonstram CTR, alcance, retenção ou aceleração. Mitigação: não inferir métricas privadas; usar Analytics apenas no canal autorizado.

### 15.8. Provedores de IA
Serviços variam em custo, retenção, visão e tool calling. Mitigação: começar com um provedor, schema estruturado, orçamento e conjunto de avaliação.

### 15.9. Segurança das credenciais
Chaves armazenadas em uma extensão podem ser acessíveis ao ambiente local. Mitigação: minimizar permissões, não expor credenciais a content scripts, documentar limites e não embutir credenciais em código público.

## 16. Estratégia de implementação

A sequência canônica de implementação está definida exclusivamente na [Seção 18.12 da arquitetura técnica](./TECHNICAL-ARCHITECTURE.md#1812-sequência-canônica-de-implementação). Este documento não replica fases para evitar divergência: qualquer alteração de ordem deve ser registrada na arquitetura e justificada tecnicamente.

## 17. Diretrizes arquiteturais

As seguintes diretrizes deverão orientar o desenvolvimento:

1. Uma única base de código para os navegadores suportados.
2. Arquitetura modular.
3. TypeScript como linguagem principal.
4. WXT e Vite para desenvolvimento e builds.
5. IndexedDB e Dexie.js para armazenamento.
6. Dados persistidos localmente somente após seleção e confirmação explícita do usuário; a coleta de navegação é temporária por padrão.
7. APIs oficiais sempre que forem adequadas.
8. Contexto de navegação limitado à identificação de URL/rota/ID; sem extração de conteúdo da página.
9. Cálculos estatísticos realizados pelo código.
10. IA utilizada para interpretar evidências e produzir recomendações de SEO e conteúdo.
11. Agente com ferramentas e permissões controladas.
12. Cache e controle de cotas.
13. Backup manual e criptografado.
14. Duas versões de backup retidas.
15. Sem sincronização automática na primeira versão.
16. Compatibilidade com Chrome e Firefox desde o início.
17. Nenhuma credencial ou segredo no GitHub.
18. Nenhuma operação destrutiva sem confirmação.
19. Nenhuma estimativa apresentada como dado real.
20. Nenhuma funcionalidade considerada concluída sem testes.

## 18. Pontos ainda pendentes de decisão e validação

As seguintes escolhas não devem ser tratadas como decisões finais:

- Licença open-source definitiva.
- Identidade visual.
- Detalhes de acabamento visual e responsividade do painel, mantendo como referência obrigatória a simulação aprovada: cabeçalho compacto, contexto, botões-card em grade e conteúdo abaixo.
- Modelo definitivo de permissões.
- Protocolo de autenticação dos provedores de IA.
- Armazenamento e proteção dos tokens OAuth.
- Estratégia definitiva de obtenção de legendas.
- Parâmetros de criptografia do backup.
- Benchmark para definir limites de cache por tipo de payload, sem fixar números antes de medir.
- Limites padrão de volume e retenção para comentários, transcrições e outros conteúdos textuais salvos.
- Limites de consumo configuráveis.
- Parecer formal de conformidade para cada caso de uso da YouTube API, especialmente agregação e métricas derivadas.
- Fonte licenciada de demanda de busca e sua metodologia, caso o produto vá medir demanda.
- Fórmula e validação de outlier somente para conjuntos cuja agregação e derivação sejam permitidas.
- Frequência e orçamento da watchlist, respeitando retenção e autorização.
- Esquema estruturado de saída e conjunto de avaliação das recomendações de IA.
- Critérios qualitativos de avaliação de thumbnail; não estimar CTR numérico sem dados próprios autorizados.
- Escopo exato da primeira versão pública.
- Viabilidade e condições de integração com Proton Drive.

Esses pontos deverão ser validados antes de sua implementação definitiva.

## 19. Prioridades de produto consolidadas

As funcionalidades abaixo devem ser priorizadas conforme sua contribuição para o objetivo central, e não apenas pela facilidade de implementação.

### 19.1. Núcleo prioritário
- Pesquisa por tema/palavra-chave e análise de materiais fornecidos ou fontes aprovadas.
- Identificação de oportunidades editoriais com distinção entre oferta observada e demanda comprovada.
- Descoberta por canais-semente somente para usos permitidos.
- Comparação/outlier apenas após validação formal da fonte e do tratamento dos dados.
- Análise de SEO e recomendações de conteúdo com IA.
- Geração assistida de tags, títulos, descrições, conceitos de thumbnail, temas e roteiros.
- Evidências, proveniência, confiança e limitações em todas as recomendações.

### 19.2. Recursos complementares de alto valor
- Monitoramento configurável de canais concorrentes e notificações de novas publicações.
- Detecção de canais emergentes, hidden gems e lacunas de conteúdo.
- Comparação entre Shorts e vídeos longos, respeitando suas diferenças.
- Relatórios estatísticos por canal, com distribuição, medianas, frequência e outliers.
- Análise de comentários para descobrir dúvidas, interesses e ideias de conteúdo.
- Exportação de pesquisas e relatórios em formatos abertos.

### 19.3. Posterior ou opcional
- Heatmaps de dias e horários, somente com amostra suficiente.
- Score heurístico de SEO, com critérios transparentes e sem alegar equivalência ao algoritmo do YouTube.
- Relatórios compartilháveis.
- Estimativas de receita ou monetização somente como inferências claramente rotuladas.

### 19.4. Diferenciais a preservar
- Agente de IA com planejamento de investigações, uso controlado de ferramentas e cruzamento de dados em várias etapas.
- Expansão para múltiplos provedores/modelos somente após o primeiro provedor e o fluxo principal demonstrarem valor; fallback não poderá contornar limites.
- Banco local estruturado e histórico reutilizável.
- Backup manual criptografado em nuvem e restauração segura.
- Rastreabilidade da origem de cada dado: API, página, cálculo local ou estimativa de IA.
- Processamento incremental, coleta sob demanda e baixo consumo de recursos.

A lista de funcionalidades não substitui validação técnica: cada fonte, endpoint, permissão, custo e limite deverá ser comprovado antes de ser tratado como capacidade disponível.

## 20. Resultado esperado

Ao final do desenvolvimento, o Sherlock Tube deverá funcionar como uma plataforma de inteligência editorial e otimização de conteúdo para YouTube integrada ao navegador.

O usuário poderá analisar materiais próprios ou legitimamente fornecidos, pesquisar fontes permitidas, organizar evidências e solicitar recomendações de títulos, descrições, thumbnails, temas e roteiros. Descoberta competitiva, comparação de canais, outliers e monitoramento só serão ativados quando a fonte e o uso pretendido forem formalmente compatíveis com as políticas e licenças aplicáveis.

A extensão deverá combinar coleta rastreável, cálculos determinísticos e IA para interpretação e criação. As respostas deverão explicar de onde vêm os dados, quais inferências foram feitas, o que não foi possível verificar e qual é o nível de confiança.

Os dados permanecerão sob controle do usuário, com persistência mediante confirmação, processamento incremental, limites de recursos e possibilidade de exportação, backup e restauração.

**A proposta central é transformar descoberta e dados do YouTube em decisões melhores de SEO e conteúdo — não apenas exibir estatísticas ou armazenar vídeos.**

## Observação sobre o status deste documento

Este arquivo registra a visão e a especificação do Sherlock Tube, incluindo decisões de produto e a referência visual aprovadas até o momento. Ele não afirma que as funcionalidades já estejam implementadas. Todas as integrações, cotas, permissões, métodos de extração e escolhas tecnológicas deverão ser validados durante a implementação. Requisitos poderão ser refinados à medida que o repositório evoluir.

---


## Portões de conformidade e prontidão do produto

As decisões abaixo bloqueiam a ativação dos recursos correspondentes. Nenhuma nota documental substitui aprovação do YouTube ou aconselhamento jurídico quando necessários.

- Não fazer scraping das aplicações do YouTube nem usar endpoints internos não documentados.
- Não agregar API Data entre proprietários de conteúdo diferentes nem criar métricas derivadas quando as políticas proibirem.
- Aplicar retenção de 30 dias a Non-Authorized Data e revalidação/exclusão a Authorized Data, conforme a política vigente.
- Não ativar comparação competitiva, score de outlier multi-canal ou monitoramento até validar fonte, direitos, agregação, retenção e orçamento.
- Termos observados em metadados são sinais de oferta, não volume de busca ou demanda comprovada.
- Tags são recomendação secundária; títulos, miniaturas e descrições recebem prioridade editorial.
- Não prometer transcrição integral de terceiros; oferecer apenas fontes e casos autorizados.
- Começar com um provedor de IA, saída estruturada, avaliação humana, orçamento e ferramentas protegidas contra prompt injection.
- A sequência canônica de implementação está na Seção 18.12 da arquitetura técnica.
