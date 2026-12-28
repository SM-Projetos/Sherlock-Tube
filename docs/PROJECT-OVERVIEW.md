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

A plataforma deverá encontrar vídeos fora da curva — inclusive de canais pequenos ou pouco conhecidos —, identificar padrões que mereçam investigação e coletar dados desses vídeos para análise. Não deverá se limitar a analisar URLs que o usuário já conhece, abriu ou salvou.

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
5. Construir histórico próprio de métricas para observar evolução e velocidade de crescimento quando houver medições repetidas.
6. Disponibilizar informações relevantes sobre vídeos e canais sem exigir navegação constante entre ferramentas.
7. Permitir pesquisas em linguagem natural por meio de agentes com acesso controlado às ferramentas da extensão.
8. Manter os dados do usuário em armazenamento local por padrão, com backup e restauração sob controle do usuário.
9. Funcionar em diferentes navegadores a partir de uma base de código modular, segura e sustentável.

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

### 4.4. Descoberta e identificação de vídeos fora da curva

A extensão deverá oferecer uma ferramenta de descoberta ativa. O usuário poderá pesquisar por palavra-chave, assunto, nicho, canal, idioma, região e período, e receber uma lista de vídeos candidatos à análise. A descoberta não dependerá de o usuário já conhecer, abrir ou salvar os vídeos previamente.

A ferramenta deverá procurar e classificar, sem confundir, pelo menos três fenômenos:

- **Vídeo popular:** possui volume absoluto elevado de visualizações. Popularidade isolada não comprova desempenho excepcional.
- **Vídeo fora da curva:** apresenta desempenho muito superior ao padrão de um grupo comparável — por exemplo, em relação aos outros vídeos do próprio canal ou a vídeos semelhantes do mesmo nicho, formato e faixa de idade.
- **Vídeo em aceleração/tendência:** demonstra crescimento recente acima do padrão. A velocidade ou aceleração só poderá ser afirmada quando houver medições em instantes distintos ou outra fonte temporal confiável.

A análise deverá considerar, quando disponíveis:
- visualizações atuais e idade do vídeo;
- mediana, distribuição e faixa típica de visualizações dos demais vídeos do canal;
- desempenho relativo a vídeos comparáveis por tema, formato, idioma, região e período;
- relação entre visualizações e inscritos, como indicador contextual e não como medida de alcance ou CTR;
- frequência e consistência de publicação do canal;
- histórico de observações coletado pelo Sherlock Tube;
- sinais de crescimento recente, somente quando houver observações temporais suficientes;
- disponibilidade e qualidade da amostra usada como referência.

A classificação não deverá depender de um único número nem de um limite universal de visualizações. Sempre que possível, usar estatísticas robustas, como mediana, percentis e desvios relativos, para reduzir distorções causadas por poucos vídeos virais. A fórmula e os pesos de qualquer score deverão ser documentados, explicáveis e configuráveis após validação com conjuntos reais.

A ferramenta deverá informar por que um vídeo foi sinalizado, quais referências foram usadas, quantos vídeos compõem a amostra, quais campos estavam ausentes e qual é o nível de confiança. Se não houver amostra comparável suficiente, apresentar “candidato promissor” ou “dados insuficientes”, em vez de afirmar que é um outlier confirmado.

A relação visualizações/inscritos é apenas uma heurística: inscritos não equivalem a impressões, a contagem pública pode ser arredondada ou oculta e formatos diferentes têm dinâmicas distintas. Não inferir CTR, alcance, retenção ou velocidade de crescimento a partir de visualizações isoladas.

O usuário deverá poder abrir um candidato, inspecionar os dados coletados e selecionar quais vídeos, canais, comentários e demais informações deseja salvar. A descoberta e a análise temporária não devem persistir dados automaticamente; a regra de confirmação de salvamento continua válida.

### 4.5. Pesquisa de nichos, concorrentes e oportunidades

Recursos previstos:
- pesquisar vídeos por termos, perguntas, temas e nichos;
- descobrir canais relacionados e canais emergentes;
- localizar vídeos populares, candidatos fora da curva e vídeos em aceleração;
- filtrar por idioma, região, período, duração/formato, canal e outros critérios que a fonte permitir;
- comparar vídeos de diferentes canais e identificar assuntos recorrentes;
- detectar lacunas de conteúdo, saturação temática e ângulos pouco explorados;
- acompanhar canais selecionados e identificar novas publicações, mediante configuração do usuário;
- permitir que o usuário refine a pesquisa e selecione os resultados para coleta aprofundada.

