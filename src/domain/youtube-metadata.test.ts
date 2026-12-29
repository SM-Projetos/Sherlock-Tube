import { describe, expect, it } from 'vitest';
import { extractYouTubePageMetadata } from './youtube-metadata';

function fakeDocument(title = '', scripts: string[] = [], tags: Record<string, string> = {}): Document {
  return {
    title,
    querySelectorAll: () => scripts.map((text) => ({ textContent: text })) as unknown as NodeListOf<Element>,
    querySelector: (selector: string) => {
      const key = selector.match(/(?:property|name)="([^"]+)"/)?.[1];
      const content = key ? tags[key] : undefined;
      return content ? { content } as HTMLMetaElement : null;
    },
  } as unknown as Document;
}

describe('extractYouTubePageMetadata', () => {
  it('extracts VideoObject fields and records field provenance', () => {
    const doc = fakeDocument('', [JSON.stringify({
      '@type': 'VideoObject', name: 'Structured title', description: 'Structured description',
      thumbnailUrl: ['https://img.example/thumb.jpg'], uploadDate: '2026-12-01',
      duration: 'PT3M20S', author: { '@type': 'Person', name: 'Channel name' },
      interactionStatistic: { '@type': 'InteractionCounter', userInteractionCount: '12345' },
    })]);
    const result = extractYouTubePageMetadata(doc, 'https://youtube.com/watch?v=abc', 'video');
    expect(result).toMatchObject({
      title: 'Structured title', description: 'Structured description',
      thumbnailUrl: 'https://img.example/thumb.jpg', channelName: 'Channel name',
      publishedAt: '2026-12-01', duration: 'PT3M20S', viewCount: 12345,
      sourceByField: { title: 'json-ld', viewCount: 'json-ld' },
    });
  });

  it('falls back to public meta tags and document title', () => {
    const doc = fakeDocument('Page title', [], {
      'og:description': 'Page description', 'og:image': 'https://img.example/cover.jpg',
    });
    const result = extractYouTubePageMetadata(doc, 'https://youtube.com/@test', 'channel');
    expect(result).toMatchObject({
      title: 'Page title', description: 'Page description',
      thumbnailUrl: 'https://img.example/cover.jpg',
      sourceByField: { title: 'meta', description: 'meta', thumbnailUrl: 'meta' },
    });
  });

  it('ignores malformed JSON-LD and leaves unavailable fields undefined', () => {
    const result = extractYouTubePageMetadata(fakeDocument('', ['{bad}']), 'https://youtube.com/playlist?list=x', 'playlist');
    expect(result.title).toBeUndefined();
    expect(result.viewCount).toBeUndefined();
  });
});
