import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookMarked,
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Lock,
  LogOut,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CATEGORIES_ORDER, CATEGORY_META, SITE_CONFIG } from '../content/site';
import {
  cmsDeletePost,
  cmsLoadAllPosts,
  cmsLoadShelf,
  cmsSavePost,
  cmsSaveShelf,
  isLocalCmsAvailable,
  loadStoredSession,
  saveStoredSession,
  verifyGitHubOwner,
  type CmsSession,
} from '../lib/cms';
import { serializePostMarkdown, slugify } from '../lib/frontmatter';
import type { BlogPost, PostCategory, PostStatus, ShelfData, ShelfItem } from '../lib/types';
import { MarkdownRenderer } from '../components/MarkdownRenderer';

interface DraftEditorState {
  originalSlug?: string;
  slug: string;
  slugTouched: boolean;
  title: string;
  subtitle: string;
  date: string;
  category: PostCategory;
  status: PostStatus;
  excerpt: string;
  tagsInput: string;
  featured: boolean;
  author: string;
  director: string;
  releaseYear: string;
  rating: string;
  series: string;
  content: string;
}

function makeEmptyEditor(): DraftEditorState {
  return {
    slug: '',
    slugTouched: false,
    title: '',
    subtitle: '',
    date: new Date().toISOString().slice(0, 10),
    category: 'engineering',
    status: 'draft',
    excerpt: '',
    tagsInput: '',
    featured: false,
    author: '',
    director: '',
    releaseYear: '',
    rating: '',
    series: '',
    content: '## Opening\n\nWrite your thoughts here...\n',
  };
}

function postToEditor(post: BlogPost): DraftEditorState {
  return {
    originalSlug: post.slug,
    slug: post.slug,
    slugTouched: true,
    title: post.title,
    subtitle: post.subtitle ?? '',
    date: post.date,
    category: post.category,
    status: post.status,
    excerpt: post.excerpt,
    tagsInput: post.tags.join(', '),
    featured: Boolean(post.featured),
    author: post.author ?? '',
    director: post.director ?? '',
    releaseYear: post.releaseYear ?? '',
    rating: typeof post.rating === 'number' ? String(post.rating) : '',
    series: post.series ?? '',
    content: post.content,
  };
}

