import { describe, expect, it } from 'vitest';
import { extractYouTubePageMetadata } from './youtube-metadata';

describe('extractYouTubePageMetadata', () => {
  it('extracts VideoObject fields and records field provenance', () => {
    const document = new DOMParser().parseFromString(`
      <title>Fallback title</title>
      <meta property="og:description" content="Meta description">
      <script type="application/ld+json">
      {"@type":"VideoObject","name":"Structured title","description":"Structured description",
       "thumbnailUrl":["https://img.example/thumb.jpg"],"uploadDate":"2026-12-01",
       "duration":"PT3M20S","author":{"@type":"Person","name":"Channel name"},
       "interactionStatistic":{"@type":"InteractionCounter","userInteractionCount":"12345"}}
      </script>`, 'text/html');
    const result = extractYouTubePageMetadata(document, 'https://youtube.com/watch?v=abc', 'video');
    expect(result).toMatchObject({
      title: 'Structured title',
      description: 'Structured description',
      thumbnailUrl: 'https://img.example/thumb.jpg',
      channelName: 'Channel name',
      publishedAt: '2026-12-01',
      duration: 'PT3M20S',
      viewCount: 12345,
      sourceByField: { title: 'json-ld', viewCount: 'json-ld' },
    });
  });

  it('falls back to public meta tags and document title', () => {
    const document = new DOMParser().parseFromString(`
      <title>Page title</title>
      <meta property="og:description" content="Page description">
      <meta property="og:image" content="https://img.example/cover.jpg">`, 'text/html');
    const result = extractYouTubePageMetadata(document, 'https://youtube.com/@test', 'channel');
    expect(result).toMatchObject({
      title: 'Page title',
      description: 'Page description',
      thumbnailUrl: 'https://img.example/cover.jpg',
      sourceByField: { title: 'meta', description: 'meta', thumbnailUrl: 'meta' },
    });
  });

  it('ignores malformed JSON-LD and leaves unavailable fields undefined', () => {
    const document = new DOMParser().parseFromString('<script type="application/ld+json">{bad}</script>', 'text/html');
    const result = extractYouTubePageMetadata(document, 'https://youtube.com/playlist?list=x', 'playlist');
    expect(result.title).toBeUndefined();
    expect(result.viewCount).toBeUndefined();
  });
});
