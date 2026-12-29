import { describe, expect, it } from 'vitest';
import { extractYouTubePageMetadata } from './youtube-metadata';

function fakeDocument(title = '', scripts: string[] = [], tags: Record<string, string> = {}): Document {
  return {
    title,
    querySelectorAll: () => scripts.map((text) => ({ textContent: text })) as unknown as NodeListOf<Element>,
    querySelector: (selector: string) => {
      const key = selector.match(/(?:property|name|itemprop)="([^"]+)"/)?.[1];
      const content = key ? tags[key] : undefined;
      return content ? { content } as HTMLMetaElement : null;
    },
  } as unknown as Document;
}

describe('extractYouTubePageMetadata', () => {
  it('extracts structured video fields and their provenance', () => {
    const doc = fakeDocument('', [JSON.stringify({
      '@type': 'VideoObject',
      name: 'Structured title',
      description: 'Structured description',
      thumbnailUrl: ['https://img.example/thumb.jpg'],
      uploadDate: '2026-12-01',
      duration: 'PT3M20S',
      author: { '@type': 'Person', name: 'Channel name' },
      interactionStatistic: { '@type': 'InteractionCounter', userInteractionCount: '12345' },
    })]);
    const result = extractYouTubePageMetadata(doc, 'https://youtube.com/watch?v=abc', 'video');
    expect(result).toMatchObject({
      title: 'Structured title',
      description: 'Structured description',
      thumbnailUrl: 'https://img.example/thumb.jpg',
      channelName: 'Channel name',
      publishedAt: '2026-12-01',
      duration: 'PT3M20S',
      viewCount: 12345,
      sourceByField: {
        title: 'json-ld',
        description: 'json-ld',
        thumbnailUrl: 'json-ld',
        channelName: 'json-ld',
        publishedAt: 'json-ld',
        duration: 'json-ld',
        viewCount: 'json-ld',
      },
    });
  });

  it('uses meta tags and distinguishes document-title provenance', () => {
    const doc = fakeDocument('Page title', [], {
      'og:title': 'Open Graph title',
      'og:description': 'Page description',
      'og:image': 'https://img.example/cover.jpg',
      author: 'Channel author',
    });
    const result = extractYouTubePageMetadata(doc, 'https://youtube.com/@test', 'channel');
    expect(result).toMatchObject({
      title: 'Open Graph title',
      description: 'Page description',
      thumbnailUrl: 'https://img.example/cover.jpg',
      channelName: 'Channel author',
      sourceByField: {
        title: 'meta',
        description: 'meta',
        thumbnailUrl: 'meta',
        channelName: 'meta',
      },
    });
  });

  it('falls back to document title with accurate provenance', () => {
    const result = extractYouTubePageMetadata(
      fakeDocument('Document only title'),
      'https://youtube.com/playlist?list=x',
      'playlist',
    );
    expect(result.title).toBe('Document only title');
    expect(result.sourceByField.title).toBe('document-title');
  });

  it('ignores malformed JSON-LD and does not invent unavailable values', () => {
    const result = extractYouTubePageMetadata(
      fakeDocument('', ['{bad}', JSON.stringify({ '@type': 'VideoObject', interactionStatistic: { userInteractionCount: '1.2K' } })]),
      'https://youtube.com/playlist?list=x',
      'playlist',
    );
    expect(result.title).toBeUndefined();
    expect(result.viewCount).toBeUndefined();
  });

  it('supports JSON-LD graphs and array-valued interaction statistics', () => {
    const doc = fakeDocument('', [JSON.stringify({
      '@graph': [
        { '@type': 'VideoObject', name: 'Graph video', interactionStatistic: [
          { '@type': 'InteractionCounter', userInteractionCount: '6789' },
        ] },
      ],
    })]);
    const result = extractYouTubePageMetadata(doc, 'https://youtube.com/shorts/abc', 'short');
    expect(result.title).toBe('Graph video');
    expect(result.viewCount).toBe(6789);
  });
});
