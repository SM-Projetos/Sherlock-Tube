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
  const secondSegment = path[1];

  if (parsed.hostname.toLowerCase() === 'youtu.be') {
    return secondSegment || !firstSegment
      ? { kind: 'video', id: firstSegment, url: parsed.toString() }
      : { kind: 'video', id: firstSegment, url: parsed.toString() };
  }

  if (parsed.pathname === '/watch') {
    const id = parsed.searchParams.get('v')?.trim();
    return id ? { kind: 'video', id, url: parsed.toString() } : { kind: 'unknown', url: parsed.toString() };
  }

  if (firstSegment === 'shorts' && secondSegment) {
    return { kind: 'short', id: secondSegment, url: parsed.toString() };
  }

  if ((firstSegment === 'live' || firstSegment === 'embed') && secondSegment) {
    return { kind: 'video', id: secondSegment, url: parsed.toString() };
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

  if (firstSegment === 'channel' && secondSegment) {
    return { kind: 'channel', id: secondSegment, url: parsed.toString() };
  }

  if (firstSegment?.startsWith('@')) {
    return { kind: 'channel', id: firstSegment, url: parsed.toString() };
  }

  if (firstSegment === 'c' || firstSegment === 'user') {
    return secondSegment
      ? { kind: 'channel', id: secondSegment, url: parsed.toString() }
      : { kind: 'unknown', url: parsed.toString() };
  }

  if (parsed.pathname === '/' || parsed.pathname === '') {
    return { kind: 'home', url: parsed.toString() };
  }

  return { kind: 'unknown', url: parsed.toString() };
}
