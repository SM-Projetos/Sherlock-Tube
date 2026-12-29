export interface YouTubePageMetadata {
  pageUrl: string;
  pageKind: 'video' | 'short' | 'channel' | 'playlist';
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  channelName?: string;
  publishedAt?: string;
  duration?: string;
  viewCount?: number;
  sourceByField: Partial<Record<keyof Omit<YouTubePageMetadata, 'sourceByField'>, 'json-ld' | 'meta' | 'document-title'>>;
  collectedAt: string;
}

type JsonLdNode = Record<string, unknown>;

function asString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (typeof value === 'number') return String(value);
  return undefined;
}

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (Array.isArray(value)) {
      const candidate = value.map(asString).find(Boolean);
      if (candidate) return candidate;
    }
    if (value && typeof value === 'object' && '@id' in value) {
      const candidate = asString((value as JsonLdNode)['@id']);
      if (candidate) return candidate;
    }
  }
  return undefined;
}

function flattenJsonLd(value: unknown): JsonLdNode[] {
  if (Array.isArray(value)) return value.flatMap(flattenJsonLd);
  if (!value || typeof value !== 'object') return [];
  const node = value as JsonLdNode;
  const graph = node['@graph'];
  return [node, ...(graph ? flattenJsonLd(graph) : [])];
}

function readJsonLd(document: Document): JsonLdNode[] {
  const nodes: JsonLdNode[] = [];
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      nodes.push(...flattenJsonLd(JSON.parse(script.textContent ?? '')));
    } catch {
      // Ignore malformed structured data and continue with other public metadata.
    }
  }
  return nodes;
}

function meta(document: Document, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = document.querySelector<HTMLMetaElement>(`meta[property="${key}"], meta[name="${key}"]`)?.content;
    if (value?.trim()) return value.trim();
  }
  return undefined;
}

function normalizeCount(value: unknown): number | undefined {
  const text = asString(value);
  if (!text) return undefined;
  const parsed = Number(text.replace(/[^0-9]/g, ''));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

export function extractYouTubePageMetadata(
  document: Document,
  pageUrl: string,
  pageKind: YouTubePageMetadata['pageKind'],
): YouTubePageMetadata {
  const nodes = readJsonLd(document);
  const video = nodes.find((node) => {
    const type = node['@type'];
    return (Array.isArray(type) ? type : [type]).some((entry) => entry === 'VideoObject');
  });
  const channel = nodes.find((node) => {
    const type = node['@type'];
    return (Array.isArray(type) ? type : [type]).some((entry) => entry === 'Person' || entry === 'Organization');
  });
  const sourceByField: YouTubePageMetadata['sourceByField'] = {};
  const structuredTitle = firstString(video?.name);\n  const metaTitle = meta(document, 'og:title', 'twitter:title');\n  const title = firstString(structuredTitle, metaTitle, document.title);
  const description = firstString(video?.description, meta(document, 'og:description', 'description', 'twitter:description'));
  const thumbnailUrl = firstString(video?.thumbnailUrl, meta(document, 'og:image', 'twitter:image'));
  const channelName = firstString(
    (video?.author as JsonLdNode | undefined)?.name,
    channel?.name,
    meta(document, 'channelTitle'),
  );
  const publishedAt = firstString(video?.uploadDate, video?.datePublished, meta(document, 'datePublished'));
  const duration = firstString(video?.duration);
  const statistic = video?.interactionStatistic as JsonLdNode | undefined;
  const viewCount = normalizeCount(statistic?.userInteractionCount);

  if (video && title) sourceByField.title = 'json-ld';
  else if (title) sourceByField.title = 'meta';
  if (video && description) sourceByField.description = 'json-ld';
  else if (description) sourceByField.description = 'meta';
  if (video && thumbnailUrl) sourceByField.thumbnailUrl = 'json-ld';
  else if (thumbnailUrl) sourceByField.thumbnailUrl = 'meta';
  if (video && channelName) sourceByField.channelName = 'json-ld';
  else if (channelName) sourceByField.channelName = 'meta';
  if (video && publishedAt) sourceByField.publishedAt = 'json-ld';
  else if (publishedAt) sourceByField.publishedAt = 'meta';
  if (video && duration) sourceByField.duration = 'json-ld';
  if (video && viewCount !== undefined) sourceByField.viewCount = 'json-ld';

  return {
    pageUrl,
    pageKind,
    title,
    description,
    thumbnailUrl,
    channelName,
    publishedAt,
    duration,
    viewCount,
    sourceByField,
    collectedAt: new Date().toISOString(),
  };
}
