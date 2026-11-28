import { estimateReadingTime, parseFrontmatter } from './frontmatter';
import type { BlogPost, PostCategory, ShelfData } from './types';
import rawShelf from '../content/shelf.json';

// Only published posts in src/content/posts/ are bundled for the public site.
// Private drafts live in src/content/drafts/ and are never imported here.
const postModules = import.meta.glob('../content/posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export function parseMarkdownPost(slug: string, raw: string): BlogPost {
  const { data, content } = parseFrontmatter(raw);
  return {
    ...data,
    slug,
    content,
    readingTimeMinutes: estimateReadingTime(content),
    raw,
  };
}

export function getPublishedPosts(): BlogPost[] {
  const posts: BlogPost[] = [];

  for (const [filepath, raw] of Object.entries(postModules)) {
    const filename = filepath.split('/').pop() ?? '';
    const slug = filename.replace(/\.md$/, '');
    if (!slug) continue;

    const post = parseMarkdownPost(slug, raw);
    if (post.status === 'published') {
      posts.push(post);
    }
  }

  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return getPublishedPosts().find((post) => post.slug === slug);
}

export function getRelatedPosts(current: BlogPost, limit = 2): BlogPost[] {
  const all = getPublishedPosts().filter((p) => p.slug !== current.slug);
  const sameCategory = all.filter((p) => p.category === current.category);
  const others = all.filter((p) => p.category !== current.category);
  return [...sameCategory, ...others].slice(0, limit);
}

export function getShelfData(): ShelfData {
  return rawShelf as ShelfData;
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function countByCategory(posts: BlogPost[]): Record<PostCategory | 'all', number> {
  const counts: Record<PostCategory | 'all', number> = {
    all: posts.length,
    engineering: 0,
    leadership: 0,
    reads: 0,
    movies: 0,
  };
  for (const post of posts) {
    counts[post.category] += 1;
  }
  return counts;
}
