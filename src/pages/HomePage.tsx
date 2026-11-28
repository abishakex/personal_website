import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { CATEGORIES_ORDER, CATEGORY_META, SITE_CONFIG } from '../content/site';
import {
  countByCategory,
  formatDisplayDate,
  getPublishedPosts,
} from '../lib/posts';
import type { BlogPost, PostCategory } from '../lib/types';
import { CategoryIllustration } from '../components/Illustrations';

function PostSubMeta({ post }: { post: BlogPost }) {
  if (post.category === 'movies' && post.director) {
    return (
      <span className="mono-meta">
        Dir. {post.director}
        {post.releaseYear ? ` (${post.releaseYear})` : ''}
      </span>
    );
  }
  if (post.category === 'reads' && post.author) {
    return (
      <span className="mono-meta">
        {post.author}
        {post.releaseYear ? ` · ${post.releaseYear}` : ''}
      </span>
    );
  }
  if (post.series) {
    return <span className="mono-meta">{post.series}</span>;
  }
  return <span className="mono-meta">{post.readingTimeMinutes} min read</span>;
}

export const HomePage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<PostCategory | 'all'>('all');
  const allPosts = useMemo(() => getPublishedPosts(), []);
  const counts = useMemo(() => countByCategory(allPosts), [allPosts]);

  const filtered = useMemo(() => {
    if (selectedCategory === 'all') return allPosts;
    return allPosts.filter((p) => p.category === selectedCategory);
  }, [allPosts, selectedCategory]);

  const featuredPost =
    selectedCategory === 'all'
      ? filtered.find((p) => p.featured) ?? filtered[0]
      : filtered[0];

  const remainingPosts = featuredPost
    ? filtered.filter((p) => p.slug !== featuredPost.slug)
    : filtered;

  return (
    <div>
      {/* Editorial Hero */}
      <section className="hero-spread">
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          <span>{SITE_CONFIG.eyebrow}</span>
        </div>
        <h1 className="hero-headline">
          {SITE_CONFIG.headlineLead} <em>{SITE_CONFIG.headlineEmphasis}</em>
        </h1>
        <p className="hero-bio">{SITE_CONFIG.bio}</p>
        <div className="hero-actions">
          {featuredPost && (
            <Link to={`/writing/${featuredPost.slug}`} className="btn-primary">
              Read latest essay
              <ArrowRight size={15} />
            </Link>
          )}
          <Link to="/shelf" className="btn-secondary">
            Browse Books &amp; Cinema
          </Link>
          <a
            href={SITE_CONFIG.links.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Resume
            <ArrowUpRight size={14} />
          </a>
        </div>
      </section>

      {/* Filterable Writing Index */}
      <section aria-label="Essays and notes">
        <div className="section-bar">
          <h2 className="section-heading">Essays &amp; Field Notes</h2>
          <div className="filter-pills" role="tablist" aria-label="Filter by topic">
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              className={`filter-pill${selectedCategory === 'all' ? ' active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              <span>All</span>
              <span className="filter-pill-count">{counts.all}</span>
            </button>
            {CATEGORIES_ORDER.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`filter-pill${selectedCategory === cat ? ' active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                <span>{CATEGORY_META[cat].label}</span>
                <span className="filter-pill-count">{counts[cat]}</span>
              </button>
            ))}
          </div>
        </div>

        {featuredPost && (
          <Link to={`/writing/${featuredPost.slug}`} className="featured-card">
            <div>
              <div className="featured-meta">
                <span className="cat-badge" data-cat={featuredPost.category}>
                  {CATEGORY_META[featuredPost.category].label}
                </span>
                <span className="mono-meta">{formatDisplayDate(featuredPost.date)}</span>
                <span className="mono-meta">·</span>
                <span className="mono-meta">{featuredPost.readingTimeMinutes} min read</span>
              </div>
              <h3 className="featured-title">{featuredPost.title}</h3>
              <p className="featured-excerpt">{featuredPost.excerpt}</p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <div className="tag-row">
                  {featuredPost.tags.map((tag) => (
                    <span className="tag-chip" key={tag}>
                      #{tag}
                    </span>
                  ))}
                </div>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: '0.88rem',
                    fontWeight: 500,
                    color: 'var(--accent-primary)',
                  }}
                >
                  Read essay <ArrowRight size={14} />
                </span>
              </div>
            </div>

            <div className="featured-art-panel">
              <span className="mono-meta" style={{ alignSelf: 'flex-start' }}>
                {featuredPost.featured ? 'Featured Dispatch' : CATEGORY_META[featuredPost.category].label}
              </span>
              <CategoryIllustration category={featuredPost.category} />
              <PostSubMeta post={featuredPost} />
            </div>
          </Link>
        )}

        {remainingPosts.length > 0 && (
          <div className="post-grid">
            {remainingPosts.map((post) => (
              <Link to={`/writing/${post.slug}`} className="post-card" key={post.slug}>
                <div>
                  <div className="post-card-top">
                    <span className="cat-badge" data-cat={post.category}>
                      {CATEGORY_META[post.category].label}
                    </span>
                    <span className="mono-meta">{formatDisplayDate(post.date)}</span>
                  </div>
                  <h3 className="post-card-title">{post.title}</h3>
                  <p className="post-card-excerpt">{post.excerpt}</p>
                </div>

                <div className="post-card-footer">
                  <PostSubMeta post={post} />
                  {typeof post.rating === 'number' ? (
                    <div className="rating-dots" aria-label={`Rated ${post.rating} out of 5`}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={`rating-dot${n <= post.rating! ? ' filled' : ''}`}
                        />
                      ))}
                    </div>
                  ) : (
                    <span className="mono-meta" style={{ color: 'var(--accent-primary)' }}>
                      Read →
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}

        {filtered.length === 0 && (
          <div className="desk-card" style={{ textAlign: 'center', padding: 48 }}>
            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
              No essays published in this category yet.
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
