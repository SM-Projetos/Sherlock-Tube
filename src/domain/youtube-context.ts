export type YouTubeContextKind =
  | 'video'
  | 'short'
  | 'channel'
  | 'playlist'
  | 'search'
  | 'home'
  | 'unknown';

export interface YouTubeContext {
  kind: YouTubeContextKind;
  url: string;
  id?: string;
  query?: string;
}

const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be']);

function isYouTubeHost(hostname: string): boolean {
  const normalized = hostname.toLowerCase();
  return YOUTUBE_HOSTS.has(normalized) || normalized.endsWith('.youtube.com');
}

/**
 * Identifies only the resource encoded in a YouTube URL.
 * This function deliberately does not inspect page DOM, network requests,
 * metadata, metrics, comments, captions, or any other page content.
 */
export function parseYouTubeContext(rawUrl: string): YouTubeContext | null {
  let parsed: URL;

  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  if (!['http:', 'https:'].includes(parsed.protocol) || !isYouTubeHost(parsed.hostname)) {
    return null;
  }

  const path = parsed.pathname.split('/').filter(Boolean);
  const firstSegment = path[0];

  if (parsed.hostname.toLowerCase() === 'youtu.be') {
    const id = firstSegment;
    return id ? { kind: 'video', id, url: parsed.toString() } : { kind: 'unknown', url: parsed.toString() };
  }

  if (parsed.pathname === '/watch') {
    const id = parsed.searchParams.get('v')?.trim();
    return id ? { kind: 'video', id, url: parsed.toString() } : { kind: 'unknown', url: parsed.toString() };
  }

  if (firstSegment === 'shorts' && path[1]) {
    return { kind: 'short', id: path[1], url: parsed.toString() };
  }

  if (['live', 'embed'].includes(firstSegment) && path[1]) {
    return { kind: 'video', id: path[1], url: parsed.toString() };
  }

  if (firstSegment === 'playlist') {
    const id = parsed.searchParams.get('list')?.trim();
    return id ? { kind: 'playlist', id, url: parsed.toString() } : { kind: 'unknown', url: parsed.toString() };
  }

  if (firstSegment === 'results') {
    return {
      kind: 'search',
      query: parsed.searchParams.get('search_query')?.trim() ?? '',
      url: parsed.toString(),
    };
  }

  if (firstSegment === 'channel' && path[1]) {
    return { kind: 'channel', id: path[1], url: parsed.toString() };
  }

  if (firstSegment?.startsWith('@')) {
    return { kind: 'channel', id: firstSegment, url: parsed.toString() };
  }

  if (firstSegment === 'c' || firstSegment === 'user') {
    return path[1]
      ? { kind: 'channel', id: path[1], url: parsed.toString() }
      : { kind: 'unknown', url: parsed.toString() };
  }

  if (parsed.pathname === '/' || parsed.pathname === '') {
    return { kind: 'home', url: parsed.toString() };
  }

  return { kind: 'unknown', url: parsed.toString() };
}
