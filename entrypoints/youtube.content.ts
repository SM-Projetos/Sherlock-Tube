import { browser } from 'wxt/browser';
import { parseYouTubeContext } from '../src/domain/youtube-context';
import { extractYouTubePageMetadata } from '../src/domain/youtube-metadata';

export default defineContentScript({
  matches: ['*://youtube.com/*', '*://*.youtube.com/*', '*://youtu.be/*'],
  runAt: 'document_idle',
  main() {
    browser.runtime.onMessage.addListener((message) => {
      if (!message || typeof message !== 'object' || !('type' in message) || message.type !== 'sherlock:collect-page-metadata') {
        return;
      }
      const context = parseYouTubeContext(window.location.href);
      if (!context || !['video', 'short', 'channel', 'playlist'].includes(context.kind)) {
        return { ok: false, reason: 'Página não suportada para coleta de metadados.' };
      }
      try {
        const metadata = extractYouTubePageMetadata(
          document,
          window.location.href,
          context.kind as 'video' | 'short' | 'channel' | 'playlist',
        );
        return { ok: true, context, metadata };
      } catch {
        return { ok: false, reason: 'Falha ao extrair metadados públicos da página.' };
      }
    });
  },
});
