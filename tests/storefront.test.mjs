import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

let server;
let origin;
before(async () => {
  const entry = fileURLToPath(new URL('../demo/run.mjs', import.meta.url));
  server = spawn(process.execPath, [entry], {
    env: { ...process.env, PORT: '0' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  origin = await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new Error('Demo startup timed out')),
      15000,
    );
    let log = '';
    server.stdout.on('data', (data) => {
      log += data;
      const url = log.match(/http:\/\/127\.0\.0\.1:\d+/);
      if (url) {
        clearTimeout(timer);
        resolve(url[0]);
      }
    });
    server.once('error', reject);
    server.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error('Demo exited: ' + code));
    });
  });
});
after(async () => {
  if (server && server.exitCode === null && server.signalCode === null) {
    const exited = once(server, 'exit');
    server.kill();
    await exited;
  }
});

async function page(path) {
  const response = await fetch(origin + path);
  assert.equal(response.status, 200);
  return response.text();
}
function checkout(ids, headers = {}) {
  return fetch(origin + '/api/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ ids }),
  });
}

test('Shop renders two sample items and their prices', async () => {
  const html = await page('/shop');
  assert.match(html, /Missoni Textured Plaid Wool Blend Jacket<\/h2>/);
  assert.match(html, /\$425/);
  assert.match(html, /Vintage Velvet Evening Bag with Beaded Fringe<\/h2>/);
  assert.doesNotMatch(html, /Ralph Lauren Leather Jacket<\/h2>/);
});
test('Archive lists the past jacket and omits the available jacket', async () => {
  const html = await page('/archive');
  assert.match(html, /Ralph Lauren Leather Jacket<\/h2>/);
  assert.doesNotMatch(html, /Missoni Textured Plaid Wool Blend Jacket<\/h2>/);
});
test('Available pieces can be added and archived pieces are view-only', async () => {
  const live = await page('/shop/missoni-textured-plaid-wool-blend-jacket');
  const past = await page('/shop/ralph-lauren-leather-jacket');
  assert.match(live, />Add to bag<\/button>/);
  assert.match(past, />Archived</);
  assert.doesNotMatch(past, />Add to bag<\/button>/);
});
test('Contact and shipping pages expose the store email and both rates', async () => {
  assert.match(await page('/contact'), /mailto:inquiries@trouvevintage.co/);
  const policy = await page('/shipping-returns');
  for (const phrase of ['UPS', '$8', '$15', 'All sales are final'])
    assert.ok(policy.includes(phrase));
});
test('An empty bag and a duplicate item each return 400', async () => {
  for (const ids of [[], ['demo-1', 'demo-1']])
    assert.equal((await checkout(ids)).status, 400);
});
test('A checkout request from a different origin returns 403', async () => {
  assert.equal(
    (await checkout(['demo-1'], { origin: 'https://example.invalid' })).status,
    403,
  );
});
test('A closed demo checkout offers an inquiry instead of a payment URL', async () => {
  const response = await checkout(['demo-1']);
  assert.equal(response.status, 503);
  assert.match((await response.json()).message, /inquire by email/);
});
