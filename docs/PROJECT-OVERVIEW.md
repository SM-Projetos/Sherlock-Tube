# Sherlock Tube — Visão geral e especificação do produto

> **Status:** planejamento e especificação inicial; não representa funcionalidades já implementadas.  
> **Natureza:** projeto open-source.  
> **Objetivo:** desenvolver uma extensão de navegador para inteligência, pesquisa e análise de conteúdo do YouTube.

## Documentos de referência

- [Arquitetura técnica e plano de implementação](./TECHNICAL-ARCHITECTURE.md) — proposta de stack, camadas, fluxos de coleta e salvamento, modelo de dados, segurança, testes e etapas de desenvolvimento.
- Este documento define os requisitos e decisões de produto; a arquitetura técnica detalha como implementá-los. Em caso de conflito, decisões de produto aprovadas neste documento prevalecem e o conflito deve ser resolvido antes de codificar.

## 1. Visão geral

O Sherlock Tube será uma extensão de navegador voltada à inteligência e análise de conteúdo do YouTube. A referência funcional inclui ferramentas como vidIQ e TubeBuddy, mas a proposta é construir uma solução própria que combine coleta de dados, histórico de métricas, análise estatística, inteligência artificial e um agente capaz de executar investigações em várias etapas.

A ferramenta não deverá ser apenas um painel de estatísticas. Seu propósito é ajudar o usuário a responder perguntas como:

- Quais assuntos estão ganhando popularidade?
- Quais vídeos apresentam desempenho muito acima do padrão do próprio canal?
- Quais canais estão crescendo mais rapidamente?
- Quais temas apresentam oportunidades de produção?
- Quais títulos e miniaturas parecem ter maior potencial de atrair cliques?
- O que os comentários revelam sobre os interesses do público?
- Quais características aparecem nos vídeos de melhor desempenho de determinado nicho?
- Que conteúdo vale a pena produzir considerando os dados disponíveis?

A extensão combinará informações públicas, dados privados autorizados do próprio canal, histórico coletado ao longo do tempo e análises realizadas por IA.

## 2. Objetivos principais

1. Transformar a página do YouTube em um ambiente de pesquisa e análise.
2. Disponibilizar informações relevantes sobre vídeos e canais sem exigir navegação constante entre ferramentas.
3. Construir histórico próprio de métricas para identificar crescimento, tendências e mudanças de desempenho.
4. Oferecer análises estatísticas e interpretativas com auxílio de IA.
5. Permitir pesquisas em linguagem natural por meio de um agente com acesso controlado às ferramentas da extensão.
6. Manter os dados do usuário em armazenamento local por padrão.
7. Permitir backup e restauração por arquivos ou serviços de nuvem.
8. Funcionar em diferentes navegadores a partir de uma única base de código.
9. Ser modular, extensível, seguro e sustentável para manutenção.

## 3. Funcionamento geral

A arquitetura conceitual será dividida em três camadas.

### 3.1. Camada de coleta

Responsável por obter informações do YouTube por meio de:

- Dados disponíveis diretamente na página, no DOM e nas informações públicas carregadas pelo próprio YouTube.
- YouTube Data API v3, somente após uma ação explícita do usuário que solicite a consulta.
- YouTube Analytics API, somente após solicitação explícita e autorização OAuth do proprietário do canal.
- Legendas e transcrições disponibilizadas pelo player, quando tecnicamente acessíveis.

A coleta de navegação é automática e temporária: serve para contextualizar o painel e permitir análises durante a sessão, mas não grava por si só dados no banco persistente. A persistência ocorre somente após confirmação do usuário na janela de salvamento. O Invidious não fará parte das fontes ou dependências do projeto.

### 3.2. Camada de processamento e inteligência

Responsável por transformar os dados coletados em informações úteis. Inclui:

- Processador estatístico.
- Motor de comparação.
- Analisador de tendências.
- Analisador de títulos e descrições.
- Analisador de miniaturas.
- Analisador de comentários.
- Sistema de palavras-chave.
- Estimador de desempenho.
- Gerenciador de provedores de IA.
- Agente de pesquisa e investigação.

Os cálculos matemáticos deverão ser realizados por código convencional sempre que possível. A IA ficará principalmente responsável por interpretação, contextualização, síntese e raciocínio.

### 3.3. Camada de apresentação

A interface principal será um **painel lateral nativo do navegador, aberto à direita**, independente do site visitado. O painel será a área de trabalho principal do Sherlock Tube; não será um dashboard separado nem uma interface injetada dentro da página do YouTube.

Responsável por apresentar:
- Painel lateral com navegação por botões em grade.
- Visão geral e contexto da página atual.
- Análises de vídeos e canais.
- Pesquisa, comparação, tendências e monitoramento.
- Transcrições completas com timestamps e cópia.
- Agente de IA.
- Configurações centralizadas, incluindo provedores de IA, API do YouTube e backup.
- Histórico, armazenamento, exportação e restauração.

A página do YouTube será uma fonte contextual: quando o usuário estiver em um vídeo ou canal, o painel identificará a página e apresentará os dados pertinentes. Em outros sites, o painel continuará disponível para pesquisas e análises que não dependam de uma página do YouTube.

## 4. Funcionalidades

### 4.1. Análise de vídeos

Ao abrir um vídeo, a extensão deverá identificar e apresentar os dados disponíveis:

