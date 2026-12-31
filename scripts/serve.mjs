import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2' };
http.createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    const file = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (!['index.html', 'styles.css', 'home.css', 'favicon.svg', 'logo.svg', 'bundle.js', 'garden.jpg', 'preview.jpg', 'skyline.svg', 'support-qr.png', 'support-qr.jpg', 'support-qr.svg'].includes(file)
        && !/^kit-preview\/[a-z0-9-]+\.jpg$/.test(file)
        && !/^(src|data|vendor|fonts)\/[a-zA-Z0-9_.-]+\.(js|json|woff2)$/.test(file)) {
      response.writeHead(404).end('Not found'); return;
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405).end('Method not allowed'); return;
    }
    const body = await readFile(path.join(root, file));
    response.writeHead(200, { 'Content-Type': `${types[path.extname(file)]}; charset=utf-8`, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch { response.writeHead(404).end('Not found'); }
}).listen(port, '127.0.0.1', () => console.log(`Fin Sight: http://localhost:${port}`));
