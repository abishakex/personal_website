import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Film } from 'lucide-react';
import { getShelfData } from '../lib/posts';

export const ShelfPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'book' | 'movie'>('all');
  const shelf = useMemo(() => getShelfData(), []);

  const items = useMemo(() => {
    const sorted = [...shelf.items].sort((a, b) => b.loggedDate.localeCompare(a.loggedDate));
    if (filter === 'all') return sorted;
    return sorted.filter((item) => item.kind === filter);
  }, [shelf.items, filter]);

  return (
    <div>
      <header
        style={{
          paddingBottom: 30,
          marginBottom: 32,
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          <span>Curated Archive</span>
        </div>
        <h1 className="hero-headline" style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.75rem)' }}>
          The Reading &amp; <em>Screening Shelf</em>
        </h1>
        <p className="hero-bio" style={{ marginBottom: 0 }}>
          Books and films that shaped how I think about ambition, systems, storytelling, and taste.
          Updated directly from the private Studio.
        </p>
      </header>

      <div className="section-bar" style={{ marginTop: 0 }}>
        <div className="filter-pills">
          <button
            type="button"
            className={`filter-pill${filter === 'all' ? ' active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({shelf.items.length})
          </button>
          <button
            type="button"
            className={`filter-pill${filter === 'book' ? ' active' : ''}`}
            onClick={() => setFilter('book')}
          >
            <BookOpen size={13} />
            Books ({shelf.items.filter((i) => i.kind === 'book').length})
          </button>
          <button
            type="button"
            className={`filter-pill${filter === 'movie' ? ' active' : ''}`}
            onClick={() => setFilter('movie')}
          >
            <Film size={13} />
            Movies ({shelf.items.filter((i) => i.kind === 'movie').length})
          </button>
        </div>
      </div>

      <div className="shelf-grid">
        {items.map((item) => (
          <article className="shelf-item-card" key={item.id}>
            <div>
              <div className="post-card-top" style={{ marginBottom: 10 }}>
                <span className="cat-badge" data-cat={item.kind === 'book' ? 'reads' : 'movies'}>
                  {item.kind === 'book' ? 'Book' : 'Film'}
                </span>
                <span className="mono-meta">{item.year}</span>
              </div>
              <h2
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: '1.3rem',
                  fontWeight: 500,
                  margin: '0 0 4px',
                  lineHeight: 1.25,
                }}
              >
                {item.title}
              </h2>
              <div className="mono-meta" style={{ marginBottom: 12 }}>
                {item.kind === 'book' ? `by ${item.creator}` : `dir. ${item.creator}`}
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: '0.92rem',
                  lineHeight: 1.58,
                  color: 'var(--ink-secondary)',
                }}
              >
                {item.note}
              </p>
            </div>

            <div className="post-card-footer">
              <div className="rating-dots" aria-label={`Rated ${item.rating} out of 5`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={`rating-dot${n <= item.rating ? ' filled' : ''}`} />
                ))}
              </div>
              {item.linkedSlug ? (
                <Link
                  to={`/writing/${item.linkedSlug}`}
                  className="mono-meta"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Read essay →
                </Link>
              ) : (
                <span className="mono-meta">{item.loggedDate}</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
