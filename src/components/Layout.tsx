import React, { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Lock, Moon, Search, Sun, X } from 'lucide-react';
import { CATEGORY_META, SITE_CONFIG } from '../content/site';
import { formatDisplayDate, getPublishedPosts } from '../lib/posts';
import { useTheme } from '../lib/theme';
import { BrandMark } from './Illustrations';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, toggleTheme } = useTheme();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const posts = useMemo(() => getPublishedPosts(), []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        navigate('/admin');
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts.slice(0, 8);
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        (p.author?.toLowerCase().includes(q) ?? false) ||
        (p.director?.toLowerCase().includes(q) ?? false),
    );
  }, [posts, query]);

  return (
    <div className="site-shell">
      <header className="masthead">
        <div className="container masthead-inner">
          <Link to="/" className="brand-lockup" aria-label={SITE_CONFIG.name}>
            <BrandMark size={34} />
            <div>
              <span className="brand-title">{SITE_CONFIG.shortName}</span>
              <span className="brand-subtitle">{SITE_CONFIG.subtitle}</span>
            </div>
          </Link>

          <nav className="nav-cluster" aria-label="Primary navigation">
            <div className="nav-links">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Writing
              </NavLink>
              <NavLink
                to="/shelf"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                Shelf
              </NavLink>
              <NavLink
                to="/about"
                className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              >
                About
              </NavLink>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setSearchOpen(true)}
              aria-label="Search essays"
            >
              <Search size={14} />
              <span className="kbd">⌘K</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to Dark Academia mode' : 'Switch to Editorial Paper mode'}
              title={theme === 'light' ? 'Study (Dark Mode)' : 'Paper (Light Mode)'}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              <span>{theme === 'light' ? 'Study' : 'Paper'}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="main-content">
        <div className="container">{children}</div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <span>© {new Date().getFullYear()} {SITE_CONFIG.name}</span>
          </div>

          <div className="footer-links">
            <a
              className="footer-link"
              href={SITE_CONFIG.links.resume}
              target="_blank"
              rel="noopener noreferrer"
            >
              Resume
            </a>
            <a
              className="footer-link"
              href={SITE_CONFIG.links.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            <a
              className="footer-link"
              href={SITE_CONFIG.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
            <a className="footer-link" href={SITE_CONFIG.links.email}>
              Email
            </a>
            <Link
              to="/admin"
              className="footer-link"
              title="Author Studio (Private)"
              aria-label="Author Studio"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, opacity: 0.72 }}
            >
              <Lock size={12} />
              <span>Studio</span>
            </Link>
          </div>
        </div>
      </footer>

      {searchOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search essays"
          onClick={() => setSearchOpen(false)}
        >
          <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
            <div className="search-input-row">
              <Search size={16} style={{ color: 'var(--ink-muted)' }} />
              <input
                type="text"
                autoFocus
                className="search-input"
                placeholder="Search essays, books, films, or tags…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSearchOpen(false)}
                aria-label="Close search"
              >
                <X size={14} />
              </button>
            </div>
            <div className="search-results">
              {filteredPosts.length === 0 ? (
                <div style={{ padding: '24px 14px', color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                  No matching essays found.
                </div>
              ) : (
                filteredPosts.map((post) => (
                  <div
                    key={post.slug}
                    className="search-result-row"
                    onClick={() => {
                      setSearchOpen(false);
                      setQuery('');
                      navigate(`/writing/${post.slug}`);
                    }}
                  >
                    <div>
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.06rem' }}>
                        {post.title}
                      </div>
                      <div className="mono-meta" style={{ marginTop: 2 }}>
                        {CATEGORY_META[post.category].label} · {formatDisplayDate(post.date)}
                      </div>
                    </div>
                    <span className="cat-badge" data-cat={post.category}>
                      {CATEGORY_META[post.category].shortLabel}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
