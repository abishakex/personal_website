import fs from 'node:fs/promises';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

const CONTENT_ROOT = path.resolve(process.cwd(), 'src/content');
const POSTS_DIR = path.join(CONTENT_ROOT, 'posts');
const DRAFTS_DIR = path.join(CONTENT_ROOT, 'drafts');
const SHELF_FILE = path.join(CONTENT_ROOT, 'shelf.json');

const SAFE_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

async function readBody(req: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString('utf8');
}

function sendJson(res: ServerResponse, status: number, data: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(data));
}

async function listMarkdownFiles(dir: string, folder: 'posts' | 'drafts') {
  await fs.mkdir(dir, { recursive: true });
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: Array<{ slug: string; folder: 'posts' | 'drafts'; raw: string }> = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const slug = entry.name.replace(/\.md$/, '');
    const raw = await fs.readFile(path.join(dir, entry.name), 'utf8');
    results.push({ slug, folder, raw });
  }
  return results;
}

/**
 * Dev-only Vite middleware exposing local disk CMS endpoints for /admin.
 * Never included in production builds (`vite build`).
 */
export function localCmsPlugin(): Plugin {
  return {
    name: 'local-cms-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url?.split('?')[0] ?? '';
        if (!url.startsWith('/__cms')) {
          next();
          return;
        }

        try {
          if (url === '/__cms/status' && req.method === 'GET') {
            sendJson(res, 200, { ok: true, mode: 'local-dev' });
            return;
          }

          if (url === '/__cms/posts' && req.method === 'GET') {
            const [posts, drafts] = await Promise.all([
              listMarkdownFiles(POSTS_DIR, 'posts'),
              listMarkdownFiles(DRAFTS_DIR, 'drafts'),
            ]);
            sendJson(res, 200, { files: [...posts, ...drafts] });
            return;
          }

          if (url === '/__cms/posts' && req.method === 'POST') {
            const payload = JSON.parse(await readBody(req)) as {
              slug: string;
              previousSlug?: string;
              folder: 'posts' | 'drafts';
              raw: string;
            };

            if (!SAFE_SLUG_RE.test(payload.slug)) {
              sendJson(res, 400, { error: 'Slug must be lowercase alphanumeric with hyphens.' });
              return;
            }

            const targetDir = payload.folder === 'drafts' ? DRAFTS_DIR : POSTS_DIR;
            const otherDir = payload.folder === 'drafts' ? POSTS_DIR : DRAFTS_DIR;
            await fs.mkdir(targetDir, { recursive: true });
            await fs.mkdir(otherDir, { recursive: true });

            await fs.writeFile(path.join(targetDir, `${payload.slug}.md`), payload.raw, 'utf8');

            // Remove old file from the opposite folder or previous slug if renamed/moved
            const slugsToCheck = new Set([payload.slug]);
            if (payload.previousSlug && SAFE_SLUG_RE.test(payload.previousSlug)) {
              slugsToCheck.add(payload.previousSlug);
            }

            for (const candidate of slugsToCheck) {
              await fs.rm(path.join(otherDir, `${candidate}.md`), { force: true });
              if (candidate !== payload.slug) {
                await fs.rm(path.join(targetDir, `${candidate}.md`), { force: true });
              }
            }

            sendJson(res, 200, { ok: true, slug: payload.slug, folder: payload.folder });
            return;
          }

          if (url === '/__cms/posts' && req.method === 'DELETE') {
            const payload = JSON.parse(await readBody(req)) as { slug: string };
            if (!SAFE_SLUG_RE.test(payload.slug)) {
              sendJson(res, 400, { error: 'Invalid slug.' });
              return;
            }
            await fs.rm(path.join(POSTS_DIR, `${payload.slug}.md`), { force: true });
            await fs.rm(path.join(DRAFTS_DIR, `${payload.slug}.md`), { force: true });
            sendJson(res, 200, { ok: true });
            return;
          }

          if (url === '/__cms/shelf' && req.method === 'GET') {
            const raw = await fs.readFile(SHELF_FILE, 'utf8');
            sendJson(res, 200, JSON.parse(raw));
            return;
          }

          if (url === '/__cms/shelf' && req.method === 'POST') {
            const payload = JSON.parse(await readBody(req));
            await fs.writeFile(SHELF_FILE, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
            sendJson(res, 200, { ok: true });
            return;
          }

          sendJson(res, 404, { error: 'Unknown CMS endpoint' });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Internal CMS error';
          sendJson(res, 500, { error: message });
        }
      });
    },
  };
}
