import { useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { browser } from 'wxt/browser';
import {
  parseYouTubeContext,
  type YouTubeContext,
} from '../../src/domain/youtube-context';
import type { YouTubePageMetadata } from '../../src/domain/youtube-metadata';
import {
  MATERIAL_LIMITS,
  validateMaterialContent,
  validateMaterialFile,
} from '../../src/domain/editorial-material';

interface ImportedMaterial {
  id: string;
  name: string;
  content: string;
  size: number;
  importedAt: string;
  source: 'user-selected-file';
}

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

function formatBytes(bytes: number): string {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`;
}

export default function App() {
  const [url, setUrl] = useState('');
  const [context, setContext] = useState<YouTubeContext | null>(null);
  const [message, setMessage] = useState('Aguardando contexto.');
  const [metadata, setMetadata] = useState<YouTubePageMetadata | null>(null);
  const [collecting, setCollecting] = useState(false);
  const [notes, setNotes] = useState('');
  const [importedMaterials, setImportedMaterials] = useState<ImportedMaterial[]>([]);
  const [materialStatus, setMaterialStatus] = useState('Nenhum arquivo importado.');
  const [previewMaterialId, setPreviewMaterialId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const contextDescription = useMemo(
    () => describeContext(context),
    [context],
  );

  const totalFileBytes = useMemo(
    () => importedMaterials.reduce((total, material) => total + material.size, 0),
    [importedMaterials],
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
      setMetadata(null);
      setMessage('Somente a URL da aba foi lida. Nenhum conteúdo da página foi extraído.');
    } catch {
      setMessage('Falha ao consultar a aba ativa. Verifique a permissão de abas.');
    }
  }

  async function collectPageMetadata() {
    setCollecting(true);
    setMetadata(null);
    try {
      const [activeTab] = await browser.tabs.query({
        active: true,
        lastFocusedWindow: true,
      });
      if (typeof activeTab?.id !== 'number' || !activeTab.url) {
        setMessage('Não foi possível identificar a aba ativa.');
        return;
      }

      const activeContext = parseYouTubeContext(activeTab.url);
      if (
        !activeContext ||
        !['video', 'short', 'channel', 'playlist'].includes(activeContext.kind)
      ) {
        setMessage('A aba ativa não está em uma página de vídeo, Short, canal ou playlist.');
        return;
      }
      if (context?.url !== activeContext.url) {
        setUrl(activeTab.url);
        setContext(activeContext);
        setMessage('A aba ativa mudou. O contexto foi atualizado; solicite a coleta novamente.');
        return;
      }

      const response = await browser.tabs.sendMessage(activeTab.id, {
        type: 'sherlock:collect-page-metadata',
      }) as {
        ok?: boolean;
        metadata?: YouTubePageMetadata;
        reason?: string;
      } | undefined;

      if (response?.ok && response.metadata) {
        setMetadata(response.metadata);
        setMessage('Metadados públicos disponíveis na página foram coletados. Nenhum dado foi salvo.');
      } else {
        setMessage(
          response?.reason ??
          'O coletor não respondeu. Recarregue a página do YouTube e tente novamente.',
        );
      }
    } catch {
      setMessage('Não foi possível acessar o coletor. Recarregue a página do YouTube e tente novamente.');
    } finally {
      setCollecting(false);
    }
  }

  function inspectUrl() {
    const parsed = parseYouTubeContext(url);
    setMetadata(null);
    setContext(parsed);
    setMessage(
      parsed
        ? 'URL interpretada. Nenhum dado do vídeo ou da página foi coletado.'
        : 'A URL informada não corresponde a um endereço reconhecido do YouTube.',
    );
  }

  async function importFiles(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const selectedFiles = Array.from(input.files ?? []);
    input.value = '';

    if (selectedFiles.length === 0) return;

    const nextMaterials = [...importedMaterials];
    const feedback: string[] = [];
    let added = 0;

    for (const file of selectedFiles) {
      const currentBytes = nextMaterials.reduce(
        (total, material) => total + material.size,
        0,
      );
      const fileValidation = validateMaterialFile(
        file,
        nextMaterials.length,
        currentBytes,
      );

      if (!fileValidation.valid) {
        feedback.push(`${file.name}: ${fileValidation.reason}`);
        continue;
      }

      try {
        const content = (await file.text()).replace(/^\uFEFF/, '');
        const contentValidation = validateMaterialContent(content);

        if (!contentValidation.valid) {
          feedback.push(`${file.name}: ${contentValidation.reason}`);
          continue;
        }

        nextMaterials.push({
          id: crypto.randomUUID(),
          name: file.name,
          content,
          size: file.size,
          importedAt: new Date().toISOString(),
          source: 'user-selected-file',
        });
        added += 1;
      } catch {
        feedback.push(`${file.name}: não foi possível ler o arquivo.`);
      }
    }

    if (added > 0) {
      setImportedMaterials(nextMaterials);
    }

    const summary = added > 0
      ? `${added} arquivo(s) importado(s) nesta sessão.`
      : 'Nenhum arquivo novo foi importado.';
    setMaterialStatus([summary, ...feedback].join(' '));
  }

  function removeMaterial(id: string) {
    setImportedMaterials((current) => current.filter((material) => material.id !== id));
    setPreviewMaterialId((current) => current === id ? null : current);
    setMaterialStatus('Arquivo removido da sessão.');
  }

  function clearMaterials() {
    setNotes('');
    setImportedMaterials([]);
    setPreviewMaterialId(null);
    setMaterialStatus('Materiais removidos da sessão.');
  }

  useEffect(() => {
    void readActiveTab();

    const handleActivated = () => {
      void readActiveTab();
    };
    const handleUpdated = async (
      tabId: number,
      changeInfo: { status?: string; url?: string },
    ) => {
      if (changeInfo.status !== 'complete' && !changeInfo.url) return;
      const [activeTab] = await browser.tabs.query({
        active: true,
        lastFocusedWindow: true,
      });
      if (activeTab?.id === tabId) void readActiveTab();
    };

    browser.tabs.onActivated.addListener(handleActivated);
    browser.tabs.onUpdated.addListener(handleUpdated);
    return () => {
      browser.tabs.onActivated.removeListener(handleActivated);
      browser.tabs.onUpdated.removeListener(handleUpdated);
    };
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark" aria-hidden="true">ST</div>
        <div>
          <p className="eyebrow">INTELIGÊNCIA EDITORIAL</p>
          <h1>Sherlock Tube</h1>
        </div>
        <span className="phase-tag">FASE 3</span>
      </header>

      <section className="intro">
        <h2>Transforme pesquisa em estratégia.</h2>
        <p>
          Organize contexto, referências e materiais próprios para preparar
          análises de SEO e recomendações editoriais baseadas em evidências.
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
          <button className="secondary-button" type="button" onClick={() => void collectPageMetadata()} disabled={collecting || !['video', 'short', 'channel', 'playlist'].includes(context?.kind ?? '')}>
            {collecting ? 'Coletando metadados…' : 'Coletar metadados públicos'}
          </button>
        </div>
        {metadata && (
          <div className="metadata-result">
            <div className="metadata-title-row">
              {metadata.thumbnailUrl && <img src={metadata.thumbnailUrl} alt="Miniatura pública da página" />}
              <div><span className="result-label">DADOS CAPTURADOS</span><strong>{metadata.title ?? 'Título indisponível'}</strong>{metadata.channelName && <span>{metadata.channelName}</span>}</div>
            </div>
            {metadata.description && <p>{metadata.description}</p>}
            <dl>
              {metadata.publishedAt && <><dt>Publicação</dt><dd>{metadata.publishedAt}</dd></>}
              {metadata.duration && <><dt>Duração</dt><dd>{metadata.duration}</dd></>}
              {metadata.viewCount !== undefined && <><dt>Visualizações (JSON-LD)</dt><dd>{metadata.viewCount.toLocaleString('pt-BR')}</dd></>}
            </dl>
            <small>Coletado em {new Date(metadata.collectedAt).toLocaleString('pt-BR')} · Campos sem fonte disponível são omitidos.</small>
          </div>
        )}
      </section>

      <section className="panel-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MATERIAIS DO USUÁRIO</p>
            <h2>Contexto editorial</h2>
          </div>
          <span className="subtle-tag">Somente nesta sessão</span>
        </div>

        <label htmlFor="materials">Notas, briefing ou texto de referência</label>
        <textarea
          id="materials"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Descreva o público, o objetivo do conteúdo, o tema ou cole um material de referência..."
          rows={5}
        />

        <div className="file-import-row">
          <div>
            <strong>Arquivos de referência</strong>
            <p>TXT, MD, CSV ou JSON · até 5 arquivos · 1 MB por arquivo</p>
          </div>
          <button type="button" onClick={() => fileInputRef.current?.click()}>
            Adicionar arquivos
          </button>
          <input
            ref={fileInputRef}
            className="visually-hidden"
            type="file"
            accept=".txt,.md,.csv,.json,text/plain,text/markdown,text/csv,application/json"
            multiple
            onChange={(event) => void importFiles(event)}
            tabIndex={-1}
            aria-label="Selecionar arquivos de referência"
          />
        </div>

        {importedMaterials.length > 0 && (
          <ul className="material-list">
            {importedMaterials.map((material) => (
              <li key={material.id}>
                <div className="material-info">
                  <strong>{material.name}</strong>
                  <span>{formatBytes(material.size)} · {material.content.length.toLocaleString('pt-BR')} caracteres</span>
                  <span>Importado em {new Date(material.importedAt).toLocaleString('pt-BR')}</span>
                </div>
                <div className="material-actions">
                  <button
                    className="preview-material"
                    type="button"
                    onClick={() => setPreviewMaterialId((current) => current === material.id ? null : material.id)}
                    aria-expanded={previewMaterialId === material.id}
                  >
                    {previewMaterialId === material.id ? 'Fechar' : 'Visualizar'}
                  </button>
                  <button
                    className="remove-material"
                  type="button"
                  onClick={() => removeMaterial(material.id)}
                  aria-label={`Remover ${material.name}`}
                >
                  Remover
                  </button>
                </div>
                {previewMaterialId === material.id && (
                  <pre className="material-preview">{material.content.slice(0, 20000)}</pre>
                )}
                {previewMaterialId === material.id && material.content.length > 20000 && (
                  <p className="preview-note">Pré-visualização limitada aos primeiros 20.000 caracteres.</p>
                )}
              </li>
            ))}
          </ul>
        )}

        <div className="material-status" role="status" aria-live="polite">
          <span>{materialStatus}</span>
          <span>{importedMaterials.length}/{MATERIAL_LIMITS.maxFiles} arquivos · {formatBytes(totalFileBytes)}/3 MB</span>
        </div>

        <button className="secondary-button clear-materials" type="button" onClick={clearMaterials}>
          Limpar materiais da sessão
        </button>

        <p className="helper-text">
          Notas e arquivos ficam apenas na memória desta tela. Nada é salvo
          permanentemente ou enviado a qualquer serviço. Fechar o painel descarta
          os materiais importados.
        </p>
      </section>

      <section className="panel-card ai-card">
        <p className="eyebrow">ANÁLISE E SEO COM IA</p>
        <h2>Preparação dos materiais</h2>
        <p>
          Os materiais já podem ser reunidos nesta sessão. A análise por IA será
          conectada em uma etapa posterior, com escolha explícita do provedor e
          confirmação antes de transmitir qualquer conteúdo.
        </p>
        <span className="coming-soon">ANÁLISE POR IA AINDA NÃO CONECTADA</span>
      </section>

      <footer className="app-footer">
        <span>Fase 3 · Coleta sob demanda</span>
        <span>Metadados públicos · Sem persistência automática</span>
      </footer>
    </main>
  );
}