A busca deverá combinar fontes e estratégias compatíveis com as permissões disponíveis. A YouTube Data API pode localizar recursos e ordenar resultados por visualizações, mas a lista de pesquisa não fornece, sozinha, todo o conjunto de estatísticas necessário à análise comparativa. Os IDs encontrados deverão ser enriquecidos por consultas apropriadas de vídeos e canais. A pesquisa também poderá aproveitar resultados e dados públicos expostos nas páginas do YouTube, respeitando as limitações técnicas e sem depender de endpoints internos não documentados.

A IA poderá interpretar os resultados e sugerir oportunidades, mas deverá receber evidências estruturadas e limitações da coleta. Não poderá inventar dados ausentes nem tratar a ordenação da busca como prova de desempenho fora da curva.

### 4.6. SEO, posicionamento e recomendações de conteúdo

Este módulo representa o objetivo principal do Sherlock Tube. Deverá transformar dados de vídeos, canais, pesquisas, concorrentes e histórico em recomendações acionáveis.

A análise deverá oferecer:
- identificação de termos e palavras-chave observados nas fontes;
- agrupamento de termos, perguntas e assuntos relacionados;
- comparação de títulos, descrições e temas de vídeos de referência;
- identificação de padrões recorrentes em vídeos com desempenho excepcional;
- análise de intenção de busca, adequação ao público e coerência entre promessa, título, descrição e conteúdo;
- identificação de lacunas, saturação e oportunidades de diferenciação;
- sugestões de palavras-chave e tags, sempre separadas dos termos efetivamente observados.

A IA deverá produzir, quando solicitada e com base no contexto disponível:
1. **Tags:** lista priorizada, distinguindo termos observados de sugestões geradas.
2. **Título:** alternativas com justificativa de SEO, clareza, intenção e potencial de clique, sem prometer CTR.
3. **Descrição:** texto estruturado, natural e coerente com o vídeo, com termos relevantes sem repetição artificial.
4. **Thumbnail/capa:** briefing visual com conceito, composição, foco, elementos, contraste e eventual texto curto; a geração de imagem é uma capacidade separada e não presumida.
5. **Tema:** sugestões de assuntos, ângulos, perguntas e diferenciação com base nas oportunidades encontradas.
6. **Roteiro:** estrutura, gancho, desenvolvimento, transições e encerramento, alinhados ao público, formato, duração e objetivo informados.

As recomendações deverão indicar justificativas, evidências utilizadas, limitações e grau de confiança. A ferramenta deverá distinguir claramente dado observado, cálculo determinístico, inferência e conteúdo criativo produzido pela IA. Não prometer posicionamento, visualizações, retenção ou resultados garantidos.

O perfil do canal — público, idioma, nicho, formato, duração, estilo editorial e objetivos — deverá ser informado pelo usuário ou obtido de configuração explícita. A IA não deverá presumir esses atributos sem sinalizar a hipótese.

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
2. A extensão identifica o vídeo e consulta o `NavigationCache` efêmero e, quando aplicável, o acervo que o usuário já salvou.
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
11. Preparar recomendações de tags, títulos, descrições, thumbnails, temas e roteiros conforme solicitado.
12. Produzir relatório fundamentado, com evidências, limitações e confiança.

A execução deverá ocorrer por etapas, com registro de progresso. O agente não deverá inventar informações quando não conseguir obtê-las.

### 5.4. Exemplo de investigação

Solicitação: “Pesquise este nicho, encontre vídeos fora da curva e identifique oportunidades de SEO e novos conteúdos.”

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

### 5.7. Contrato das análises e recomendações de IA

Cada análise deverá receber um pacote de contexto mínimo e estruturado, específico para a tarefa, contendo dados relevantes, origem, instante de observação, precisão, amostra de comparação, cálculos já realizados e limitações conhecidas. Não enviar indiscriminadamente todo o banco ou todo o histórico ao modelo.

