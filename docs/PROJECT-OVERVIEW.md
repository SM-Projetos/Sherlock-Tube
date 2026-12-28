# Sherlock-Tube — Visão geral e especificação inicial

> **Status:** planejamento e especificação inicial; não representa funcionalidades já implementadas.  
> **Natureza:** projeto open-source.  
> **Objetivo:** desenvolver uma extensão de navegador para inteligência, pesquisa e análise de conteúdo do YouTube.

## 1. Visão geral

O Sherlock-Tube será uma extensão de navegador voltada à inteligência e análise de conteúdo do YouTube. A referência funcional inclui ferramentas como vidIQ e TubeBuddy, mas a proposta é construir uma solução própria que combine coleta de dados, histórico de métricas, análise estatística, inteligência artificial e um agente capaz de executar investigações em várias etapas.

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

- Dados disponíveis diretamente na página.
- DOM e informações públicas carregadas pelo próprio YouTube.
- YouTube Data API v3.
- YouTube Analytics API, mediante autorização do proprietário do canal.
- Legendas e transcrições disponibilizadas pelo player, quando tecnicamente acessíveis.
- Histórico de informações coletadas anteriormente.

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

Responsável por apresentar os resultados em:

- Painel integrado à página do YouTube.
- Painel de legendas.
- Interface de pesquisa.
- Interface de análise de vídeos e canais.
- Painel de IA.
- Configurações.
- Gerenciamento de histórico.
- Backup e restauração.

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

A extensão deverá identificar automaticamente o vídeo atual e consultar seu banco local antes de realizar novas requisições. Se já houver dados suficientemente recentes, eles poderão ser apresentados imediatamente.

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

Também deverá ser possível comparar dois ou mais canais, identificar diferenças de crescimento, assuntos de melhor desempenho e padrões de publicação.

### 4.3. Histórico de métricas

Este será um dos recursos centrais. A ferramenta armazenará coletas realizadas em diferentes momentos para permitir calcular:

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

O módulo de legendas deverá ser configurável:

- Ativar ou desativar o recurso.
- Selecionar idioma preferencial.
- Manter a preferência salva.
- Definir coleta automática.
- Configurar a apresentação do painel.

Fluxo esperado:

1. O usuário abre um vídeo.
2. A extensão identifica o vídeo.
3. Verifica as faixas de legenda disponíveis.
4. Prioriza o idioma configurado.
5. Se não existir, verifica alternativas de tradução automática do YouTube ou tradução por IA, conforme disponibilidade.
6. Obtém os trechos e timestamps, quando disponíveis.
7. Apresenta o conteúdo em painel integrado à página.

O painel deverá:

- Aparecer preferencialmente na coluna direita.
- Ter rolagem independente.
- Destacar a legenda correspondente ao momento atual.
- Acompanhar a reprodução.
- Permitir clicar em um trecho para avançar até seu timestamp.
- Permitir recolher ou ocultar o painel.
- Adaptar-se a diferentes tamanhos de tela.
- Evitar interferir nos controles do YouTube.

A extensão deverá detectar navegação entre vídeos sem exigir recarregamento completo da página. Quando não existirem timestamps, o texto poderá ser apresentado sem sincronização. As legendas poderão ser armazenadas localmente para reutilização em pesquisas, resumos e análises.

**Limitação técnica:** a disponibilidade depende do vídeo, do player e das permissões de acesso. Não se deverá prometer obtenção de transcrições para todos os vídeos. A API oficial de legendas também possui limitações de autorização e acesso.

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

A extensão utilizará uma arquitetura híbrida.

### 6.1. YouTube Data API v3

Será utilizada para consultar dados públicos estruturados, como vídeos, canais, playlists, estatísticas públicas e informações de publicação.

A aplicação precisará de uma API key configurada pelo usuário ou de outra estratégia de acesso oficialmente suportada.

### 6.2. YouTube Analytics API

Será utilizada para acessar informações privadas do próprio canal, mediante OAuth e autorização do proprietário. Poderá disponibilizar impressões, CTR, retenção, tempo de exibição, receita e métricas de audiência, conforme permissões e relatórios disponíveis.

### 6.3. Extração de dados da página

A extensão poderá aproveitar informações que o próprio YouTube apresenta na página para melhorar a experiência e reduzir consultas desnecessárias.

A extração deverá ser modular, pois a estrutura interna do YouTube pode mudar. Endpoints internos não documentados não deverão ser tratados como dependência garantida ou estável.

### 6.4. Controle de cotas

O sistema deverá implementar:

- Cache e reutilização de dados.
- Atualização inteligente.
- Controle de frequência.
- Agrupamento de consultas quando possível.
- Registro de consumo.
- Identificação de consultas redundantes.
- Atualização manual.

