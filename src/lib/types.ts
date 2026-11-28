export type PostCategory = 'engineering' | 'leadership' | 'reads' | 'movies';

export type PostStatus = 'published' | 'draft';

export interface PostFrontmatter {
  title: string;
  subtitle?: string;
  date: string; // YYYY-MM-DD
  category: PostCategory;
  status: PostStatus;
  excerpt: string;
  tags: string[];
  featured?: boolean;
  // Category-specific editorial metadata
  author?: string; // Books / Reads
  director?: string; // Movies
  releaseYear?: string; // Books / Movies
  rating?: number; // 1-5 scale for Reads & Movies
  series?: string; // Engineering / Leadership series name
}

export interface BlogPost extends PostFrontmatter {
  slug: string;
  content: string;
  readingTimeMinutes: number;
  raw: string;
}

export interface TocHeading {
  id: string;
  text: string;
  depth: 2 | 3;
}

export interface ShelfItem {
  id: string;
  kind: 'book' | 'movie';
  title: string;
  creator: string; // Author or Director
  year: string;
  rating: number; // 1-5
  note: string;
  linkedSlug?: string;
  loggedDate: string;
}

export interface ShelfData {
  items: ShelfItem[];
}
