import { useEffect, useMemo, useState } from 'react';
import { browser } from 'wxt/browser';
import {
  parseYouTubeContext,
  type YouTubeContext,
} from '../../src/domain/youtube-context';

function describeContext(context: YouTubeContext | null): string {
  if (!context) return 'URL não reconhecida como recurso do YouTube';

  switch (context.kind) {
    case 'video':
      return `Vídeo · ID ${context.id}`;
    case 'short':
      return `Short · ID ${context.id}`;
    case 'channel':
      return `Canal · ${context.id}`;
    case 'playlist':
      return `Playlist · ${context.id}`;
    case 'search':
      return `Pesquisa · ${context.query || 'sem termo'}`;
    case 'home':
      return 'Página inicial do YouTube';
    case 'unknown':
      return 'Página do YouTube sem tipo de recurso identificado';
  }
}

export default function App() {
  const [url, setUrl] = useState('');
  const [context, setContext] = useState<YouTubeContext | null>(null);
  const [message, setMessage] = useState('Aguardando contexto.');
  const [materials, setMaterials] = useState('');

  const contextDescription = useMemo(
    () => describeContext(context),
    [context],
  );

  async function readActiveTab() {
    try {
      const [activeTab] = await browser.tabs.query({
        active: true,
        lastFocusedWindow: true,
      });

      if (!activeTab?.url) {
        setMessage('Não foi possível ler a URL da aba ativa.');
        return;
      }

      setUrl(activeTab.url);
      setContext(parseYouTubeContext(activeTab.url));
      setMessage('Somente a URL da aba foi lida. Nenhum conteúdo da página foi extraído.');
    } catch {
      setMessage('Falha ao consultar a aba ativa. Verifique a permissão de abas.');
    }
  }

  function inspectUrl() {
    const parsed = parseYouTubeContext(url);
    setContext(parsed);
    setMessage(
      parsed
        ? 'URL interpretada. Nenhum dado do vídeo ou da página foi coletado.'
        : 'A URL informada não corresponde a um endereço reconhecido do YouTube.',
    );
  }

  useEffect(() => {
    void readActiveTab();
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">ST</div>
        <div>
          <p className="eyebrow">INTELIGÊNCIA EDITORIAL</p>
          <h1>Sherlock Tube</h1>
        </div>
        <span className="phase-tag">FASE 1</span>
      </header>

      <section className="intro">
        <h2>Transforme pesquisa em estratégia.</h2>
        <p>
          O ponto de partida para organizar contexto, materiais próprios e
          recomendações de SEO com evidências.
        </p>
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">CONTEXTO ATUAL</p>
            <h2>Vídeo, canal ou pesquisa</h2>
          </div>
          <span className="status-dot" aria-label="Protótipo ativo" />
        </div>

        <label htmlFor="youtube-url">URL do YouTube</label>
        <div className="url-row">
          <input
            id="youtube-url"
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
          />
          <button type="button" onClick={inspectUrl}>Analisar URL</button>
        </div>

        <button className="secondary-button" type="button" onClick={() => void readActiveTab()}>
          <span aria-hidden="true">↻</span> Ler URL da aba ativa
        </button>

        <div className="context-result">
          <span className="result-label">RECURSO IDENTIFICADO</span>
          <strong>{contextDescription}</strong>
          <p>{message}</p>
        </div>
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MATERIAIS DO USUÁRIO</p>
            <h2>Contexto editorial</h2>
          </div>
          <span className="subtle-tag">Rascunho local</span>
        </div>
        <label htmlFor="materials">Notas, briefing ou texto que você tem direito de utilizar</label>
        <textarea
          id="materials"
          value={materials}
          onChange={(event) => setMaterials(event.target.value)}
          placeholder="Descreva o público, o objetivo do conteúdo, o tema ou cole um material de referência..."
          rows={6}
        />
        <p className="helper-text">
          Neste protótipo, o texto permanece apenas no estado desta tela. Ainda
          não é enviado a nenhum serviço nem salvo em banco.
        </p>
      </section>

      <section className="panel-card ai-card">
        <p className="eyebrow">ANÁLISE E SEO COM IA</p>
        <h2>Próxima integração</h2>
        <p>
          A conexão com IA será adicionada depois da escolha e validação de um
          único provedor inicial. Títulos, descrições, thumbnails, temas e
          roteiros terão prioridade; tags serão tratadas como complemento.
        </p>
        <span className="coming-soon">PROVEDOR AINDA NÃO CONFIGURADO</span>
      </section>

      <footer className="app-footer">
        <span>Protótipo de Fase 1</span>
        <span>Sem scraping · Sem coleta automática de conteúdo</span>
      </footer>
    </main>
  );
}