- Título e descrição.
- Nome e identificador do canal.
- Identificador do vídeo.
- Data de publicação e duração.
- Miniatura.
- Visualizações.
- Curtidas e comentários, quando disponíveis.
- Tags, categoria e demais metadados, quando disponíveis.
- Informações públicas do canal.
- Legendas e transcrição, quando disponíveis.

A extensão deverá identificar automaticamente o vídeo atual e apresentar os dados públicos disponíveis por meio de coleta temporária. Poderá reutilizar dados temporários ainda recentes durante a navegação, evitando requisições redundantes. A navegação e a exibição no painel não deverão consultar nem gravar dados persistentes no banco. Dados previamente salvos poderão ser consultados como acervo local, mas não substituirão silenciosamente a coleta temporária atual.

### 4.2. Análise de canais

A ferramenta deverá permitir examinar canais públicos, incluindo:

- Nome, identificação e descrição.
- Data de criação, quando disponível.
- Número de inscritos.
- Total de visualizações.
- Quantidade de vídeos.
- Frequência de publicação.
- Vídeos recentes e vídeos mais populares.
- Desempenho individual dos vídeos.
- Crescimento observado pelo histórico da extensão.

Também deverá ser possível comparar dois ou mais canais, identificar diferenças de crescimento, assuntos de melhor desempenho e padrões de publicação. As informações obtidas durante a navegação serão temporárias; um canal somente será incorporado ao acervo persistente após confirmação explícita do usuário na janela **Salvar**.

### 4.3. Histórico de métricas

Este será um dos recursos centrais, mas o histórico persistente será construído somente para entidades que o usuário decidir salvar. A navegação normal não criará pontos históricos no banco. Quando o usuário confirmar o salvamento de um vídeo ou canal, o sistema registrará automaticamente as métricas disponíveis naquele momento. Em salvamentos posteriores, os dados atuais da entidade serão substituídos pelos valores mais recentes, enquanto os pontos anteriores de histórico de métricas serão preservados e um novo ponto será acrescentado.

O histórico permitirá calcular:

- Crescimento absoluto e percentual.
- Velocidade de crescimento.
- Média de visualizações por período.
- Aceleração ou desaceleração.
- Desempenho relativo.
- Evolução de canais e vídeos.

Exemplo ilustrativo:

| Vídeo | Primeira coleta | Segunda coleta | Terceira coleta |
|---|---:|---:|---:|
| Vídeo A | 10.000 | 13.000 | 18.000 |
| Vídeo B | 20.000 | 20.800 | 21.500 |

**Limitação:** não há garantia de acesso ao histórico completo de métricas públicas de concorrentes. O histórico próprio começa a ser construído a partir do momento em que a extensão realiza as primeiras coletas.

### 4.4. Identificação de vídeos fora da curva

A extensão deverá identificar conteúdos cujo desempenho seja significativamente superior ao padrão de seus respectivos canais. A análise poderá considerar:

- Visualizações atuais e idade do vídeo.
- Média de visualizações dos demais vídeos.
- Velocidade de crescimento.
- Relação entre visualizações e inscritos.
- Desempenho de vídeos semelhantes.
- Popularidade do assunto.
- Histórico disponível.

Não deverá utilizar somente a quantidade absoluta de visualizações: o contexto do canal e a idade do vídeo são essenciais.

### 4.5. Pesquisa de nichos e oportunidades

Recursos previstos:

- Encontrar canais de determinado segmento.
- Pesquisar vídeos por tema.
- Identificar assuntos recorrentes.
- Descobrir conteúdos com desempenho elevado.
- Encontrar canais emergentes.
- Identificar assuntos presentes em diferentes canais.
- Detectar oportunidades de produção.
- Comparar concorrentes.

A IA poderá analisar os resultados e apresentar oportunidades fundamentadas nos dados coletados.

### 4.6. SEO e palavras-chave

O módulo deverá oferecer:

- Análise de títulos e descrições.
- Identificação de palavras-chave encontradas.
- Extração de termos recorrentes.
- Comparação entre vídeos.
- Identificação de assuntos relacionados.
- Sugestões de palavras-chave.
- Análise de coerência entre título, descrição e conteúdo.
- Identificação de padrões em vídeos de bom desempenho.

A ferramenta deverá diferenciar palavras-chave efetivamente encontradas de sugestões produzidas pela IA.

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

O módulo avaliará o potencial de desempenho de um vídeo considerando:

- Título e miniatura.
- Nome e contexto do canal.
- Descrição e tema do vídeo.
- Coerência entre título e miniatura.
- Clareza da proposta.
- Capacidade de despertar interesse.
- Comparação com conteúdos semelhantes.
- Histórico de vídeos comparáveis.

Os resultados poderão incluir avaliação qualitativa, pontuação por critérios, pontos fortes e fracos, sugestões de melhoria, estimativa de potencial de CTR quando houver dados suficientes e nível de confiança.

**Distinção fundamental:**

- **CTR real:** depende de impressões e cliques. Esses dados são privados e exigem acesso autorizado ao canal.
- **Potencial estimado de CTR:** avaliação experimental baseada em características do conteúdo e referências comparáveis.

A extensão não deverá apresentar estimativas da IA como métricas reais. Quando não houver base suficiente para uma estimativa numérica, deverá apresentar somente avaliação qualitativa.

### 4.9. Legendas e transcrições

