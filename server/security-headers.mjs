// Security headers sent with every response from the website.
//
// They are set in the app itself, not in Apache, Coolify or Cloudflare, so
// they are present however the site is deployed. Change a value here and it
// changes everywhere on the next deploy.

/**
 * Content Security Policy. Scripts may only come from this site, plus
 * Cloudflare Web Analytics, which loads its beacon from
 * static.cloudflareinsights.com and reports to cloudflareinsights.com (or to
 * this site's /cdn-cgi/rum when Cloudflare injects it automatically).
 *
 * The build has no inline scripts (`npm run check:html` enforces that), so
 * script-src needs no 'unsafe-inline'. Styles do allow it: the pages use a
 * few inline style attributes for animation timing, which carry little risk.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' https://static.cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://cloudflareinsights.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/**
 * Feature switches the site never uses. Clipboard access is left alone: the
 * copy buttons need it.
 */
export const PERMISSIONS_POLICY = [
  'accelerometer=()',
  'browsing-topics=()',
  'camera=()',
  'display-capture=()',
  'geolocation=()',
  'gyroscope=()',
  'magnetometer=()',
  'microphone=()',
  'payment=()',
  'usb=()',
].join(', ');

/** One year, on this domain and its subdomains. Override with the HSTS env var, or HSTS=off. */
export const DEFAULT_HSTS = 'max-age=31536000; includeSubDomains';

/**
 * Files other sites are allowed to load directly: the social preview image
 * and icons that link previews and bookmarks may fetch from other origins.
 */
const SHAREABLE = new Set(['/og.png', '/favicon.svg', '/apple-touch-icon.png']);

/**
 * Headers for one response.
 * @param {string} pathname The request path, without query string.
 * @param {{ hsts?: string }} [options]
 * @returns {Record<string, string>}
 */
export function securityHeaders(pathname, options = {}) {
  const hsts = options.hsts?.trim() || DEFAULT_HSTS;
  /** @type {Record<string, string>} */
  const headers = {
    'Content-Security-Policy': CONTENT_SECURITY_POLICY,
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': PERMISSIONS_POLICY,
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': SHAREABLE.has(pathname) ? 'cross-origin' : 'same-origin',
  };
  if (hsts.toLowerCase() !== 'off') headers['Strict-Transport-Security'] = hsts;
  return headers;
}

/**
 * Sets the security headers on a Node response before anything is written.
 * @param {import('node:http').IncomingMessage} req
 * @param {import('node:http').ServerResponse} res
 * @param {{ hsts?: string }} [options]
 */
export function setSecurityHeaders(req, res, options) {
  const pathname = (req.url ?? '/').split('?')[0] ?? '/';
  for (const [name, value] of Object.entries(securityHeaders(pathname, options))) {
    res.setHeader(name, value);
  }
}
