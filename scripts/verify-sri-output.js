import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';

const distRoot = resolve('dist');
const html = await readFile(resolve(distRoot, 'index.html'), 'utf8');
const tags = [...html.matchAll(/<(script|link)\b[^>]*>/gi)].map(([tag]) => tag);

function getAttribute(tag, name) {
  const pattern = new RegExp(String.raw`\b${name}\s*=\s*(["'])(.*?)\1`, 'i');
  return tag.match(pattern)?.[2] ?? null;
}

const resources = tags.flatMap((tag) => {
  const isScript = /^<script\b/i.test(tag) && getAttribute(tag, 'src');
  const rel = getAttribute(tag, 'rel')?.toLowerCase();
  const isStylesheet = /^<link\b/i.test(tag) && (rel === 'stylesheet' || rel === 'modulepreload');
  if (!isScript && !isStylesheet) return [];

  const url = isScript || getAttribute(tag, 'href');
  if (!url || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) return [];

  const pathname = new URL(url, 'https://luxjson.is-a.dev').pathname;
  const file = resolve(distRoot, '.' + pathname);
  const relativeFile = relative(distRoot, file);
  assert.ok(relativeFile && !relativeFile.startsWith('..'), `Resource path must stay inside dist: ${url}`);
  return [{ tag, file }];
});

assert.ok(resources.length > 0, 'The production HTML must expose local script, stylesheet, or modulepreload resources.');

for (const { tag, file } of resources) {
  const expected = `sha384-${createHash('sha384').update(await readFile(file)).digest('base64')}`;
  assert.equal(
    getAttribute(tag, 'integrity'),
    expected,
    `Missing or incorrect SHA-384 SRI on generated resource: ${tag}`,
  );
}

assert.doesNotMatch(
  html,
  /<script\b[^>]*type\s*=\s*(["'])importmap\1/i,
  'Inline import maps are disabled to keep compatibility with the strict production CSP.',
);

console.log(`Verified SHA-384 SRI against ${resources.length} local production resource(s); no inline import map emitted.`);