O módulo deverá obter e exibir a **transcrição completa** do vídeo em uma caixa de texto no painel lateral. Não deverá reproduzir legendas em tempo real nem sincronizar a transcrição com a reprodução do vídeo, pois essa função já é oferecida pelo próprio YouTube.

O módulo deverá permitir:
- Ativar ou desativar o recurso.
- Selecionar e salvar o idioma preferencial.
- Definir se a obtenção temporária da transcrição será automática quando um vídeo for identificado.
- Preservar e exibir os timestamps associados a cada trecho, quando fornecidos pela fonte.
- Selecionar e copiar manualmente qualquer parte do texto.
- Usar um botão **Copiar transcrição completa**, que copia o texto e os timestamps.
- Consultar o texto em uma caixa com rolagem vertical independente.
- Permitir incluir transcrições na janela **Salvar**; elas somente serão persistidas quando o usuário as selecionar e confirmar o salvamento.

Fluxo esperado:
1. O usuário abre um vídeo no YouTube.
2. A extensão identifica o vídeo e verifica o cache temporário da sessão e, quando aplicável, o acervo que o usuário já salvou.
3. Verifica as faixas de legenda/transcrição acessíveis.
4. Prioriza o idioma configurado e apresenta alternativas disponíveis quando necessário.
5. Obtém temporariamente o texto completo e os timestamps disponíveis.
6. Exibe a transcrição na seção própria do painel lateral; a persistência depende da seleção e confirmação na janela **Salvar**.

**Não implementar:** sincronização com o player, destaque automático da fala atual, rolagem automática conforme o vídeo avança, acompanhamento em tempo real ou clique em timestamp para comandar o player.

Quando a transcrição ou os timestamps não estiverem disponíveis, a interface deverá informar essa limitação. Não se deverá prometer extração para todos os vídeos; a disponibilidade depende das faixas acessíveis, do player e das permissões técnicas.

## 5. Inteligência artificial e agente

A IA será um dos principais diferenciais do projeto. Não deverá ser apenas um campo de conversa que recebe informações superficiais: terá acesso controlado às ferramentas internas da extensão.

### 5.1. Provedores previstos

Provedores inicialmente considerados:

- Kilo Gateway.
- OpenRouter.
- OpenAI.
- Google Gemini.
- Anthropic.
- Outros serviços compatíveis com a API OpenAI.

O Kilo Gateway deverá ser considerado entre os primeiros provedores a integrar. A arquitetura permitirá adicionar provedores sem modificar o restante da aplicação. Recursos específicos de cada API, como tool calling e streaming, deverão ser validados antes da integração.

### 5.2. Gerenciador de provedores

Deverá oferecer:

- Cadastro de chaves de API.
- Configuração de modelos.
- Seleção do provedor padrão.
- Seleção de modelos por tarefa.
- Múltiplas chaves por provedor, quando aplicável.
- Fallback para outro provedor.
- Tratamento de erros.
- Controle de limites.
- Monitoramento de consumo, quando os provedores disponibilizarem esses dados.

O fallback deverá respeitar limites e regras de cada serviço. Não deverá existir rotação de chaves para contornar cotas ou restrições.

### 5.3. Modos de operação

**Modo de análise rápida**

- Poucas chamadas de IA.
- Aproveitamento dos dados já armazenados.
- Cálculos realizados localmente.
- Respostas mais rápidas.
- Menor consumo de tokens.

**Modo agente**

1. Interpretar a solicitação.
2. Elaborar um plano de investigação.
3. Identificar ferramentas necessárias.
4. Verificar dados disponíveis.
5. Consultar o banco local.
6. Solicitar dados externos quando necessário.
7. Realizar cálculos.
8. Comparar resultados.
9. Identificar informações ausentes.
10. Fazer novas consultas quando justificadas.
11. Produzir relatório fundamentado.

A execução deverá ocorrer por etapas, com registro de progresso. O agente não deverá inventar informações quando não conseguir obtê-las.

### 5.4. Exemplo de investigação

Solicitação: “Analise os canais deste nicho, descubra quais vídeos estão crescendo mais rapidamente e identifique oportunidades de conteúdo.”

O agente deverá:

1. Interpretar o nicho.
2. Planejar a pesquisa.
3. Identificar canais relevantes.
4. Consultar vídeos desses canais.
5. Recuperar dados históricos disponíveis.
6. Calcular crescimento e desempenho relativo.
7. Identificar vídeos fora da curva.
8. Comparar títulos e temas.
9. Investigar padrões.
10. Produzir conclusões e oportunidades.

### 5.5. Planejamento, ferramentas e permissões

Antes de executar uma investigação, o agente deverá identificar:

- Ferramentas que pretende utilizar.
- Dados que pretende consultar.
- Quantidade provável de requisições.
- APIs envolvidas.
- Limites de cota.
- Possíveis custos financeiros.
- Informações já disponíveis localmente.

Quando a operação puder consumir cota significativa ou gerar custos, deverá solicitar confirmação antes de prosseguir. As ferramentas deverão possuir permissões delimitadas; a IA não terá acesso irrestrito ao navegador ou ao banco.

### 5.6. Separação entre cálculos e IA

O código realizará percentuais, médias, taxas de crescimento, diferenças, comparações, ordenação e identificação estatística de anomalias.

A IA será utilizada para interpretar resultados, explicar padrões, relacionar informações, identificar oportunidades, produzir hipóteses, elaborar recomendações e resumir conjuntos maiores de informações.

