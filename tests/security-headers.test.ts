import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CONTENT_SECURITY_POLICY,
  DEFAULT_HSTS,
  securityHeaders,
} from '../server/security-headers.mjs';

const directive = (name: string) =>
  CONTENT_SECURITY_POLICY.split(';')
    .map((d) => d.trim())
    .find((d) => d.startsWith(`${name} `)) ?? '';

test('every response gets the full set of security headers', () => {
  const headers = securityHeaders('/');
  assert.equal(headers['Strict-Transport-Security'], DEFAULT_HSTS);
  assert.equal(headers['X-Frame-Options'], 'DENY');
  assert.equal(headers['X-Content-Type-Options'], 'nosniff');
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin');
  assert.equal(headers['Cross-Origin-Opener-Policy'], 'same-origin');
  assert.equal(headers['Cross-Origin-Resource-Policy'], 'same-origin');
  assert.ok(headers['Permissions-Policy']?.includes('camera=()'));
  assert.equal(headers['Content-Security-Policy'], CONTENT_SECURITY_POLICY);
});

test('the policy keeps scripts to this site and Cloudflare Web Analytics', () => {
  assert.equal(directive('script-src'), "script-src 'self' https://static.cloudflareinsights.com");
  assert.ok(directive('connect-src').includes('https://cloudflareinsights.com'));
  assert.equal(directive('frame-ancestors'), "frame-ancestors 'none'");
  assert.equal(directive('object-src'), "object-src 'none'");
});

test('the clipboard stays available for the copy buttons', () => {
  assert.ok(!securityHeaders('/')['Permissions-Policy']?.includes('clipboard'));
});

test('share images may be loaded by other sites; everything else may not', () => {
  assert.equal(securityHeaders('/og.png')['Cross-Origin-Resource-Policy'], 'cross-origin');
  assert.equal(securityHeaders('/favicon.svg')['Cross-Origin-Resource-Policy'], 'cross-origin');
  assert.equal(securityHeaders('/guide')['Cross-Origin-Resource-Policy'], 'same-origin');
});

test('HSTS can be adjusted or switched off', () => {
  assert.equal(
    securityHeaders('/', { hsts: 'max-age=300' })['Strict-Transport-Security'],
    'max-age=300',
  );
  assert.equal(securityHeaders('/', { hsts: 'off' })['Strict-Transport-Security'], undefined);
  assert.equal(securityHeaders('/', { hsts: '  ' })['Strict-Transport-Security'], DEFAULT_HSTS);
});