export const AdminPage: React.FC = () => {
  const [session, setSession] = useState<CmsSession | null>(() => loadStoredSession());
  const [localAvailable, setLocalAvailable] = useState(false);
  const [tokenInput, setTokenInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<'posts' | 'shelf'>('posts');
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [shelf, setShelf] = useState<ShelfData | null>(null);
  const [editor, setEditor] = useState<DraftEditorState>(() => makeEmptyEditor());
  const [filterStatus, setFilterStatus] = useState<'all' | 'published' | 'draft'>('all');

  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    void isLocalCmsAvailable().then(setLocalAvailable);
  }, []);

  const loadWorkspaceData = useCallback(async (activeSession: CmsSession) => {
    setBusy(true);
    setNotice(null);
    try {
      const [loadedPosts, loadedShelf] = await Promise.all([
        cmsLoadAllPosts(activeSession),
        cmsLoadShelf(activeSession),
      ]);
      setPosts(loadedPosts);
      setShelf(loadedShelf);
      if (loadedPosts.length > 0) {
        setEditor(postToEditor(loadedPosts[0]));
      }
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Unable to load workspace data.',
      });
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (session) {
      void loadWorkspaceData(session);
    }
  }, [session, loadWorkspaceData]);

  const handleGitHubLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const verified = await verifyGitHubOwner(tokenInput);
      saveStoredSession(verified);
      setSession(verified);
      setTokenInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLocalDevLogin = () => {
    const devSession: CmsSession = {
      mode: 'local-dev',
      username: `${SITE_CONFIG.githubOwner} (local)`,
    };
    saveStoredSession(devSession);
    setSession(devSession);
  };

  const handleSignOut = () => {
    saveStoredSession(null);
    setSession(null);
    setPosts([]);
    setShelf(null);
    setNotice(null);
  };

  const filteredPosts = useMemo(() => {
    if (filterStatus === 'all') return posts;
    return posts.filter((p) => p.status === filterStatus);
  }, [posts, filterStatus]);

  const buildSerializedMarkdown = (): { slug: string; raw: string } => {
    const finalSlug = slugify(editor.slug || editor.title || 'untitled-note');
    const tags = editor.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedRating = editor.rating ? Number(editor.rating) : undefined;

    const raw = serializePostMarkdown(
      {
        title: editor.title.trim() || 'Untitled Note',
        subtitle: editor.subtitle.trim() || undefined,
        date: editor.date || new Date().toISOString().slice(0, 10),
        category: editor.category,
        status: editor.status,
        excerpt: editor.excerpt.trim(),
        tags,
        featured: editor.featured,
        author: editor.author.trim() || undefined,
        director: editor.director.trim() || undefined,
        releaseYear: editor.releaseYear.trim() || undefined,
        rating:
          parsedRating && !Number.isNaN(parsedRating)
            ? Math.min(5, Math.max(1, parsedRating))
            : undefined,
        series: editor.series.trim() || undefined,
      },
      editor.content,
    );

    return { slug: finalSlug, raw };
  };

  const handleSavePost = async (overrideStatus?: PostStatus) => {
    if (!session) return;
    const statusToSave = overrideStatus ?? editor.status;
    if (!editor.title.trim()) {
      setNotice({ kind: 'err', text: 'Please add a title before saving.' });
      return;
    }

    const nextEditor = { ...editor, status: statusToSave };
    setEditor(nextEditor);

    const finalSlug = slugify(nextEditor.slug || nextEditor.title);
    if (!finalSlug) {
      setNotice({ kind: 'err', text: 'Please enter a valid URL slug.' });
      return;
    }

    const tags = nextEditor.tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const parsedRating = nextEditor.rating ? Number(nextEditor.rating) : undefined;
    const raw = serializePostMarkdown(
      {
        title: nextEditor.title.trim(),
        subtitle: nextEditor.subtitle.trim() || undefined,
        date: nextEditor.date,
        category: nextEditor.category,
        status: statusToSave,
        excerpt: nextEditor.excerpt.trim(),
        tags,
        featured: nextEditor.featured,
        author: nextEditor.author.trim() || undefined,
        director: nextEditor.director.trim() || undefined,
        releaseYear: nextEditor.releaseYear.trim() || undefined,
        rating:
          parsedRating && !Number.isNaN(parsedRating)
            ? Math.min(5, Math.max(1, parsedRating))
            : undefined,
        series: nextEditor.series.trim() || undefined,
      },
      nextEditor.content,
    );

    setBusy(true);
    setNotice(null);
    try {
      await cmsSavePost(session, {
        slug: finalSlug,
        previousSlug: editor.originalSlug,
        folder: statusToSave === 'draft' ? 'drafts' : 'posts',
        raw,
      });

      const refreshed = await cmsLoadAllPosts(session);
      setPosts(refreshed);
      const saved = refreshed.find((p) => p.slug === finalSlug);
      if (saved) setEditor(postToEditor(saved));

      setNotice({
        kind: 'ok',
        text:
          session.mode === 'github'
            ? `Committed "${finalSlug}.md" to GitHub (${statusToSave}). Site will rebuild via Actions.`
            : `Saved "${finalSlug}.md" locally (${statusToSave}).`,
      });
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Save failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePost = async () => {
    if (!session || !editor.originalSlug) return;
    if (!window.confirm(`Delete "${editor.title || editor.originalSlug}" permanently?`)) {
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      await cmsDeletePost(session, editor.originalSlug);
      const refreshed = await cmsLoadAllPosts(session);
      setPosts(refreshed);
      setEditor(refreshed.length > 0 ? postToEditor(refreshed[0]) : makeEmptyEditor());
      setNotice({ kind: 'ok', text: `Deleted "${editor.originalSlug}".` });
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Delete failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDownloadMarkdown = () => {
    const { slug, raw } = buildSerializedMarkdown();
    const blob = new Blob([raw], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveShelf = async () => {
    if (!session || !shelf) return;
    setBusy(true);
    setNotice(null);
    try {
      await cmsSaveShelf(session, shelf);
      setNotice({
        kind: 'ok',
        text:
          session.mode === 'github'
            ? 'Updated shelf.json on GitHub. Site will rebuild automatically.'
            : 'Saved shelf.json locally.',
      });
    } catch (err) {
      setNotice({
        kind: 'err',
        text: err instanceof Error ? err.message : 'Failed to save shelf.',
      });
    } finally {
      setBusy(false);
    }
  };

  const addShelfItem = () => {
    if (!shelf) return;
    const newItem: ShelfItem = {
      id: `item-${Date.now()}`,
      kind: 'book',
      title: 'New Title',
      creator: '',
      year: String(new Date().getFullYear()),
      rating: 5,
      note: '',
      loggedDate: new Date().toISOString().slice(0, 10),
    };
    setShelf({ ...shelf, items: [newItem, ...shelf.items] });
  };

  // Locked Private Gate
  if (!session) {
    return (
      <div className="admin-gate">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <span className="cat-badge" data-cat="reads">
            <Lock size={11} /> Private Studio
          </span>
        </div>
        <h1
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.85rem',
            fontWeight: 500,
            margin: '0 0 10px',
          }}
        >
          Author Desk Sign-In
        </h1>
        <p style={{ color: 'var(--ink-secondary)', fontSize: '0.94rem', margin: '0 0 22px' }}>
          This workspace is restricted to <strong>@{SITE_CONFIG.githubOwner}</strong>. Drafts and
          publishing tools are excluded from the public view.
        </p>

        {localAvailable && (
          <div
            style={{
              padding: 16,
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-hairline)',
              marginBottom: 20,
            }}
          >
            <div className="mono-meta" style={{ marginBottom: 8 }}>
              Local Development Detected
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={handleLocalDevLogin}
            >
              <ShieldCheck size={15} />
              Enter Local Studio (Disk Sync)
            </button>
          </div>
        )}

        <form onSubmit={handleGitHubLogin}>
          <label className="field-label" htmlFor="gh-token">
            GitHub Fine-Grained Token (@{SITE_CONFIG.githubOwner})
          </label>
          <input
            id="gh-token"
            type="password"
            className="field-input"
            placeholder="github_pat_..."
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            autoComplete="off"
          />
          <p className="mono-meta" style={{ marginTop: 8, lineHeight: 1.5 }}>
            Needs Contents (Read &amp; Write) on {SITE_CONFIG.githubOwner}/{SITE_CONFIG.githubRepo}.
            Stored in sessionStorage only.
          </p>

          {authError && (
            <div
              style={{
                marginTop: 12,
                padding: '10px 12px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
                fontSize: '0.86rem',
              }}
            >
              {authError}
            </div>
          )}

          <button
            type="submit"
            className="btn-secondary"
            disabled={authLoading}
            style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}
          >
            {authLoading ? 'Verifying with GitHub…' : 'Sign in with GitHub Token'}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div>
      {/* Studio Top Bar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          paddingBottom: 20,
          marginBottom: 24,
          borderBottom: '1px solid var(--border-hairline)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '1.75rem',
                fontWeight: 500,
                margin: 0,
              }}
            >
              Author Studio
            </h1>
            <span className="cat-badge" data-cat="leadership">
              {session.mode === 'github' ? 'GitHub Live' : 'Local Disk'} · @{session.username}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className={`filter-pill${activeTab === 'posts' ? ' active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <FileText size={13} /> Essays &amp; Drafts
          </button>
          <button
            type="button"
            className={`filter-pill${activeTab === 'shelf' ? ' active' : ''}`}
            onClick={() => setActiveTab('shelf')}
          >
            <BookMarked size={13} /> Shelf
          </button>
          <button type="button" className="icon-btn" onClick={handleSignOut}>
            <LogOut size={13} /> Sign out
          </button>
        </div>
      </div>

      {notice && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '11px 14px',
            borderRadius: 'var(--radius-sm)',
            marginBottom: 18,
            background:
              notice.kind === 'ok' ? 'var(--accent-secondary-soft)' : 'var(--accent-primary-soft)',
            color: notice.kind === 'ok' ? 'var(--accent-secondary)' : 'var(--accent-primary)',
            fontSize: '0.88rem',
          }}
        >
          <CheckCircle2 size={15} />
          <span>{notice.text}</span>
        </div>
      )}

      {activeTab === 'posts' ? (
        <div className="admin-shell">
          {/* Sidebar List */}
          <aside className="admin-sidebar">
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
              onClick={() => {
                setEditor(makeEmptyEditor());
                setNotice(null);
              }}
            >
              <Plus size={15} /> New Essay
            </button>

            <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
              {(['all', 'published', 'draft'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`filter-pill${filterStatus === status ? ' active' : ''}`}
                  style={{ padding: '4px 9px', fontSize: '0.75rem' }}
                  onClick={() => setFilterStatus(status)}
                >
                  {status}
                </button>
              ))}
            </div>

            {filteredPosts.map((p) => (
              <button
                key={p.slug}
                type="button"
                className={`admin-post-item${editor.originalSlug === p.slug ? ' active' : ''}`}
                onClick={() => {
                  setEditor(postToEditor(p));
                  setNotice(null);
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: '0.98rem',
                    fontWeight: 500,
                    marginBottom: 4,
                  }}
                >
                  {p.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="mono-meta" style={{ fontSize: '0.68rem' }}>
                    {p.status === 'draft' ? '● Draft' : '○ Live'}
                  </span>
                  <span className="mono-meta" style={{ fontSize: '0.68rem' }}>
                    {CATEGORY_META[p.category].shortLabel}
                  </span>
                  <span className="mono-meta" style={{ fontSize: '0.68rem' }}>
                    {p.date}
                  </span>
                </div>
              </button>
            ))}
          </aside>

          {/* Main Split Editor */}
          <section className="admin-workspace">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                paddingBottom: 16,
                marginBottom: 18,
                borderBottom: '1px solid var(--border-hairline)',
              }}
            >
              <span className="mono-meta">
                {editor.originalSlug ? `Editing: ${editor.originalSlug}.md` : 'New Unsaved Essay'}
              </span>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {editor.originalSlug && editor.status === 'published' && (
                  <Link
                    to={`/writing/${editor.originalSlug}`}
                    target="_blank"
                    className="icon-btn"
                  >
                    <ExternalLink size={13} /> View live
                  </Link>
                )}
                <button type="button" className="icon-btn" onClick={handleDownloadMarkdown}>
                  <Download size={13} /> Export .md
                </button>
                {editor.originalSlug && (
                  <button
                    type="button"
                    className="icon-btn"
                    disabled={busy}
                    onClick={handleDeletePost}
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={busy}
                  onClick={() => void handleSavePost('draft')}
                >
                  Save Draft
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={busy}
                  onClick={() => void handleSavePost('published')}
                >
                  <Save size={14} /> {busy ? 'Saving…' : 'Publish'}
                </button>
              </div>
            </div>

            <div className="field-grid">
              <div>
                <label className="field-label">Title</label>
                <input
                  className="field-input"
                  value={editor.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditor((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: prev.slugTouched ? prev.slug : slugify(nextTitle),
                    }));
                  }}
                  placeholder="Essay title"
                />
              </div>

              <div>
                <label className="field-label">URL Slug</label>
                <input
                  className="field-input"
                  value={editor.slug}
                  onChange={(e) =>
                    setEditor((prev) => ({
                      ...prev,
                      slug: slugify(e.target.value),
                      slugTouched: true,
                    }))
                  }
                  placeholder="my-essay-slug"
                />
              </div>

              <div>
                <label className="field-label">Category</label>
                <select
                  className="field-select"
                  value={editor.category}
                  onChange={(e) =>
                    setEditor((prev) => ({
                      ...prev,
                      category: e.target.value as PostCategory,
                    }))
                  }
                >
                  {CATEGORIES_ORDER.map((cat) => (
                    <option key={cat} value={cat}>
                      {CATEGORY_META[cat].label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="field-label">Publish Date</label>
                <input
                  type="date"
                  className="field-input"
                  value={editor.date}
                  onChange={(e) => setEditor((prev) => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div>
                <label className="field-label">Subtitle (Optional Italic Deck)</label>
                <input
                  className="field-input"
                  value={editor.subtitle}
                  onChange={(e) => setEditor((prev) => ({ ...prev, subtitle: e.target.value }))}
                  placeholder="One-line thesis or epigraph"
                />
              </div>

              <div>
                <label className="field-label">Tags (Comma-separated)</label>
                <input
                  className="field-input"
                  value={editor.tagsInput}
                  onChange={(e) => setEditor((prev) => ({ ...prev, tagsInput: e.target.value }))}
                  placeholder="systems, leadership, cinema"
                />
              </div>
            </div>

            {/* Category-Specific Dossier Fields */}
            <div className="field-grid">
              {editor.category === 'reads' && (
                <>
                  <div>
                    <label className="field-label">Book Author</label>
                    <input
                      className="field-input"
                      value={editor.author}
                      onChange={(e) => setEditor((prev) => ({ ...prev, author: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="field-label">Release Year &amp; Rating (1–5)</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="field-input"
                        placeholder="Year"
                        value={editor.releaseYear}
                        onChange={(e) =>
                          setEditor((prev) => ({ ...prev, releaseYear: e.target.value }))
                        }
                      />
                      <input
                        type="number"
                        min={1}
                        max={5}
                        className="field-input"
                        placeholder="1-5"
                        value={editor.rating}
                        onChange={(e) => setEditor((prev) => ({ ...prev, rating: e.target.value }))}
                      />
                    </div>
                  </div>
                </>
              )}

              {editor.category === 'movies' && (
                <>
                  <div>
                    <label className="field-label">Director</label>
                    <input
                      className="field-input"
                      value={editor.director}
                      onChange={(e) => setEditor((prev) => ({ ...prev, director: e.target.value }))}
                    />
                  </div>
                  <div>
                    <label className="field-label">Release Year &amp; Rating (1–5)</label>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <input
                        className="field-input"
                        placeholder="Year"
                        value={editor.releaseYear}
                        onChange={(e) =>
                          setEditor((prev) => ({ ...prev, releaseYear: e.target.value }))
                        }
                      />
                      <input
                        type="number"
                        min={1}
                        max={5}
                        className="field-input"
                        placeholder="1-5"
                        value={editor.rating}
                        onChange={(e) => setEditor((prev) => ({ ...prev, rating: e.target.value }))}
                      />
                    </div>
                  </div>
                </>
              )}

              {(editor.category === 'engineering' || editor.category === 'leadership') && (
                <div>
                  <label className="field-label">Series (Optional)</label>
                  <input
                    className="field-input"
                    value={editor.series}
                    onChange={(e) => setEditor((prev) => ({ ...prev, series: e.target.value }))}
                    placeholder="e.g. Systems & Craft"
                  />
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, paddingTop: 20 }}>
                <input
                  id="featured-toggle"
                  type="checkbox"
                  checked={editor.featured}
                  onChange={(e) => setEditor((prev) => ({ ...prev, featured: e.target.checked }))}
                />
                <label htmlFor="featured-toggle" style={{ fontSize: '0.9rem', cursor: 'pointer' }}>
                  Feature at top of homepage
                </label>
              </div>
            </div>

            <div>
              <label className="field-label">Card Excerpt</label>
              <textarea
                rows={2}
                className="field-textarea"
                value={editor.excerpt}
                onChange={(e) => setEditor((prev) => ({ ...prev, excerpt: e.target.value }))}
                placeholder="Concise 1–2 sentence summary shown on essay cards"
              />
            </div>

            {/* Split Markdown + Live Preview */}
            <div className="editor-split">
              <div className="editor-pane">
                <div className="editor-pane-header">Markdown Source</div>
                <textarea
                  className="markdown-textarea"
                  value={editor.content}
                  onChange={(e) => setEditor((prev) => ({ ...prev, content: e.target.value }))}
                />
              </div>

              <div className="editor-pane">
                <div className="editor-pane-header">Live Essay Preview</div>
                <div className="preview-scroll">
                  <MarkdownRenderer content={editor.content} />
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : (
        /* Shelf Editor */
        <section className="admin-workspace">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 20,
              paddingBottom: 14,
              borderBottom: '1px solid var(--border-hairline)',
            }}
          >
            <div>
              <h2 style={{ fontFamily: 'var(--font-serif)', margin: 0, fontWeight: 500 }}>
                Reading &amp; Screening Shelf
              </h2>
              <p className="mono-meta" style={{ margin: '4px 0 0' }}>
                Updates the books and movies logged on the /shelf archive.
              </p>
            </div>
            <button
              type="button"
              className="btn-primary"
              disabled={busy || !shelf}
              onClick={() => void handleSaveShelf()}
            >
              <Save size={14} /> {busy ? 'Saving…' : 'Save Shelf'}
            </button>
          </div>

          {shelf && (
            <>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  margin: '8px 0 14px',
                }}
              >
                <h3 style={{ fontSize: '1rem', margin: 0 }}>Shelf Entries ({shelf.items.length})</h3>
                <button type="button" className="btn-secondary" onClick={addShelfItem}>
                  <Plus size={14} /> Add Book / Film
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {shelf.items.map((item, idx) => (
                  <div
                    key={item.id}
                    style={{
                      padding: 16,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    <div className="field-grid" style={{ gridTemplateColumns: '110px 1fr 1fr 90px 80px' }}>
                      <div>
                        <label className="field-label">Kind</label>
                        <select
                          className="field-select"
                          value={item.kind}
                          onChange={(e) => {
                            const next = [...shelf.items];
                            next[idx] = { ...item, kind: e.target.value as 'book' | 'movie' };
                            setShelf({ ...shelf, items: next });
                          }}
                        >
                          <option value="book">Book</option>
                          <option value="movie">Movie</option>
                        </select>
                      </div>
                      <div>
                        <label className="field-label">Title</label>
                        <input
                          className="field-input"
                          value={item.title}
                          onChange={(e) => {
                            const next = [...shelf.items];
                            next[idx] = { ...item, title: e.target.value };
                            setShelf({ ...shelf, items: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className="field-label">
                          {item.kind === 'book' ? 'Author' : 'Director'}
                        </label>
                        <input
                          className="field-input"
                          value={item.creator}
                          onChange={(e) => {
                            const next = [...shelf.items];
                            next[idx] = { ...item, creator: e.target.value };
                            setShelf({ ...shelf, items: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className="field-label">Year</label>
                        <input
                          className="field-input"
                          value={item.year}
                          onChange={(e) => {
                            const next = [...shelf.items];
                            next[idx] = { ...item, year: e.target.value };
                            setShelf({ ...shelf, items: next });
                          }}
                        />
                      </div>
                      <div>
                        <label className="field-label">Rating</label>
                        <input
                          type="number"
                          min={1}
                          max={5}
                          className="field-input"
                          value={item.rating}
                          onChange={(e) => {
                            const next = [...shelf.items];
                            next[idx] = {
                              ...item,
                              rating: Math.min(5, Math.max(1, Number(e.target.value) || 1)),
                            };
                            setShelf({ ...shelf, items: next });
                          }}
                        />
                      </div>
                    </div>

                    <div className="field-grid" style={{ marginBottom: 0 }}>
                      <div>
                        <label className="field-label">Short Note</label>
                        <input
                          className="field-input"
                          value={item.note}
                          onChange={(e) => {
                            const next = [...shelf.items];
                            next[idx] = { ...item, note: e.target.value };
                            setShelf({ ...shelf, items: next });
                          }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                        <div style={{ flex: 1 }}>
                          <label className="field-label">Linked Essay Slug (Optional)</label>
                          <input
                            className="field-input"
                            value={item.linkedSlug ?? ''}
                            onChange={(e) => {
                              const next = [...shelf.items];
                              next[idx] = {
                                ...item,
                                linkedSlug: e.target.value.trim() || undefined,
                              };
                              setShelf({ ...shelf, items: next });
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ color: 'var(--accent-primary)', height: 39 }}
                          onClick={() => {
                            setShelf({
                              ...shelf,
                              items: shelf.items.filter((_, i) => i !== idx),
                            });
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
};