Essa separação reduz custos e evita delegar operações matemáticas simples ao modelo.

## 6. Fontes de dados e APIs

A extensão utilizará uma arquitetura híbrida, com separação explícita entre coleta temporária de navegação, consultas manuais às APIs e persistência autorizada pelo usuário.

### 6.1. Coleta pública durante a navegação

A extensão poderá ler informações que o próprio YouTube apresenta nas páginas relevantes — vídeos, canais, página inicial, resultados de pesquisa, playlists e Shorts. Essa coleta ocorrerá automaticamente, inclusive de forma parcial em segundo plano com o painel fechado e de forma mais completa quando o painel estiver aberto.

Os dados coletados pela navegação serão mantidos apenas em memória ou em cache temporário de sessão, conforme necessário para o funcionamento. Não serão gravados nas tabelas persistentes de vídeos, canais, análises ou histórico sem confirmação explícita na janela de salvamento. A coleta deverá respeitar limites técnicos, permissões do navegador e informações efetivamente expostas ao usuário.

### 6.2. YouTube Data API v3

A YouTube Data API v3 será consultada somente quando o usuário solicitar explicitamente uma operação que dependa dela, por exemplo por meio de uma ação de pesquisa, consulta ou enriquecimento de dados. Não haverá chamadas automáticas à Data API apenas porque o usuário abriu uma página ou abriu o painel.

A API poderá fornecer dados públicos estruturados adicionais, como tags, categorias, detalhes de canais, playlists, comentários e outros campos disponibilizados pelos endpoints e permissões aplicáveis. A aplicação precisará de uma API key configurada pelo usuário ou de outra estratégia de acesso oficialmente suportada.

Os resultados de uma consulta à API permanecerão temporários até que o usuário confirme o salvamento. Quando salvar, a janela permitirá escolher quais entidades e categorias persistir; os dados públicos já coletados e os dados da API disponíveis serão reunidos para as entidades selecionadas.

### 6.3. YouTube Analytics API

Será utilizada somente quando o usuário solicitar uma consulta de Analytics e após OAuth e autorização do proprietário do canal. Poderá disponibilizar impressões, CTR, retenção, tempo de exibição, receita e métricas de audiência, conforme permissões, relatórios e disponibilidade. A Data API pública não substitui a Analytics API e não concede acesso a métricas privadas de canais de terceiros.

Os resultados privados também serão temporários até que o usuário confirme o salvamento. Somente dados autorizados e efetivamente retornados poderão ser persistidos.

### 6.4. Extração de dados da página

A extensão poderá aproveitar informações que o próprio YouTube apresenta na página para melhorar a experiência e reduzir consultas desnecessárias.

A extração deverá ser modular, pois a estrutura interna do YouTube pode mudar. Endpoints internos não documentados não deverão ser tratados como dependência garantida ou estável.

### 6.5. Controle de cotas

O sistema deverá implementar:

- Cache temporário e reutilização de dados durante a sessão.
- Atualização inteligente da coleta pública temporária.
- Consultas à Data API e à Analytics API somente após solicitação explícita.
- Controle de frequência e agrupamento de consultas quando possível.
- Registro de consumo das APIs.
- Identificação de consultas redundantes.
- Ação manual para solicitar dados adicionais.
- Separação entre consultar dados e autorizar sua persistência.

Cotas e custos deverão ser verificados na documentação oficial vigente durante a implementação. Não se deve assumir que limites antigos permanecem válidos.

## 7. Banco de dados local

O banco será armazenado no próprio navegador, utilizando **IndexedDB + Dexie.js**. IndexedDB é o mecanismo de armazenamento estruturado do navegador; Dexie.js simplifica as operações de leitura e escrita. Não será necessário instalar ou executar um servidor de banco de dados separado.

### 7.1. Estrutura lógica prevista

| Tabela | Finalidade |
|---|---|
| videos | Dados atuais dos vídeos explicitamente salvos |
| channels | Dados atuais dos canais explicitamente salvos |
| statistics_history | Pontos históricos gerados em cada salvamento confirmado |
| ai_analyses | Análises que o usuário decidir salvar |
| subtitles | Transcrições e legendas incluídas em salvamentos confirmados |
| search_history | Pesquisas persistidas somente se houver opção explícita para isso |
| settings | Configurações |
| cache | Cache temporário, separado dos dados persistentes |
| jobs | Tarefas e investigações, conforme política de retenção |
| providers | Configurações dos provedores |
| backup_history | Histórico de backups |

A estrutura definitiva será estabelecida durante o projeto técnico.

### 7.2. Política de coleta, salvamento e persistência

A regra padrão será **coletar automaticamente, mas não persistir automaticamente**.

