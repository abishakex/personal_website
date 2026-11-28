import type { PostCategory, PostFrontmatter, PostStatus, TocHeading } from './types';

const VALID_CATEGORIES: ReadonlySet<PostCategory> = new Set([
  'engineering',
  'leadership',
  'reads',
  'movies',
]);

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function estimateReadingTime(markdown: string): number {
  const words = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`[\]()-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function extractTocHeadings(markdown: string): TocHeading[] {
  const headings: TocHeading[] = [];
  let inCodeFence = false;

  for (const line of markdown.split(/\r?\n/)) {
    if (line.trim().startsWith('```')) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const match = /^(#{2,3})\s+(.+?)\s*$/.exec(line);
    if (!match) continue;
    const depth = match[1].length as 2 | 3;
    const text = match[2].replace(/[*_`]/g, '').trim();
    const id = slugify(text);
    if (id) headings.push({ id, text, depth });
  }
  return headings;
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, '\n');
  }
  return trimmed;
}

function parseArray(value: string): string[] {
  const trimmed = value.trim();
  if (!trimmed.startsWith('[') || !trimmed.endsWith(']')) {
    return trimmed
      ? trimmed
          .split(',')
          .map((item) => unquote(item))
          .filter(Boolean)
      : [];
  }
  const inner = trimmed.slice(1, -1).trim();
  if (!inner) return [];
  return inner
    .split(',')
    .map((item) => unquote(item))
    .filter(Boolean);
}

/**
 * Browser-safe YAML frontmatter parser tailored for blog markdown files.
 */
export function parseFrontmatter(raw: string): {
  data: PostFrontmatter;
  content: string;
} {
  const normalized = raw.replace(/\r\n/g, '\n');
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(normalized);

  const defaults: PostFrontmatter = {
    title: 'Untitled Note',
    date: new Date().toISOString().slice(0, 10),
    category: 'engineering',
    status: 'published',
    excerpt: '',
    tags: [],
    featured: false,
  };

  if (!match) {
    return { data: defaults, content: normalized.trim() };
  }

  const [, yamlBlock, body] = match;
  const parsed: Record<string, string> = {};

  for (const line of yamlBlock.split('\n')) {
    const colonIdx = line.indexOf(':');
    if (colonIdx <= 0) continue;
    const key = line.slice(0, colonIdx).trim();
    const val = line.slice(colonIdx + 1).trim();
    parsed[key] = val;
  }

  const rawCategory = unquote(parsed.category ?? 'engineering').toLowerCase() as PostCategory;
  const category: PostCategory = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'engineering';

  const rawStatus = unquote(parsed.status ?? 'published').toLowerCase();
  const status: PostStatus = rawStatus === 'draft' ? 'draft' : 'published';

  const ratingNum = parsed.rating ? Number(unquote(parsed.rating)) : undefined;

  const data: PostFrontmatter = {
    title: parsed.title ? unquote(parsed.title) : defaults.title,
    subtitle: parsed.subtitle ? unquote(parsed.subtitle) : undefined,
    date: parsed.date ? unquote(parsed.date) : defaults.date,
    category,
    status,
    excerpt: parsed.excerpt ? unquote(parsed.excerpt) : '',
    tags: parsed.tags ? parseArray(parsed.tags) : [],
    featured: parsed.featured ? unquote(parsed.featured) === 'true' : false,
    author: parsed.author ? unquote(parsed.author) : undefined,
    director: parsed.director ? unquote(parsed.director) : undefined,
    releaseYear: parsed.releaseYear ? unquote(parsed.releaseYear) : undefined,
    rating: ratingNum && !Number.isNaN(ratingNum) ? Math.min(5, Math.max(1, ratingNum)) : undefined,
    series: parsed.series ? unquote(parsed.series) : undefined,
  };

  return { data, content: body.trim() };
}

function quoteYaml(val: string): string {
  return `"${val.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, ' ')}"`;
}

export function serializePostMarkdown(frontmatter: PostFrontmatter, content: string): string {
  const lines: string[] = ['---'];
  lines.push(`title: ${quoteYaml(frontmatter.title)}`);
  if (frontmatter.subtitle?.trim()) {
    lines.push(`subtitle: ${quoteYaml(frontmatter.subtitle.trim())}`);
  }
  lines.push(`date: ${quoteYaml(frontmatter.date)}`);
  lines.push(`category: ${quoteYaml(frontmatter.category)}`);
  lines.push(`status: ${quoteYaml(frontmatter.status)}`);
  lines.push(`excerpt: ${quoteYaml(frontmatter.excerpt)}`);
  lines.push(`tags: [${frontmatter.tags.map((t) => quoteYaml(t)).join(', ')}]`);
  if (frontmatter.featured) {
    lines.push('featured: true');
  }
  if (frontmatter.author?.trim()) {
    lines.push(`author: ${quoteYaml(frontmatter.author.trim())}`);
  }
  if (frontmatter.director?.trim()) {
    lines.push(`director: ${quoteYaml(frontmatter.director.trim())}`);
  }
  if (frontmatter.releaseYear?.trim()) {
    lines.push(`releaseYear: ${quoteYaml(frontmatter.releaseYear.trim())}`);
  }
  if (typeof frontmatter.rating === 'number' && !Number.isNaN(frontmatter.rating)) {
    lines.push(`rating: ${frontmatter.rating}`);
  }
  if (frontmatter.series?.trim()) {
    lines.push(`series: ${quoteYaml(frontmatter.series.trim())}`);
  }
  lines.push('---');
  lines.push('');
  lines.push(content.trim());
  lines.push('');
  return lines.join('\n');
}