A saída deverá separar: (a) fatos observados com referência aos registros/fontes; (b) métricas calculadas pelo código e sua fórmula; (c) inferências e hipóteses da IA; e (d) propostas criativas. Recomendações de tags, títulos, descrições, thumbnails, temas e roteiros deverão conter justificativa e vínculo com as evidências usadas. Quando faltarem dados, a IA deverá declarar a lacuna e reduzir o grau de confiança, em vez de completar com fatos inventados.

O contexto enviado a cada provedor deverá respeitar limites de tokens, custo, privacidade e consentimento. A interface deverá informar quais categorias de dados serão transmitidas ao serviço externo, especialmente comentários, transcrições e dados privados do canal. O usuário deverá poder revisar ou limitar esse envio conforme as configurações e permissões aplicáveis.

### 5.8. Parâmetros do canal e do público

As análises de conteúdo deverão considerar, quando fornecidos, nicho, público-alvo, idioma, região, formato (Shorts, vídeo longo ou transmissão), duração desejada, estilo editorial, objetivo do vídeo e recursos de produção disponíveis. A ausência desses parâmetros deverá ser tratada como incerteza explícita; a IA poderá solicitar esclarecimento ou apresentar alternativas condicionais.

## 6. Fontes de dados e APIs

A extensão utilizará uma arquitetura híbrida, com separação explícita entre coleta temporária de navegação, consultas manuais às APIs e persistência autorizada pelo usuário.

### 6.1. Coleta pública durante a navegação

A extensão poderá ler informações que o próprio YouTube apresenta nas páginas relevantes — vídeos, canais, página inicial, resultados de pesquisa, playlists e Shorts. Essa coleta ocorrerá automaticamente, inclusive de forma parcial em segundo plano com o painel fechado e de forma mais completa quando o painel estiver aberto.

Os dados temporários serão mantidos exclusivamente pelo serviço único `NavigationCache`, em memória no background/service worker; não haverá cache em IndexedDB nem em `storage.session`. A suspensão/reinicialização do worker apaga o cache e provoca nova coleta sob demanda. Não serão gravados nas tabelas persistentes de vídeos, canais, análises ou histórico sem confirmação explícita na janela de salvamento. A coleta deverá respeitar limites técnicos, permissões do navegador e informações efetivamente expostas ao usuário.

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

A regra padrão será **coletar automaticamente, mas não persistir automaticamente**.

- **Navegação normal:** informações públicas poderão ser coletadas para exibição e análise temporária, sem gravação no banco persistente.
- **Segundo plano:** a coleta parcial deve funcionar independentemente de o painel estar aberto ou fechado. A visibilidade do painel não é pré-requisito para coleta nem fonte de verdade do estado da aplicação.
- **Painel aberto:** ao montar, a interface solicita explicitamente uma coleta mais completa do contexto atual.
- **Consultas por API:** Data API e Analytics API somente serão chamadas após solicitação explícita. Os resultados permanecem temporários até confirmação de salvamento.
- **Botão Salvar:** abre sempre uma janela de seleção e confirmação. Nenhum evento de navegação, abertura do painel ou consulta de API autoriza persistência por si só.
- **Escopo:** conforme o contexto, permitir selecionar vídeo, canal, canal e vídeos relacionados, vídeos específicos ou resultados de pesquisa/playlist. Comentários, transcrições e análises são categorias opcionais e condicionadas à disponibilidade e permissões reais.
- **Dados ausentes:** não preencher campos ausentes com suposições, zeros ou estimativas não identificadas.
- **Estimativa:** quando tecnicamente viável, informar quantidade de entidades e espaço aproximado antes da confirmação.

Somente dados selecionados e confirmados serão persistidos entre sessões.

### 7.3. Atualização, transações e histórico

IDs estáveis do YouTube evitam duplicatas. Ao salvar novamente uma entidade, os campos atuais são atualizados e o histórico anterior é preservado.

O salvamento pequeno usa uma transação IndexedDB curta. Operações volumosas usam jobs em lotes e checkpoints recuperáveis. Nenhuma transação pode aguardar rede, mensagens entre contextos, I/O externo, IA, timers ou interação humana: preparação ocorre antes do commit; notificação e atualização da UI ocorrem depois.

Cada confirmação recebe um `operationId`. Repetições técnicas da mesma operação não podem duplicar registros nem pontos históricos; uma nova confirmação explícita é uma nova operação e pode gerar novo ponto.