- **Navegação normal:** informações públicas de vídeos, canais, página inicial, resultados de pesquisa, playlists e Shorts poderão ser coletadas para exibição e análise temporária. Não serão gravadas no banco persistente.
- **Segundo plano:** com o painel fechado, a extensão poderá identificar páginas e coletar um conjunto básico de informações temporárias. Com o painel aberto, poderá realizar a coleta pública mais completa. Nenhuma dessas atividades autoriza persistência.
- **Consultas por API:** a YouTube Data API v3 e a YouTube Analytics API somente serão chamadas após solicitação explícita do usuário. Os resultados permanecem temporários até a confirmação de salvamento.
- **Botão Salvar:** ao ser acionado, abre sempre uma janela de seleção e confirmação. O usuário escolhe o que persistir, em vez de gravar automaticamente tudo o que estiver disponível.
- **Escopo de salvamento:** conforme o contexto, permitir salvar somente dados do vídeo, somente dados do canal, canal e vídeos relacionados, vídeos selecionados ou resultados selecionados de pesquisa/playlist. Categorias adicionais, como comentários, transcrições e análises, poderão ser incluídas ou excluídas na janela.
- **Conteúdo do salvamento:** para cada entidade selecionada, reunir e salvar os dados públicos disponíveis na coleta da página e os campos retornados pelas APIs que o usuário solicitou. Dados privados de Analytics somente serão incluídos quando houver autorização OAuth válida e o usuário selecionar essa categoria. Não preencher campos ausentes com suposições ou estimativas não identificadas.
- **Estimativa:** quando tecnicamente viável, a janela deverá informar quantidade de entidades e estimativa do espaço necessário antes da confirmação.
- **Sem salvamento implícito:** abrir páginas, abrir o painel, executar coleta pública ou consultar uma API não deve, isoladamente, gravar dados no acervo persistente.

Somente os dados selecionados e confirmados serão persistidos entre sessões. Limpar os dados da extensão, remover o perfil ou desinstalar a extensão poderá provocar perda dessas informações; por isso, o backup será importante.

### 7.3. Atualização dos registros e histórico

Vídeos e canais deverão possuir identificadores estáveis do YouTube como chaves únicas, evitando duplicatas.

Ao salvar novamente uma entidade já existente:
- Os campos atuais do vídeo ou canal serão substituídos pelos valores mais recentes disponíveis.
- Não serão criadas cópias duplicadas da mesma entidade.
- O histórico de métricas será preservado.
- Um novo ponto de histórico será acrescentado automaticamente com as métricas disponíveis no momento do salvamento confirmado.
- O histórico não será ampliado por visitas ou coletas temporárias que não tenham sido salvas.

A substituição dos dados atuais e a preservação do histórico são operações distintas. O salvamento deve ser transacional ou protegido contra falhas parciais, para não deixar entidades em estado inconsistente.

### 7.4. Cache temporário

O cache utilizado para navegação e exibição deverá ser separado das tabelas persistentes. Deve possuir política própria de expiração e limpeza, não ser tratado como acervo histórico e não ser incluído em backups como se fosse dado salvo pelo usuário, salvo se uma necessidade técnica específica for justificada.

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

Será criado um formato portátil, inicialmente com extensão própria, por exemplo `.ytib`. O arquivo poderá conter:

- Dados do banco.
- Metadados.
- Versão do formato.
- Manifesto.
- Informações de integridade.
- Dados necessários à restauração.

Também poderá haver exportação em JSON e CSV para interoperabilidade, sem criptografia.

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
    │ Comparar │ Tendênc. │ Monitor. │ Trans│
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

O painel estará disponível em qualquer site. Quando identificar uma página do YouTube, deverá reconhecer o contexto atual e carregar informações pertinentes ao vídeo, canal, busca ou Shorts, conforme o tipo de página e os recursos disponíveis.

Em outros sites, continuará acessível para pesquisas manuais, consulta ao banco local, comparação de canais e vídeos salvos, monitoramento, tendências, relatórios e uso do agente de IA com fontes autorizadas.

A identificação contextual deverá acompanhar navegação interna do YouTube (SPA) e mudanças de URL sem exigir recarregamento completo, quando tecnicamente possível.

### 10.4. Botões e módulos principais

A grade deverá contemplar, no mínimo:
1. **Visão geral** — resumo contextual, indicadores e atalhos.
2. **Vídeos** — análise detalhada do vídeo atual ou pesquisado.
3. **Canais** — perfil, catálogo e estatísticas.
4. **Pesquisa** — nichos, temas, palavras-chave e oportunidades.
5. **Comparação** — comparação entre vídeos e canais.
6. **Tendências** — assuntos em crescimento, saturação e lacunas.
7. **Monitoramento** — canais acompanhados e novos vídeos.
8. **Transcrição** — texto completo, timestamps e botão de cópia.
9. **Agente IA** — investigações e relatórios em várias etapas.
10. **Configurações** — preferências, integrações e administração.

A ordem e a visibilidade dos botões deverão ser personalizáveis. Configurações deverá permanecer acessível mesmo que o usuário oculte os demais módulos. Ocultar um botão não apaga os dados associados nem desativa automaticamente funções em segundo plano.

### 10.5. Configurações centralizadas

A seção **Configurações** deverá organizar opções em páginas ou subseções próprias, evitando uma única tela extensa.

**A. Provedores de IA**
- Cadastro e edição de provedores, incluindo Kilo Gateway, OpenRouter, OpenAI, Google Gemini, Anthropic e endpoints compatíveis com a API OpenAI.
- Cadastro, teste, ativação e desativação de chaves de API.
- Múltiplas chaves por provedor quando permitido pelo serviço.
- Seleção do provedor e modelo padrão e seleção de modelos por tarefa.
- Prioridade e regras de fallback.
- Limites de consumo, alertas e cotas, quando disponíveis.
- Exibição de erros de autenticação, indisponibilidade e limites atingidos.
- Nunca exibir chaves completas após o cadastro; oferecer substituição e remoção com confirmação.
- Não rotacionar chaves para contornar limites ou políticas do provedor.