Cotas e custos deverão ser verificados na documentação oficial vigente durante a implementação. Não se deve assumir que limites antigos permanecem válidos.

## 7. Banco de dados local

O banco será armazenado no próprio navegador, utilizando **IndexedDB + Dexie.js**. IndexedDB é o mecanismo de armazenamento estruturado do navegador; Dexie.js simplifica as operações de leitura e escrita. Não será necessário instalar ou executar um servidor de banco de dados separado.

### 7.1. Estrutura lógica prevista

| Tabela | Finalidade |
|---|---|
| videos | Informações dos vídeos |
| channels | Informações dos canais |
| statistics_history | Histórico de métricas |
| ai_analyses | Análises realizadas pela IA |
| subtitles | Legendas e transcrições |
| search_history | Histórico de pesquisas |
| settings | Configurações |
| cache | Dados temporários |
| jobs | Tarefas e investigações |
| providers | Configurações dos provedores |
| backup_history | Histórico de backups |

A estrutura definitiva será estabelecida durante o projeto técnico.

### 7.2. Persistência

Os dados permanecerão armazenados entre sessões e reinicializações do navegador. A persistência depende da manutenção dos dados do perfil. Limpar os dados da extensão, remover o perfil ou desinstalar a extensão poderá provocar perda de informações; por isso, o backup será importante.

### 7.3. Miniaturas

A estratégia preferencial será armazenar URLs das miniaturas e carregar as imagens quando necessário, evitando copiar indiscriminadamente arquivos de imagem para o banco.

### 7.4. Gerenciamento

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

A extensão deverá funcionar principalmente integrada ao próprio YouTube, evitando que o usuário precise abrir constantemente uma janela externa.

### 10.1. Painel contextual

Ao acessar um vídeo ou canal, poderá apresentar informações gerais, estatísticas, histórico, análise de desempenho, comparações, legendas e acesso às análises de IA.

### 10.2. Ações predefinidas

A interface poderá oferecer ações rápidas:

- Analisar desempenho.
- Analisar SEO.
- Avaliar título e miniatura.
- Identificar potencial de crescimento.
- Comparar com outros vídeos.
- Analisar comentários.
- Investigar o canal.
- Identificar oportunidades.

### 10.3. Perguntas em linguagem natural

Haverá um campo para perguntas livres, por exemplo:

- “Quais são os vídeos mais promissores deste canal?”
- “Compare este canal com os três concorrentes que mais crescem.”
- “Encontre vídeos deste nicho que estejam crescendo acima da média.”
- “Analise os comentários e descubra quais assuntos despertam mais interesse.”

A IA deverá interpretar o pedido e selecionar as ferramentas necessárias.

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
6. Dados mantidos localmente por padrão.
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
- Layout final dos painéis.
- Modelo definitivo de permissões.
- Protocolo de autenticação dos provedores de IA.
- Armazenamento e proteção dos tokens OAuth.
- Estratégia definitiva de obtenção de legendas.
- Parâmetros de criptografia do backup.
- Política de retenção do histórico.
- Frequência padrão de coleta.
- Limites de consumo configuráveis.
- Critérios estatísticos para identificar vídeos fora da curva.
- Critérios de calibração das estimativas de CTR.
- Escopo exato da primeira versão pública.
- Viabilidade e condições de integração com Proton Drive.

Esses pontos deverão ser validados antes de sua implementação definitiva.

## 19. Resultado esperado

Ao final do desenvolvimento, a extensão deverá funcionar como uma plataforma de inteligência para YouTube integrada ao navegador.

O usuário poderá navegar pelo YouTube, consultar informações de vídeos e canais, acompanhar métricas, pesquisar concorrentes, analisar tendências, examinar legendas e comentários e utilizar IA para conduzir investigações complexas.

A aplicação deverá aproveitar o histórico que ela própria coleta, sem depender exclusivamente de informações instantâneas. Os dados permanecerão sob controle do usuário, com possibilidade de exportação, backup e restauração.

A arquitetura deverá permitir que novos provedores de IA, fontes de dados e módulos sejam adicionados futuramente sem exigir uma reescrita completa.

**A proposta central é construir uma ferramenta de inteligência para YouTube, não apenas mais um painel de estatísticas.**

---

## Observação sobre o status deste documento

Este arquivo registra a visão e a especificação inicial do Sherlock-Tube. Ele não afirma que as funcionalidades já estejam implementadas. Todas as integrações, cotas, permissões, métodos de extração e escolhas tecnológicas deverão ser validados durante a implementação. Requisitos poderão ser refinados à medida que o repositório evoluir.
