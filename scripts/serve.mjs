import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { createServer } from 'node:http';

const root = resolve(process.cwd());
const port = Number.parseInt(process.env.PORT ?? '4173', 10);
const host = process.env.HOST ?? '0.0.0.0';

const contentTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.map', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.svg', 'image/svg+xml; charset=utf-8'],
]);

function resolveRequestPath(url) {
  const requestUrl = new URL(url ?? '/', `http://${host}:${port}`);
  const pathname = decodeURIComponent(requestUrl.pathname);
  const publicPath = pathname === '/' ? '/index.html' : pathname;
  const candidate = normalize(join(root, 'public', publicPath));

  if (candidate.startsWith(join(root, 'public')) && existsSync(candidate) && statSync(candidate).isFile()) {
    return candidate;
  }

  const distCandidate = normalize(join(root, pathname));
  if (distCandidate.startsWith(join(root, 'dist')) && existsSync(distCandidate) && statSync(distCandidate).isFile()) {
    return distCandidate;
  }

  return null;
}

const server = createServer((request, response) => {
  const filePath = resolveRequestPath(request.url);

  if (!filePath) {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Not found');
    return;
  }

  response.writeHead(200, {
    'content-type': contentTypes.get(extname(filePath)) ?? 'application/octet-stream',
    'cache-control': 'no-store',
  });
  createReadStream(filePath).pipe(response);
});

server.listen(port, host, () => {
  console.log(`Poker App browser prototype: http://localhost:${port}`);
  console.log(`LAN access: http://<this-computer-ip>:${port}`);
});