**B. API do YouTube**
- Campo para configurar a chave da YouTube Data API v3.
- Teste de conexão e indicação de configuração válida/inválida.
- Exibição de informações de quota e consumo somente quando a API/documentação fornecer dados confiáveis.
- Configuração de cache, frequência e comportamento de atualização.
- Área separada para futura conexão OAuth da YouTube Analytics API.
- Explicação clara de que API key para dados públicos e OAuth para dados privados são mecanismos diferentes.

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
- Frequência de coleta pública temporária e atualização.
- Configurações de cache temporário e seus limites.
- Preferências padrão da janela Salvar, sem eliminar a confirmação explícita antes de cada gravação.
- Categorias permitidas para salvamento: vídeos, canais, vídeos relacionados, comentários, transcrições e análises.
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
- Cards compactos de métricas relevantes, com indicação da origem e natureza do dado (API, página, cálculo local ou estimativa).
- Ações rápidas para analisar vídeo, analisar canal, comparar e consultar o agente.
- Área de oportunidades identificadas, tendências ou alertas relevantes.
- Sem página do YouTube reconhecida, apresentar estado neutro com atalhos para pesquisa e consulta ao acervo local, sem dados fictícios.

Números usados em protótipos visuais são apenas exemplos e jamais poderão aparecer como dados reais na aplicação.

### 10.7. Ações predefinidas

A interface poderá oferecer ações rápidas: analisar desempenho, analisar SEO, avaliar título e miniatura, identificar potencial de crescimento, comparar vídeos, analisar comentários, investigar canal e identificar oportunidades.

### 10.8. Perguntas em linguagem natural

Haverá um campo para perguntas livres, por exemplo:
- “Quais são os vídeos mais promissores deste canal?”
- “Compare este canal com os três concorrentes que mais crescem.”
- “Encontre vídeos deste nicho que estejam crescendo acima da média.”
- “Analise os comentários e descubra quais assuntos despertam mais interesse.”

A IA deverá interpretar o pedido e selecionar as ferramentas necessárias.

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

- Nenhuma chave de API será incluída no repositório.
- Credenciais deverão ser configuradas pelo usuário.
- Permissões de navegador serão restritas ao necessário.
- OAuth será utilizado para serviços que exigem autorização.
- Dados privados não serão coletados sem autorização.
- A extensão informará quando dados forem enviados a serviços externos.
- O usuário controlará o histórico armazenado.
- Backups em nuvem serão criptografados antes do envio.
- O agente terá ferramentas e permissões delimitadas.

O armazenamento local do navegador não é automaticamente criptografado. IndexedDB e storage local não devem ser tratados como cofres de credenciais. A proteção de chaves e tokens exigirá decisões específicas de segurança.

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
| YouTube Data Collector | Coleta de informações |
| YouTube API Manager | Integração com APIs oficiais |
| Database Manager | Banco local |
| Statistics Engine | Cálculos e métricas |
| Channel Analyzer | Análise de canais |
| Video Analyzer | Análise de vídeos |
| Trend Analyzer | Tendências e crescimento |
| SEO Analyzer | Títulos, descrições e palavras-chave |
| Comments Analyzer | Análise de comentários |
| Performance Estimator | Estimativas de desempenho |
| Subtitle Manager | Legendas e transcrições |
| AI Provider Manager | Provedores de IA |
| AI Agent Engine | Planejamento e execução de investigações |
| Quota Manager | Controle de cotas e consumo |
| Cloud Backup Manager | Backup e restauração |
| Settings Manager | Configurações |
| UI Manager | Interfaces e painéis |

A separação permitirá desenvolver, testar e atualizar funcionalidades sem comprometer toda a aplicação.

## 15. Principais limitações e riscos técnicos

### 15.1. Mudanças no YouTube

A estrutura das páginas pode mudar e comprometer métodos de extração. **Mitigação:** separar coletores, testar alterações e priorizar APIs oficiais quando adequadas.

### 15.2. Limites das APIs

A API do YouTube possui cotas e restrições. **Mitigação:** cache, atualização inteligente e controle de consumo.

### 15.3. Histórico de concorrentes

Não há garantia de acesso retroativo ao histórico de visualizações de concorrentes. **Mitigação:** começar a registrar métricas desde a primeira coleta.

### 15.4. Dados privados

Retenção, impressões, CTR real e receita exigem autorização e acesso aos dados do canal. **Mitigação:** OAuth e YouTube Analytics API.

### 15.5. Legendas

Nem todos os vídeos oferecem faixas acessíveis ou timestamps utilizáveis. **Mitigação:** múltiplas estratégias de obtenção e tratamento de indisponibilidade.

### 15.6. Provedores de IA

Serviços podem alterar modelos, preços, cotas e recursos de API. **Mitigação:** arquitetura independente de provedor e adaptadores específicos.

### 15.7. Segurança das credenciais

Chaves armazenadas em uma extensão podem ser acessíveis ao ambiente local e ao próprio usuário. **Mitigação:** armazenamento cuidadoso, permissões restritas e transparência sobre os limites de proteção.

### 15.8. Compatibilidade

Chrome e Firefox apresentam diferenças operacionais. **Mitigação:** camada de compatibilidade e testes separados.

## 16. Estratégia de implementação

