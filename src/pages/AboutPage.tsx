import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES_ORDER, CATEGORY_META, SITE_CONFIG } from '../content/site';
import { CategoryIllustration } from '../components/Illustrations';

export const AboutPage: React.FC = () => {
  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <header
        style={{
          paddingBottom: 32,
          marginBottom: 36,
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div className="hero-eyebrow">
          <span className="hero-eyebrow-dot" />
          <span>About</span>
        </div>
        <h1 className="hero-headline" style={{ fontSize: 'clamp(2rem, 3.8vw, 2.85rem)' }}>
          {SITE_CONFIG.name}
        </h1>
        <p className="hero-bio" style={{ marginBottom: 22 }}>
          I build software in the Bay Area and keep this notebook to think clearly in public—about
          engineering architecture, technical leadership, literature, and cinema.
        </p>

        <div className="hero-actions">
          <a
            href={SITE_CONFIG.links.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Resume (PDF) <ArrowUpRight size={14} />
          </a>
          <a
            href={SITE_CONFIG.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            LinkedIn <ArrowUpRight size={14} />
          </a>
          <a
            href={SITE_CONFIG.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            GitHub <ArrowUpRight size={14} />
          </a>
          <a href={SITE_CONFIG.links.email} className="btn-secondary">
            Email
          </a>
        </div>
      </header>

      <section>
        <h2 className="section-heading" style={{ marginBottom: 20 }}>
          Four Themes I Return To
        </h2>
        <div className="post-grid">
          {CATEGORIES_ORDER.map((cat) => (
            <div className="desk-card" key={cat} style={{ background: 'var(--bg-elevated)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div>
                  <span className="cat-badge" data-cat={cat}>
                    {CATEGORY_META[cat].label}
                  </span>
                  <p
                    style={{
                      margin: '14px 0 0',
                      fontSize: '0.94rem',
                      lineHeight: 1.6,
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {CATEGORY_META[cat].description}
                  </p>
                </div>
                <div style={{ flexShrink: 0, opacity: 0.9, transform: 'scale(0.7)', transformOrigin: 'top right' }}>
                  <CategoryIllustration category={cat} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
