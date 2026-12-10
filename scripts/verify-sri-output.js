import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const tags = [...html.matchAll(/<(script|link)\\b[^>]*>/gi)].map(([tag]) => tag);
const protectedResources = tags.filter((tag) => {
  if (/^<script\\b/i.test(tag)) return /\\bsrc\\s*=/.test(tag);
  if (!/^<link\\b/i.test(tag)) return false;
  const rel = tag.match(/\\brel\\s*=\\s*(["'])(.*?)\\1/i)?.[2]?.toLowerCase();
  return rel === 'stylesheet' || rel === 'modulepreload';
});

assert.ok(protectedResources.length > 0, 'The production HTML must expose script, stylesheet, or modulepreload resources.');

for (const tag of protectedResources) {
  assert.match(
    tag,
    /\\bintegrity\\s*=\\s*(["'])sha384-[A-Za-z0-9+/=]+\\1/i,
    `Missing SHA-384 SRI on generated resource: ${tag}`,
  );
}

assert.doesNotMatch(
  html,
  /<script\\b[^>]*type\\s*=\\s*(["'])importmap\\1/i,
  'Inline import maps are disabled to keep compatibility with the strict production CSP.',
);

console.log(`Verified SHA-384 SRI on ${protectedResources.length} production resource tag(s); no inline import map emitted.`);
