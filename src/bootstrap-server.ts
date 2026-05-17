import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const cors = require('cors');
import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';

const browserDistFolder = join(import.meta.dirname, '../browser');
process.env['NG_ALLOWED_HOSTS'] = 'localhost';

const app = express();
app.use(cors());
app.set('view engine', 'html');
const angularApp = new AngularNodeAppEngine();

const REMOTE_URL = process.env['REMOTE_URL'] || 'http://localhost:4201';
const FRAGMENT_TIMEOUT_MS = 500;
const REMOTE_PREFIXES = ['/shops', '/ornaments', '/gold-rates'];

interface FragmentResult {
  html: string;
  transferState: string;
  title: string;
  meta: string;
  canonical: string;
  jsonLd: string;
  styles: string;
}

async function fetchFragment(url: string): Promise<FragmentResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FRAGMENT_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return (await res.json()) as FragmentResult;
  } finally {
    clearTimeout(timeout);
  }
}

function stitchFragment(shellHtml: string, fragment: FragmentResult): string {
  let result = shellHtml;

  if (fragment.html) {
    result = result.replace('<div class="__remote__"></div>', fragment.html);
  }

  if (fragment.title) {
    result = result.replace(/<title>[\s\S]*?<\/title>/, `<title>${fragment.title}</title>`);
  }

  const headInserts = [fragment.meta, fragment.canonical, fragment.jsonLd, fragment.styles]
    .filter(Boolean)
    .join('\n');

  if (headInserts) {
    result = result.replace('</head>', `${headInserts}\n</head>`);
  }

  return result;
}

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/{*splat}', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
    setHeaders(res, filePath) {
      if (filePath.endsWith('.json')) {
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      }
    },
  }),
);

/**
 * Composition middleware — for remote-owned paths, fetches the rendered fragment from the
 * remote SSR server and stitches it into the shell HTML before sending the response.
 * Falls back to CSR (next()) on any failure so the browser can handle it via federation.
 */
app.use(async (req, res, next) => {
  const isRemotePath = REMOTE_PREFIXES.some((prefix) => req.path.startsWith(prefix));
  if (!isRemotePath) return next();

  const fragmentUrl = `${REMOTE_URL}/fragment?path=${encodeURIComponent(req.path)}`;

  try {
    const [fragment, shellResponse] = await Promise.all([
      fetchFragment(fragmentUrl),
      angularApp.handle(req),
    ]);

    if (!shellResponse) return next();

    const shellHtml = await shellResponse.text();
    const composedHtml = stitchFragment(shellHtml, fragment);

    res
      .status(shellResponse.status)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send(composedHtml);
  } catch (err) {
    console.error('[shell] Composition failed, falling back to CSR:', err);
    next();
  }
});

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) => (response ? writeResponseToNodeResponse(response, res) : next()))
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id'] || process.env['NF_SERVER_START']) {
  const port = process.env['PORT'] || 4200;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
