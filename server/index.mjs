// Production entry point: `node server/index.mjs`, after `npm run build`.
//
// Runs the server Astro builds (dist/server/entry.mjs) inside a small Node
// HTTP server that adds the security headers to every response: static pages
// and files as well as /api/status and /healthz.
import http from 'node:http';
import { setSecurityHeaders } from './security-headers.mjs';

// Import the Astro handler without letting it start a server of its own.
process.env.ASTRO_NODE_AUTOSTART = 'disabled';
const { handler, options } = await import('../dist/server/entry.mjs');

/** Same defaults as Astro's own standalone server. */
function defaultHost(configured) {
  if (configured === true) return '0.0.0.0';
  if (configured === false || configured === undefined) return 'localhost';
  return configured;
}

const host = process.env.HOST ?? defaultHost(options.host);
const port = Number(process.env.PORT ?? options.port ?? 4321);
const hsts = process.env.HSTS;

const server = http.createServer((req, res) => {
  setSecurityHeaders(req, res, { hsts });
  handler(req, res);
});

server.listen(port, host, () => {
  console.log(`Cherry Creek is listening on http://${host}:${port}`);
});

// Docker and Coolify stop containers with SIGTERM. Finish open requests,
// then exit, instead of waiting to be killed.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  });
}
