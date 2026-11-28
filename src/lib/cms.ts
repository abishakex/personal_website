import { SITE_CONFIG } from '../content/site';
import { estimateReadingTime, parseFrontmatter } from './frontmatter';
import type { BlogPost, ShelfData } from './types';

export type CmsMode = 'local-dev' | 'github';

export interface CmsSession {
  mode: CmsMode;
  username: string;
  token?: string;
}

export interface RawPostFile {
  slug: string;
  folder: 'posts' | 'drafts';
  raw: string;
}

const SESSION_KEY = 'abishek-studio-session';

export function loadStoredSession(): CmsSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CmsSession;
    if (parsed.mode === 'local-dev' && !import.meta.env.DEV) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSession(session: CmsSession | null): void {
  try {
    if (!session) {
      sessionStorage.removeItem(SESSION_KEY);
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

export async function isLocalCmsAvailable(): Promise<boolean> {
  if (!import.meta.env.DEV) return false;
  try {
    const res = await fetch('/__cms/status');
    if (!res.ok) return false;
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) return false;
    const data = (await res.json()) as { ok?: boolean };
    return data.ok === true;
  } catch {
    return false;
  }
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function decodeBase64Utf8(base64: string): string {
  const binary = atob(base64.replace(/\s+/g, ''));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

async function githubFetch<T>(
  path: string,
  token: string,
  init: RequestInit = {},
): Promise<T> {
  const res = await fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `GitHub API error (${res.status})`;
    try {
      const errBody = (await res.json()) as { message?: string };
      if (errBody.message) message = errBody.message;
    } catch {
      // keep default message
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export async function verifyGitHubOwner(token: string): Promise<CmsSession> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    throw new Error('Please enter a GitHub Personal Access Token.');
  }

  const user = await githubFetch<{ login: string }>('/user', cleanToken);
  if (user.login.toLowerCase() !== SITE_CONFIG.githubOwner.toLowerCase()) {
    throw new Error(
      `Access denied: token belongs to "${user.login}", not "${SITE_CONFIG.githubOwner}".`,
    );
  }

  const repo = await githubFetch<{ permissions?: { push?: boolean } }>(
    `/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}`,
    cleanToken,
  );
  if (repo.permissions && !repo.permissions.push) {
    throw new Error('Token does not have write (push) permission to this repository.');
  }

  return {
    mode: 'github',
    username: user.login,
    token: cleanToken,
  };
}

function toAdminPost(file: RawPostFile): BlogPost {
  const { data, content } = parseFrontmatter(file.raw);
  return {
    ...data,
    status: file.folder === 'drafts' ? 'draft' : data.status,
    slug: file.slug,
    content,
    readingTimeMinutes: estimateReadingTime(content),
    raw: file.raw,
  };
}

async function fetchGitHubFolder(
  folder: 'posts' | 'drafts',
  token: string,
): Promise<RawPostFile[]> {
  const repoPath = `/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/contents/src/content/${folder}?ref=${SITE_CONFIG.githubBranch}`;
  try {
    const entries = await githubFetch<Array<{ name: string; type: string }>>(repoPath, token);
    const mdEntries = entries.filter((e) => e.type === 'file' && e.name.endsWith('.md'));

    const files = await Promise.all(
      mdEntries.map(async (entry) => {
        const fileData = await githubFetch<{ content: string }>(
          `/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/contents/src/content/${folder}/${entry.name}?ref=${SITE_CONFIG.githubBranch}`,
          token,
        );
        return {
          slug: entry.name.replace(/\.md$/, ''),
          folder,
          raw: decodeBase64Utf8(fileData.content),
        };
      }),
    );
    return files;
  } catch (err) {
    if (err instanceof Error && err.message.includes('404')) {
      return [];
    }
    throw err;
  }
}

export async function cmsLoadAllPosts(session: CmsSession): Promise<BlogPost[]> {
  if (session.mode === 'local-dev') {
    const res = await fetch('/__cms/posts');
    if (!res.ok) throw new Error('Failed to load local posts.');
    const data = (await res.json()) as { files: RawPostFile[] };
    return data.files.map(toAdminPost).sort((a, b) => b.date.localeCompare(a.date));
  }

  if (!session.token) throw new Error('Missing GitHub token.');
  const [posts, drafts] = await Promise.all([
    fetchGitHubFolder('posts', session.token),
    fetchGitHubFolder('drafts', session.token),
  ]);
  return [...posts, ...drafts].map(toAdminPost).sort((a, b) => b.date.localeCompare(a.date));
}

async function getGitHubFileSha(filePath: string, token: string): Promise<string | undefined> {
  try {
    const res = await githubFetch<{ sha: string }>(
      `/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/contents/${filePath}?ref=${SITE_CONFIG.githubBranch}`,
      token,
    );
    return res.sha;
  } catch {
    return undefined;
  }
}

async function putGitHubFile(
  filePath: string,
  content: string,
  message: string,
  token: string,
): Promise<void> {
  const sha = await getGitHubFileSha(filePath, token);
  await githubFetch(
    `/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/contents/${filePath}`,
    token,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        content: encodeBase64Utf8(content),
        branch: SITE_CONFIG.githubBranch,
        ...(sha ? { sha } : {}),
      }),
    },
  );
}

async function deleteGitHubFileIfExists(
  filePath: string,
  message: string,
  token: string,
): Promise<void> {
  const sha = await getGitHubFileSha(filePath, token);
  if (!sha) return;
  await githubFetch(
    `/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/contents/${filePath}`,
    token,
    {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        sha,
        branch: SITE_CONFIG.githubBranch,
      }),
    },
  );
}