O desenvolvimento deverá ocorrer por etapas, evitando construir todos os módulos simultaneamente.

### Fase 1 — Fundação

- Criar o repositório.
- Configurar TypeScript.
- Configurar WXT e Vite.
- Preparar builds Chrome e Firefox.
- Criar estrutura modular.
- Implementar configurações básicas.
- Criar camada de compatibilidade.

### Fase 2 — Banco e coleta

- Implementar IndexedDB e Dexie.js.
- Criar tabelas.
- Implementar coleta de informações de vídeos e canais.
- Criar cache.
- Criar histórico de métricas.

### Fase 3 — Painel contextual

- Detectar páginas de vídeos e canais.
- Integrar interface ao YouTube.
- Exibir informações coletadas.
- Implementar atualização manual.
- Integrar painel de legendas.

### Fase 4 — Análise estatística

- Calcular crescimento.
- Comparar vídeos e canais.
- Identificar vídeos fora da curva.
- Implementar análise de tendências.

### Fase 5 — Inteligência artificial

- Criar área de configurações de provedores de IA no painel.
- Criar gerenciador de provedores.
- Integrar Kilo Gateway.
- Integrar OpenRouter.
- Preparar adaptadores adicionais.
- Criar modo de análise rápida.
- Implementar agente.
- Criar sistema de ferramentas e permissões.
- Implementar controle de consumo.

### Fase 6 — Análises especializadas

- SEO.
- Palavras-chave.
- Comentários.
- Estimativa de desempenho.
- Análise de miniaturas.
- Pesquisa de oportunidades.

### Fase 7 — Backup

- Criar área de configurações de backup no painel.
- Implementar exportação.
- Implementar criptografia.
- Integrar Google Drive.
- Integrar Dropbox.
- Implementar retenção de duas versões.
- Implementar restauração segura.

### Fase 8 — Estabilização e distribuição

- Testes de compatibilidade.
- Correções.
- Documentação.
- Política de privacidade.
- Preparação das versões públicas.
- Publicação no GitHub e nas lojas.

A ordem poderá ser ajustada conforme dependências técnicas identificadas durante o desenvolvimento.

## 17. Diretrizes arquiteturais

As seguintes diretrizes deverão orientar o desenvolvimento:

1. Uma única base de código para os navegadores suportados.
2. Arquitetura modular.
3. TypeScript como linguagem principal.
4. WXT e Vite para desenvolvimento e builds.
5. IndexedDB e Dexie.js para armazenamento.
6. Dados persistidos localmente somente após seleção e confirmação explícita do usuário; a coleta de navegação é temporária por padrão.
7. APIs oficiais sempre que forem adequadas.
8. Extração da página como mecanismo complementar.
9. Cálculos estatísticos realizados pelo código.
10. IA utilizada para interpretação e investigação.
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
- Prazo e política de retenção do cache temporário.
- Limites padrão de volume e retenção para comentários, transcrições e outros conteúdos textuais salvos.
- Limites de consumo configuráveis.
- Critérios estatísticos para identificar vídeos fora da curva.
- Critérios de calibração das estimativas de CTR.
- Escopo exato da primeira versão pública.
- Viabilidade e condições de integração com Proton Drive.

Esses pontos deverão ser validados antes de sua implementação definitiva.

## 19. Benchmarking e funcionalidades adicionais identificadas

Foi realizada uma análise documental de projetos públicos relacionados à inteligência e análise de YouTube, incluindo TubeScope, YouTube Intel, OpenTube SEO, TubeIQ, Open-vidIQ e VidMetrics. Os recursos abaixo foram identificados em documentação pública dos respectivos projetos; não significa que tenham sido executados ou validados funcionalmente.

### 19.1. Alta prioridade
- Monitoramento configurável de canais concorrentes.
- Notificações de novos vídeos publicados por canais monitorados.
- Identificação de canais emergentes e vídeos promissores (hidden gems).
- Detecção de saturação de temas e lacunas de conteúdo.
- Heatmap de dias e horários de publicação, calculado a partir dos dados coletados.
- Comparação de desempenho entre Shorts e vídeos longos.
- Exportação de resultados em CSV e JSON.
- Relatório estatístico completo por canal, com distribuição, médias, medianas, frequência e outliers.

### 19.2. Prioridade intermediária
- Indicadores de desempenho em miniaturas e listagens, com métricas e critérios transparentes.
- Dossiê exportável de canal em Markdown/JSON, com metadados, vídeos, estatísticas, links de miniaturas e transcrições opcionais.
- Sugestões/autocomplete de termos de pesquisa, quando houver fonte adequada.
- Comparação visual de miniaturas.
- Análise de duração, frequência e consistência de publicação.
- Benchmarking entre canais do mesmo nicho.
- Score de momentum, com fórmula e componentes explicados.

### 19.3. Posterior ou opcional
- Geração assistida de títulos, descrições e tags.
- Score heurístico de SEO com critérios transparentes.
- Relatórios compartilháveis.
- Estimativas de receita ou monetização somente como inferências claramente rotuladas, nunca como dados oficiais.

### 19.4. Diferenciais a preservar
- Agente de IA com planejamento de investigações, uso controlado de ferramentas e cruzamento de dados em várias etapas.
- Gestão multiprovedor de IA, com seleção de modelos por tarefa, limites e fallback respeitando as regras dos serviços.
- Banco local estruturado e histórico reutilizável.
- Backup manual criptografado em nuvem e restauração segura.
- Rastreabilidade da origem de cada dado: API, página, cálculo local ou estimativa de IA.
- Transcrição integral em caixa de texto, com timestamps e botão de cópia, sem sincronização com a reprodução.