Cada métrica deve preservar origem, texto/valor bruto quando extraído do DOM, valor normalizado, unidade, precisão observável, `observedAt` (instante de leitura) e `savedAt` (instante de persistência). Valores abreviados/arredondados não podem ganhar dígitos inferidos; ausência não é zero. Sem timestamp confiável, não criar ponto temporal exato. Estimativas de IA ficam separadas das métricas observadas.

### 7.4. Cache temporário

O cache é um único serviço lógico, `NavigationCache`, em memória no background/service worker. Não usa IndexedDB nem `storage.session`. Limites iniciais: 32 MiB no total, 2 MiB por item, 200 itens e TTL de 5 minutos; descarte de expirados e LRU; item excedente é rejeitado sem truncamento silencioso. A suspensão/reinicialização do worker apaga o cache e permite nova coleta sob demanda. Esses limites internos podem ser reduzidos após benchmark; cache nunca entra no histórico ou backup.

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

Esta é a mesma sequência canônica definida na [Seção 21.12 da arquitetura técnica](./TECHNICAL-ARCHITECTURE.md#2112-sequência-canônica-de-implementação). Não manter fases paralelas ou uma ordem alternativa neste documento.

1. **Etapa 0 — Compatibilidade e riscos críticos:** builds Chrome/Firefox, painéis, mensageria, navegação SPA, recuperação após suspensão, IndexedDB mínimo, cache limitado e prova OAuth por navegador.
2. **Etapa 1 — Coleta pública mínima e painel vertical:** detectar contextos prioritários, coletar dados públicos disponíveis e exibir proveniência/indisponibilidade, sem persistência automática.
3. **Etapa 2 — Banco, primeiro salvamento e exportação local:** seleção/confirmação, deduplicação, histórico preciso, jobs para operações volumosas e exportação/importação JSON versionada com validação e confirmação.
4. **Etapa 3 — Painel contextual completo:** ferramentas, configurações, pesquisa, playlists, Shorts e recursos textuais conforme fontes e permissões validadas.
5. **Etapa 4 — YouTube Data API v3:** chave do usuário, consultas explícitas, orçamento por endpoint, preferência por IDs conhecidos, paginação e alertas.
6. **Etapa 5 — Análises e agente IA:** cálculos determinísticos, interpretação IA e integração inicial de um provedor extensível.
7. **Etapa 6 — YouTube Analytics OAuth:** somente após aprovação da prova de conceito e validação de redirects, escopos e políticas.
8. **Etapa 7 — Backup e restauração:** backup criptografado, integridade, retenção e restauração segura, sem segredos exportados.
9. **Etapa 8 — Estabilização e distribuição:** compatibilidade, testes, acessibilidade, documentação, privacidade e publicação.

A ordem só poderá mudar mediante justificativa técnica registrada, sem remover requisitos aprovados.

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
- Validação por benchmark dos limites iniciais de cache já especificados na Seção 7.4; os testes podem reduzi-los.
- Limites padrão de volume e retenção para comentários, transcrições e outros conteúdos textuais salvos.
- Limites de consumo configuráveis.
- Critérios estatísticos e grupos de referência para identificar vídeos fora da curva.
- Parâmetros configuráveis de descoberta (idioma, região, período, nicho, formato e tamanho de canal).
- Esquema estruturado de saída, avaliação e calibração das recomendações de IA.
- Critérios de calibração das estimativas de CTR.
- Escopo exato da primeira versão pública.
- Viabilidade e condições de integração com Proton Drive.

Esses pontos deverão ser validados antes de sua implementação definitiva.

## 19. Prioridades de produto consolidadas

As funcionalidades abaixo devem ser priorizadas conforme sua contribuição para o objetivo central, e não apenas pela facilidade de implementação.

### 19.1. Núcleo prioritário
- Descoberta de vídeos por tema, palavra-chave, nicho e canal.
- Identificação explicável de vídeos fora da curva e candidatos promissores.
- Coleta e enriquecimento de dados dos vídeos e canais selecionados.
- Comparação entre vídeos e grupos de referência.
- Análise de SEO e oportunidades de conteúdo com IA.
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
- Gestão multiprovedor de IA, com seleção de modelos por tarefa, limites e fallback respeitando as regras dos serviços.
- Banco local estruturado e histórico reutilizável.
- Backup manual criptografado em nuvem e restauração segura.
- Rastreabilidade da origem de cada dado: API, página, cálculo local ou estimativa de IA.
- Processamento incremental, coleta sob demanda e baixo consumo de recursos.

A lista de funcionalidades não substitui validação técnica: cada fonte, endpoint, permissão, custo e limite deverá ser comprovado antes de ser tratado como capacidade disponível.

## 20. Resultado esperado

Ao final do desenvolvimento, o Sherlock Tube deverá funcionar como uma plataforma de inteligência e otimização de conteúdo para YouTube integrada ao navegador.

O usuário poderá pesquisar nichos e assuntos, descobrir vídeos fora da curva, investigar canais concorrentes, coletar dados dos conteúdos selecionados e comparar seu desempenho com referências adequadas. Com base nesse conjunto de evidências, poderá solicitar análises de SEO e recomendações de tags, títulos, descrições, thumbnails, temas e roteiros.

A extensão deverá combinar coleta rastreável, cálculos determinísticos e IA para interpretação e criação. As respostas deverão explicar de onde vêm os dados, quais inferências foram feitas, o que não foi possível verificar e qual é o nível de confiança.

Os dados permanecerão sob controle do usuário, com persistência mediante confirmação, processamento incremental, limites de recursos e possibilidade de exportação, backup e restauração.

**A proposta central é transformar descoberta e dados do YouTube em decisões melhores de SEO e conteúdo — não apenas exibir estatísticas ou armazenar vídeos.**

## Observação sobre o status deste documento

Este arquivo registra a visão e a especificação do Sherlock Tube, incluindo decisões de produto e a referência visual aprovadas até o momento. Ele não afirma que as funcionalidades já estejam implementadas. Todas as integrações, cotas, permissões, métodos de extração e escolhas tecnológicas deverão ser validados durante a implementação. Requisitos poderão ser refinados à medida que o repositório evoluir.

---

## Decisões técnicas complementares após auditorias (28/12/2026)

Esta seção resume decisões obrigatórias. A especificação detalhada e suas referências estão na Seção 21 da arquitetura técnica, que prevalece em caso de conflito.

- O objetivo primário é otimização de SEO e estratégia de conteúdo; descoberta, coleta e armazenamento existem para alimentar análises e recomendações.
- Descoberta de vídeos fora da curva é uma capacidade central, não limitada aos vídeos já abertos ou salvos pelo usuário.
- Popularidade absoluta, desempenho fora da curva e aceleração/tendência são classificações distintas; velocidade exige observações temporais suficientes.
- A IA deve gerar recomendações fundamentadas de tags, títulos, descrições, conceitos de thumbnail, temas e roteiros, separando fatos, cálculos, inferências e criação.

- Chrome e Firefox exigem adaptadores próprios para painel lateral; validar ambos na Etapa 0.
- A coleta parcial em segundo plano não depende de detectar se o painel está aberto. Ao montar, a UI solicita coleta completa.
- React é fonte de verdade do estado transitório da interface; IndexedDB/Dexie é fonte de verdade dos dados duráveis; o service worker apenas coordena e não mantém estado essencial em memória.
- Cache efêmero único: `NavigationCache` em memória no background/service worker, com limites e TTL definidos na arquitetura; é descartado ao suspender/reiniciar o worker.
- Transações nunca incluem rede, mensageria, I/O externo, IA ou espera; operações volumosas usam jobs recuperáveis.
- Histórico registra proveniência, precisão, `observedAt` e `savedAt`; não inventa precisão para métricas arredondadas.
- Comentários e transcrições têm fontes e permissões diferentes. A API oficial de captions não permite baixar livremente legendas de vídeos de terceiros; a funcionalidade ampla depende de prova de conceito e fonte validada.
- Quotas são orçadas por endpoint e operação; IDs conhecidos têm prioridade sobre pesquisa.
- OAuth é testado separadamente em Chrome e Firefox na Etapa 0, sem presumir redirect/client equivalentes.
- Exportação e importação JSON versionadas são obrigatórias junto ao primeiro fluxo de salvamento.
- Segredos são excluídos de toda exportação e backup, inclusive criptografado; o usuário reinsere chaves e reconecta OAuth após restauração.
- A sequência única de implementação é a da Seção 16 deste documento e Seção 21.12 da arquitetura técnica.

