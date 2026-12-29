export type YouTubePageKind = 'video' | 'short' | 'channel' | 'playlist';
export type MetadataSource = 'json-ld' | 'meta' | 'document-title';
export type MetadataField =
  | 'title'
  | 'description'
  | 'thumbnailUrl'
  | 'channelName'
  | 'publishedAt'
  | 'duration'
  | 'viewCount';

export interface YouTubePageMetadata {
  pageUrl: string;
  pageKind: YouTubePageKind;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  channelName?: string;
  publishedAt?: string;
  duration?: string;
  viewCount?: number;
  sourceByField: Partial<Record<MetadataField, MetadataSource>>;
  collectedAt: string;
}

type JsonLdNode = Record<string, unknown>;

function asString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim()) return value.trim();
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return undefined;
}

function firstString(...values: unknown[]): string | undefined {
  for (const value of values) {
    const direct = asString(value);
    if (direct) return direct;
    if (Array.isArray(value)) {
      for (const item of value) {
        const candidate = firstString(item);
        if (candidate) return candidate;
      }
    } else if (value && typeof value === 'object') {
      const node = value as JsonLdNode;
      const candidate = asString(node.name) ?? asString(node.url) ?? asString(node.contentUrl) ?? asString(node['@id']);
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
      // Invalid structured data is ignored; other public metadata may still be usable.
    }
  }
  return nodes;
}

function meta(document: Document, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const element = document.querySelector<HTMLMetaElement>(
      `meta[property="${key}"], meta[name="${key}"], meta[itemprop="${key}"]`,
    );
    if (element?.content.trim()) return element.content.trim();
  }
  return undefined;
}

function isType(node: JsonLdNode, expected: string): boolean {
  const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
  return types.includes(expected);
}

function normalizeCount(value: unknown): number | undefined {
  if (typeof value === 'number') {
    return Number.isSafeInteger(value) && value >= 0 ? value : undefined;
  }
  if (typeof value !== 'string') return undefined;
  const normalized = value.trim().replace(/,/g, '');
  if (!/^\d+$/.test(normalized)) return undefined;
  const parsed = Number(normalized);
  return Number.isSafeInteger(parsed) ? parsed : undefined;
}

function getViewCount(video: JsonLdNode | undefined): number | undefined {
  if (!video) return undefined;
  const raw = video.interactionStatistic;
  const statistics = Array.isArray(raw) ? raw : [raw];
  for (const item of statistics) {
    if (!item || typeof item !== 'object') continue;
    const statistic = item as JsonLdNode;
    const interactionType = statistic.interactionType;
    const interactionName = interactionType && typeof interactionType === 'object'
      ? (interactionType as JsonLdNode)['@type']
      : undefined;
    if (
      typeof interactionName === 'string' &&
      !interactionName.toLowerCase().endsWith('watchaction')
    ) continue;
    const count = normalizeCount(statistic.userInteractionCount);
    if (count !== undefined) return count;
  }
  return undefined;
}

export function extractYouTubePageMetadata(
  document: Document,
  pageUrl: string,
  pageKind: YouTubePageKind,
): YouTubePageMetadata {
  const nodes = readJsonLd(document);
  const video = nodes.find((node) => isType(node, 'VideoObject'));
  const channel = nodes.find((node) =>
    isType(node, 'Person') || isType(node, 'Organization') || isType(node, 'ProfilePage'),
  );

  const sourceByField: YouTubePageMetadata['sourceByField'] = {};
  const structuredTitle = firstString(video?.name, channel?.name);
  const metaTitle = meta(document, 'og:title', 'twitter:title');
  const title = structuredTitle ?? metaTitle ?? (document.title.trim() || undefined);
  const structuredDescription = firstString(video?.description, channel?.description);
  const metaDescription = meta(document, 'og:description', 'description', 'twitter:description');
  const description = structuredDescription ?? metaDescription;
  const structuredThumbnail = firstString(video?.thumbnailUrl, channel?.image);
  const metaThumbnail = meta(document, 'og:image', 'twitter:image');
  const thumbnailUrl = structuredThumbnail ?? metaThumbnail;
  const structuredChannelName = firstString(
    (video?.author as JsonLdNode | undefined)?.name,
    (video?.publisher as JsonLdNode | undefined)?.name,
    channel?.name,
  );
  const metaChannelName = meta(document, 'author');
  const channelName = structuredChannelName ?? metaChannelName;
  const structuredPublishedAt = firstString(video?.uploadDate, video?.datePublished);
  const metaPublishedAt = meta(document, 'datePublished', 'uploadDate');
  const publishedAt = structuredPublishedAt ?? metaPublishedAt;
  const structuredDuration = firstString(video?.duration);
  const metaDuration = meta(document, 'duration');
  const duration = structuredDuration ?? metaDuration;
  const viewCount = getViewCount(video);

  if (structuredTitle) sourceByField.title = 'json-ld';
  else if (metaTitle) sourceByField.title = 'meta';
  else if (title) sourceByField.title = 'document-title';
  if (structuredDescription) sourceByField.description = 'json-ld';
  else if (metaDescription) sourceByField.description = 'meta';
  if (structuredThumbnail) sourceByField.thumbnailUrl = 'json-ld';
  else if (metaThumbnail) sourceByField.thumbnailUrl = 'meta';
  if (structuredChannelName) sourceByField.channelName = 'json-ld';
  else if (metaChannelName) sourceByField.channelName = 'meta';
  if (structuredPublishedAt) sourceByField.publishedAt = 'json-ld';
  else if (metaPublishedAt) sourceByField.publishedAt = 'meta';
  if (structuredDuration) sourceByField.duration = 'json-ld';
  else if (metaDuration) sourceByField.duration = 'meta';
  if (viewCount !== undefined) sourceByField.viewCount = 'json-ld';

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
