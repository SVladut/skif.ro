import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { join, extname, relative, resolve } from 'node:path';
import { build, root } from './build.mjs';

const development = process.argv.includes('--dev');
const portIndex = process.argv.indexOf('--port');
const port = portIndex < 0 ? 4173 : Number(process.argv[portIndex + 1]);
const output = development ? '.dev' : 'dist';
const base = join(root, output);
await build({ output, development });

const formats = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.pdf': 'application/pdf',
  '.ics': 'text/calendar; charset=utf-8',
};

async function send(response, target, request, status = 200) {
  const info = await stat(target);
  if (!info.isFile()) throw new Error('Not a file');
  response.writeHead(status, {
    'Content-Type': formats[extname(target)] ?? 'application/octet-stream',
    'Content-Length': info.size,
  });
  if (request.method === 'HEAD') response.end();
  else createReadStream(target).pipe(response);
}

createServer(async (request, response) => {
  let pathname;
  try {
    pathname = decodeURIComponent(
      new URL(request.url, 'http://localhost').pathname,
    );
    const target = resolve(base, '.' + pathname);
    if (relative(base, target).startsWith('..'))
      throw new Error('Invalid path');
    if (!extname(pathname) && !pathname.endsWith('/')) {
      if (!(await stat(join(target, 'index.html'))).isFile())
        throw new Error('Route unavailable');
      response.writeHead(308, { Location: encodeURI(pathname + '/') }).end();
      return;
    }
    await send(
      response,
      pathname.endsWith('/') ? join(target, 'index.html') : target,
      request,
    );
  } catch {
    const fallback = pathname?.startsWith('/en/') ? 'en/404.html' : '404.html';
    try {
      await send(response, join(base, fallback), request, 404);
    } catch {
      response
        .writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        .end('Pagina nu a fost găsită.');
    }
  }
}).listen(port, '127.0.0.1', () =>
  console.log('SKIF România · http://127.0.0.1:' + port + '/'),
);
