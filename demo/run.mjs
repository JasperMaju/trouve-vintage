#!/usr/bin/env node
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { Readable } from 'node:stream';
import { installDemoCatalog } from './catalog.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const dist = resolve(here, '../dist');
const client = join(dist, 'client');
const assetTypes = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};
installDemoCatalog();
const { default: storefront } = await import(
  pathToFileURL(join(dist, 'server/index.js'))
);

async function localAsset(directory, relativePath) {
  const path = resolve(directory, '.' + relativePath);
  if (!path.startsWith(directory + sep) || !assetTypes[extname(path)]) {
    return new Response('Not found', { status: 404 });
  }
  try {
    return new Response(await readFile(path), {
      headers: { 'Content-Type': assetTypes[extname(path)] },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}

async function handle(request) {
  const url = new URL(request.url);
  let path = decodeURIComponent(url.pathname);
  // Local catalog photographs are served at their original resolution.
  if (path === '/_next/image') path = url.searchParams.get('url') || '';
  if (path.startsWith('/demo-assets/'))
    return localAsset(join(here, 'assets'), path.slice('/demo-assets'.length));
  if (
    path.startsWith('/_next/static/') ||
    path.startsWith('/images/') ||
    path === '/favicon.svg'
  )
    return localAsset(client, path);
  return storefront.fetch(
    request,
    {},
    {
      waitUntil(promise) {
        promise.catch(console.error);
      },
    },
  );
}

const server = createServer(async (incoming, outgoing) => {
  try {
    const address = server.address();
    const origin = 'http://127.0.0.1:' + address.port;
    const options = { method: incoming.method, headers: incoming.headers };
    if (!['GET', 'HEAD'].includes(incoming.method)) {
      options.body = Readable.toWeb(incoming);
      options.duplex = 'half';
    }
    const response = await handle(
      new Request(new URL(incoming.url, origin), options),
    );
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    if (response.body && incoming.method !== 'HEAD')
      Readable.fromWeb(response.body).pipe(outgoing);
    else outgoing.end();
  } catch (error) {
    console.error(error.message);
    if (!outgoing.headersSent) outgoing.writeHead(500);
    outgoing.end('The demo could not load this page.');
  }
});
server.on('error', (error) => {
  console.error(error.message);
  process.exitCode = 1;
});
server.listen(Number(process.env.PORT || 4173), '127.0.0.1', () => {
  console.log('Trouvé Vintage · local sample catalog');
  console.log(
    'Open http://127.0.0.1:' +
      server.address().port +
      ' in your browser. Press Ctrl+C to stop.',
  );
});