export async function cmsSavePost(
  session: CmsSession,
  params: {
    slug: string;
    previousSlug?: string;
    folder: 'posts' | 'drafts';
    raw: string;
  },
): Promise<void> {
  if (session.mode === 'local-dev') {
    const res = await fetch('/__cms/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      throw new Error(err.error ?? 'Failed to save post locally.');
    }
    return;
  }

  if (!session.token) throw new Error('Missing GitHub token.');
  const targetPath = `src/content/${params.folder}/${params.slug}.md`;
  const otherFolder = params.folder === 'drafts' ? 'posts' : 'drafts';

  await putGitHubFile(
    targetPath,
    params.raw,
    `cms: ${params.folder === 'posts' ? 'publish' : 'save draft'} ${params.slug}`,
    session.token,
  );

  // Clean up opposite folder or previous slug if moved/renamed
  const cleanupPaths = new Set<string>([`src/content/${otherFolder}/${params.slug}.md`]);
  if (params.previousSlug && params.previousSlug !== params.slug) {
    cleanupPaths.add(`src/content/${params.folder}/${params.previousSlug}.md`);
    cleanupPaths.add(`src/content/${otherFolder}/${params.previousSlug}.md`);
  }

  for (const oldPath of cleanupPaths) {
    await deleteGitHubFileIfExists(oldPath, `cms: remove superseded ${oldPath}`, session.token);
  }
}

export async function cmsDeletePost(session: CmsSession, slug: string): Promise<void> {
  if (session.mode === 'local-dev') {
    const res = await fetch('/__cms/posts', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug }),
    });
    if (!res.ok) throw new Error('Failed to delete local post.');
    return;
  }

  if (!session.token) throw new Error('Missing GitHub token.');
  await Promise.all([
    deleteGitHubFileIfExists(`src/content/posts/${slug}.md`, `cms: delete ${slug}`, session.token),
    deleteGitHubFileIfExists(`src/content/drafts/${slug}.md`, `cms: delete draft ${slug}`, session.token),
  ]);
}

export async function cmsLoadShelf(session: CmsSession): Promise<ShelfData> {
  if (session.mode === 'local-dev') {
    const res = await fetch('/__cms/shelf');
    if (!res.ok) throw new Error('Failed to load local shelf.json');
    return (await res.json()) as ShelfData;
  }

  if (!session.token) throw new Error('Missing GitHub token.');
  const file = await githubFetch<{ content: string }>(
    `/repos/${SITE_CONFIG.githubOwner}/${SITE_CONFIG.githubRepo}/contents/src/content/shelf.json?ref=${SITE_CONFIG.githubBranch}`,
    session.token,
  );
  return JSON.parse(decodeBase64Utf8(file.content)) as ShelfData;
}

export async function cmsSaveShelf(session: CmsSession, shelf: ShelfData): Promise<void> {
  if (session.mode === 'local-dev') {
    const res = await fetch('/__cms/shelf', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shelf),
    });
    if (!res.ok) throw new Error('Failed to save local shelf.json');
    return;
  }

  if (!session.token) throw new Error('Missing GitHub token.');
  await putGitHubFile(
    'src/content/shelf.json',
    `${JSON.stringify(shelf, null, 2)}\n`,
    'cms: update shelf & reading desk',
    session.token,
  );
}
