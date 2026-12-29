import { describe, expect, it } from 'vitest';
import { parseYouTubeContext } from './youtube-context';

describe('parseYouTubeContext', () => {
  it('identifies a standard video URL', () => {
    expect(parseYouTubeContext('https://www.youtube.com/watch?v=video-123')).toMatchObject({
      kind: 'video',
      id: 'video-123',
    });
  });

  it('identifies a youtu.be short URL as a video', () => {
    expect(parseYouTubeContext('https://youtu.be/video-123')).toMatchObject({
      kind: 'video',
      id: 'video-123',
    });
  });

  it('identifies Shorts URLs separately', () => {
    expect(parseYouTubeContext('https://www.youtube.com/shorts/short-123')).toMatchObject({
      kind: 'short',
      id: 'short-123',
    });
  });

  it('identifies channel handles', () => {
    expect(parseYouTubeContext('https://www.youtube.com/@canal-exemplo')).toMatchObject({
      kind: 'channel',
      id: '@canal-exemplo',
    });
  });

  it('identifies channel IDs in /channel/ routes', () => {
    expect(parseYouTubeContext('https://www.youtube.com/channel/UC123')).toMatchObject({
      kind: 'channel',
      id: 'UC123',
    });
  });

  it('identifies playlists', () => {
    expect(parseYouTubeContext('https://www.youtube.com/playlist?list=PL123')).toMatchObject({
      kind: 'playlist',
      id: 'PL123',
    });
  });

  it('identifies search terms without treating them as demand metrics', () => {
    expect(parseYouTubeContext('https://www.youtube.com/results?search_query=historia')).toMatchObject({
      kind: 'search',
      query: 'historia',
    });
  });

  it('rejects lookalike domains and non-YouTube URLs', () => {
    expect(parseYouTubeContext('https://youtube.com.example.org/watch?v=x')).toBeNull();
    expect(parseYouTubeContext('https://example.org/watch?v=x')).toBeNull();
  });

  it('rejects malformed URLs', () => {
    expect(parseYouTubeContext('not a URL')).toBeNull();
  });
});
