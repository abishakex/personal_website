import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CATEGORY_META } from '../content/site';
import { extractTocHeadings } from '../lib/frontmatter';
import { formatDisplayDate, getPostBySlug, getRelatedPosts } from '../lib/posts';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

export const ArticlePage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [progress, setProgress] = useState(0);

  const post = useMemo(() => (slug ? getPostBySlug(slug) : undefined), [slug]);
  const headings = useMemo(() => (post ? extractTocHeadings(post.content) : []), [post]);
  const related = useMemo(() => (post ? getRelatedPosts(post, 2) : []), [post]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      if (max <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  if (!post) {
    return (
      <div className="desk-card" style={{ maxWidth: 560, margin: '40px auto', textAlign: 'center' }}>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontWeight: 500 }}>Essay not found</h1>
        <p style={{ color: 'var(--ink-secondary)' }}>
          This essay may have been moved, renamed, or saved as a private draft.
        </p>
        <Link to="/" className="btn-primary" style={{ marginTop: 12 }}>
          <ArrowLeft size={15} /> Back to writing
        </Link>
      </div>
    );
  }

  const hasDossier =
    Boolean(post.author) ||
    Boolean(post.director) ||
    Boolean(post.releaseYear) ||
    typeof post.rating === 'number' ||
    Boolean(post.series);

  return (
    <>
      <div className="reading-progress" style={{ width: `${progress}%` }} aria-hidden="true" />

      <div className="article-layout">
        <article>
          <div style={{ marginBottom: 22 }}>
            <Link
              to="/"
              className="mono-meta"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <ArrowLeft size={13} /> All essays
            </Link>
          </div>

          <header className="article-header">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
              <span className="cat-badge" data-cat={post.category}>
                {CATEGORY_META[post.category].label}
              </span>
              <span className="mono-meta">{formatDisplayDate(post.date)}</span>
              <span className="mono-meta">·</span>
              <span className="mono-meta">{post.readingTimeMinutes} min read</span>
            </div>

            <h1 className="article-title">{post.title}</h1>

            {post.subtitle && <p className="article-subtitle">{post.subtitle}</p>}

            {post.tags.length > 0 && (
              <div className="tag-row">
                {post.tags.map((tag) => (
                  <span className="tag-chip" key={tag}>
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {hasDossier && (
              <div className="article-dossier">
                {post.author && (
                  <div>
                    <span className="dossier-field-label">Author</span>
                    <span className="dossier-field-value">{post.author}</span>
                  </div>
                )}
                {post.director && (
                  <div>
                    <span className="dossier-field-label">Director</span>
                    <span className="dossier-field-value">{post.director}</span>
                  </div>
                )}
                {post.releaseYear && (
                  <div>
                    <span className="dossier-field-label">Year</span>
                    <span className="dossier-field-value">{post.releaseYear}</span>
                  </div>
                )}
                {post.series && (
                  <div>
                    <span className="dossier-field-label">Series</span>
                    <span className="dossier-field-value">{post.series}</span>
                  </div>
                )}
                {typeof post.rating === 'number' && (
                  <div>
                    <span className="dossier-field-label">Rating</span>
                    <div className="rating-dots" style={{ marginTop: 4 }}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className={`rating-dot${n <= post.rating! ? ' filled' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </header>

          <MarkdownRenderer content={post.content} />

          {related.length > 0 && (
            <section
              style={{
                marginTop: 56,
                paddingTop: 32,
                borderTop: '1px solid var(--border-hairline)',
              }}
            >
              <div className="mono-meta" style={{ marginBottom: 16, textTransform: 'uppercase' }}>
                Continue Reading
              </div>
              <div className="post-grid">
                {related.map((item) => (
                  <Link to={`/writing/${item.slug}`} className="post-card" key={item.slug}>
                    <div>
                      <div className="post-card-top">
                        <span className="cat-badge" data-cat={item.category}>
                          {CATEGORY_META[item.category].label}
                        </span>
                        <span className="mono-meta">{item.readingTimeMinutes} min</span>
                      </div>
                      <h3 className="post-card-title" style={{ fontSize: '1.2rem' }}>
                        {item.title}
                      </h3>
                    </div>
                    <span
                      className="mono-meta"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        color: 'var(--accent-primary)',
                      }}
                    >
                      Read <ArrowRight size={13} />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {headings.length > 0 && (
          <aside className="toc-rail" aria-label="Table of contents">
            <h2 className="toc-title">In This Essay</h2>
            <ul className="toc-list">
              {headings.map((h) => (
                <li key={h.id}>
                  <a
                    href={`#${h.id}`}
                    className={`toc-link${h.depth === 3 ? ' depth-3' : ''}`}
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
                    }}
                  >
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
  );
};
