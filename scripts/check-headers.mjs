// Starts the production server (server/index.mjs) and checks that real
// responses carry the security headers. Run after `npm run build`.
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));

/** A free local port. */
const port = await new Promise((resolve) => {
  const probe = createServer().listen(0, '127.0.0.1', () => {
    const { port } = probe.address();
    probe.close(() => resolve(port));
  });
});

const child = spawn(process.execPath, ['server/index.mjs'], {
  cwd: root,
  env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), STATUS_ENABLED: 'false' },
  stdio: ['ignore', 'pipe', 'inherit'],
});

const base = `http://127.0.0.1:${port}`;
const stop = () => child.kill('SIGTERM');

async function waitForServer() {
  for (let attempt = 0; attempt < 50; attempt++) {
    try {
      const res = await fetch(`${base}/healthz`);
      if (res.ok) return;
    } catch {
      /* not up yet */
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('The server did not start within 5 seconds.');
}

const REQUIRED = [
  'strict-transport-security',
  'content-security-policy',
  'x-frame-options',
  'x-content-type-options',
  'referrer-policy',
  'permissions-policy',
  'cross-origin-opener-policy',
  'cross-origin-resource-policy',
];

// One of each kind of response: prerendered pages, a static file, a built
// asset, on-demand routes and the 404 page.
const asset = await (async () => {
  const { readdir } = await import('node:fs/promises');
  const files = await readdir(new URL('../dist/client/_astro/', import.meta.url));
  return `/_astro/${files.find((f) => f.endsWith('.js'))}`;
})();

const checks = [
  { path: '/', status: 200 },
  { path: '/guide', status: 200 },
  { path: '/og.png', status: 200, corp: 'cross-origin' },
  { path: asset, status: 200 },
  { path: '/api/status', status: 200 },
  { path: '/healthz', status: 200 },
  { path: '/does-not-exist', status: 404 },
];

let failures = 0;
try {
  await waitForServer();
  for (const check of checks) {
    const res = await fetch(base + check.path, { redirect: 'manual' });
    const problems = [];
    if (res.status !== check.status)
      problems.push(`status ${res.status}, expected ${check.status}`);
    for (const name of REQUIRED) {
      if (!res.headers.get(name)) problems.push(`missing ${name}`);
    }
    const csp = res.headers.get('content-security-policy') ?? '';
    const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src')) ?? '';
    if (scriptSrc.includes("'unsafe-inline'")) problems.push("script-src allows 'unsafe-inline'");
    const corp = res.headers.get('cross-origin-resource-policy');
    if (corp !== (check.corp ?? 'same-origin'))
      problems.push(`cross-origin-resource-policy is ${corp}`);

    if (problems.length) {
      failures++;
      console.error(`✗ ${check.path}: ${problems.join('; ')}`);
    } else {
      console.log(`✓ ${check.path}`);
    }
  }
} catch (error) {
  failures++;
  console.error(error instanceof Error ? error.message : error);
} finally {
  stop();
}

if (failures > 0) {
  console.error(`\n${failures} response(s) without the expected security headers.`);
  process.exit(1);
}
console.log('Security headers present on every kind of response.');