## 20. Resultado esperado

Ao final do desenvolvimento, a extensão deverá funcionar como uma plataforma de inteligência para YouTube integrada ao navegador.

O usuário poderá navegar pelo YouTube, consultar informações de vídeos e canais, acompanhar métricas, pesquisar concorrentes, analisar tendências, examinar legendas e comentários e utilizar IA para conduzir investigações complexas.

A aplicação deverá aproveitar o histórico que ela própria coleta, sem depender exclusivamente de informações instantâneas. Os dados permanecerão sob controle do usuário, com possibilidade de exportação, backup e restauração.

A arquitetura deverá permitir que novos provedores de IA, fontes de dados e módulos sejam adicionados futuramente sem exigir uma reescrita completa.

**A proposta central é construir uma ferramenta de inteligência para YouTube, não apenas mais um painel de estatísticas.**

---

## Observação sobre o status deste documento

Este arquivo registra a visão e a especificação do Sherlock Tube, incluindo decisões de produto e a referência visual aprovadas até o momento. Ele não afirma que as funcionalidades já estejam implementadas. Todas as integrações, cotas, permissões, métodos de extração e escolhas tecnológicas deverão ser validados durante a implementação. Requisitos poderão ser refinados à medida que o repositório evoluir.

---

## Decisões técnicas complementares após auditoria (28/12/2026)

Esta seção resume as decisões técnicas que refinam a visão do produto. Para detalhes de implementação, critérios de aceite e referências, consultar [TECHNICAL-ARCHITECTURE.md — Seção 21](./TECHNICAL-ARCHITECTURE.md#21-decisões-técnicas-resultantes-da-auditoria-28122026). Em caso de divergência, a Seção 21 da arquitetura técnica prevalece sobre descrições técnicas anteriores deste documento.

### Compatibilidade e validação antecipada

- Chrome e Firefox continuam sendo os primeiros navegadores-alvo, mas seus painéis laterais exigem adaptadores próprios: `sidePanel` no Chromium e `sidebarAction`/configuração correspondente no Firefox.
- WXT, React, TypeScript e Dexie.js continuam como stack recomendada, ainda sujeita à prova de conceito antes de ser consolidada.
- A primeira etapa técnica deverá validar os painéis, comunicação entre contextos, coleta SPA, armazenamento temporário e uma prova de conceito OAuth nos dois navegadores. OAuth/Analytics completo permanece em etapa posterior.
- Playwright será usado onde o suporte a extensões for comprovado, especialmente em Chromium. Firefox terá estratégia de teste própria; não presumir equivalência automática entre os dois ambientes.

### Coleta, cache e persistência

- A coleta parcial em segundo plano continua sendo requisito, mesmo com o painel fechado. Abrir o painel permite coleta mais completa.
- Toda coleta de navegação e todo resultado de API permanecem temporários até o usuário selecionar e confirmar o salvamento.
- O cache é efêmero e separado do banco persistente; não é uma tabela do acervo, não entra em backup e pode ser descartado sem afetar os dados salvos. TTL e limites serão definidos por benchmark.
- Salvamentos pequenos devem ser transacionais. Operações volumosas devem usar jobs em lotes, checkpoints e recuperação após suspensão/reinício, sem manter transações abertas durante rede ou processamento externo.
- A repetição técnica da mesma operação deve ser idempotente. Uma nova confirmação legítima deve continuar acrescentando um novo ponto ao histórico.
- O histórico deve distinguir instante de observação, instante de salvamento, origem e identificador da operação. Estimativas de IA nunca serão apresentadas como métricas oficiais.

### Fontes, APIs e segurança

- Comentários e transcrições são recursos distintos e não têm disponibilidade universal. A extensão deve informar a fonte e diferenciar indisponibilidade, ausência de faixa, falta de consulta e erro.
- A YouTube Data API v3 continua sendo acionada somente por solicitação explícita. O controle de quota deverá considerar endpoint, paginação, estimativa e consumo conhecido, com valores revisáveis conforme a documentação oficial.
- A arquitetura OAuth será validada cedo, mas a conexão do YouTube Analytics e as consultas privadas permanecem condicionadas à autorização do proprietário do canal.
- Conteúdo de páginas é entrada não confiável; content scripts não recebem credenciais. Mensagens entre contextos são validadas. O armazenamento local do navegador não será descrito como cofre de segredos.

### Sequência incremental revisada

A ordem técnica passa a ser: **Etapa 0 — prova de compatibilidade e riscos críticos; Etapa 1 — coleta pública mínima e painel vertical; Etapa 2 — banco, salvamento e histórico; Etapa 3 — painel contextual completo; Etapa 4 — YouTube Data API; Etapa 5 — análises e agente IA; Etapa 6 — YouTube Analytics OAuth; Etapa 7 — backup e restauração; Etapa 8 — estabilização e distribuição.**

Essa sequência organiza a implementação sem reduzir o escopo aprovado do Sherlock Tube. Cada etapa deverá entregar uma capacidade utilizável, ter critérios de aceite e preservar as regras de produto: coleta temporária por padrão, persistência somente com confirmação e nenhuma operação destrutiva sem autorização.
