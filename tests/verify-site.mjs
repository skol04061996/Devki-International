import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const pages = [
  'index.html',
  'b2b-events.html',
  'weddings.html',
  'catering.html',
  'PrivacyPolicy.html',
  'TermsofService.html'
];

// 1. Required files check
for (const reqFile of [...pages, 'assets/site.js', 'assets/stage-studio.js', 'assets/stage.worker.js', 'assets/devki-mice-stage.glb', 'assets/devki-mice-stage-poster.webp', 'devki-logo.jpg', 'devki-logo.webp', 'favicon.svg', 'robots.txt', 'sitemap.xml', 'llms.txt', 'CNAME']) {
  assert.ok(fs.existsSync(path.join(root, reqFile)), `Missing required file: ${reqFile}`);
}

// 2. Shared script syntax check
const siteJs = fs.readFileSync(path.join(root, 'assets/site.js'), 'utf8');
new Function(siteJs);

// 3. Per-page HTML, JS, JSON-LD, SpeculationRules, link & CLS image checks
for (const file of pages) {
  const html = fs.readFileSync(path.join(root, file), 'utf8');

  assert.ok(/<title>[^<]+<\/title>/i.test(html), `${file}: missing <title>`);
  assert.ok(/<meta\s+name="description"\s+content="[^"]+"/i.test(html), `${file}: missing meta description`);
  assert.ok(/<link\s+rel="canonical"\s+href="https:\/\/devkiinternational\.co\.in\//i.test(html), `${file}: missing canonical link`);
  assert.ok(!/href="index\.html"/i.test(html), `${file}: contains duplicate href="index.html" link`);

  const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  inlineScripts.forEach((src, i) => {
    try {
      new Function(src);
    } catch (err) {
      throw new Error(`${file} inline script #${i + 1} syntax error: ${err.message}`);
    }
  });

  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  ldBlocks.forEach((raw, i) => {
    try {
      JSON.parse(raw);
    } catch (err) {
      throw new Error(`${file} JSON-LD #${i + 1} invalid: ${err.message}`);
    }
  });

  const specBlocks = [...html.matchAll(/<script type="speculationrules">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  specBlocks.forEach((raw, i) => {
    try {
      JSON.parse(raw);
    } catch (err) {
      throw new Error(`${file} speculationrules #${i + 1} invalid: ${err.message}`);
    }
  });

  const importMaps = [...html.matchAll(/<script type="importmap">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  importMaps.forEach((raw, i) => {
    try {
      JSON.parse(raw);
    } catch (err) {
      throw new Error(`${file} importmap #${i + 1} invalid: ${err.message}`);
    }
  });

  const staticHtml = html.replace(/<script[\s\S]*?<\/script>/gi, '');

  // Verify static <img> tags include explicit width, height, and alt (CLS & a11y)
  const imgs = [...staticHtml.matchAll(/<img\b([^>]*)>/gi)].map((m) => m[1]);
  for (const attrs of imgs) {
    assert.ok(/\bwidth="\d+"/i.test(attrs), `${file}: <img> missing width attribute: ${attrs}`);
    assert.ok(/\bheight="\d+"/i.test(attrs), `${file}: <img> missing height attribute: ${attrs}`);
    assert.ok(/\balt="[^"]*"/i.test(attrs), `${file}: <img> missing alt attribute: ${attrs}`);
  }

  // Verify local asset links exist on disk
  const localRefs = [...staticHtml.matchAll(/(?:href|src)="([^"#?:]+)"/gi)]
    .map((m) => m[1])
    .filter((u) => !u.startsWith('http') && !u.startsWith('/') && !u.startsWith('mailto:') && !u.startsWith('tel:') && !u.startsWith('data:'));
  for (const ref of localRefs) {
    assert.ok(fs.existsSync(path.join(root, ref)), `${file}: broken local reference "${ref}"`);
  }
}

// 4. Verify index.html interactive search debounce, empty state & 3D stage studio
const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.ok(indexHtml.includes('id="gallerySearch"'), 'index.html missing #gallerySearch');
assert.ok(indexHtml.includes('id="galleryEmpty"'), 'index.html missing #galleryEmpty');
assert.ok(indexHtml.includes('id="stage-studio"'), 'index.html missing #stage-studio');
assert.ok(indexHtml.includes('id="stageStudioCanvas"'), 'index.html missing #stageStudioCanvas');
assert.ok(indexHtml.includes('assets/stage-studio.js'), 'index.html missing assets/stage-studio.js');
assert.ok(indexHtml.includes('debounce('), 'index.html missing debounce() usage');
assert.ok(indexHtml.includes('fm=webp'), 'index.html missing WebP image formatting');

console.log(`All ${pages.length} pages, JSON-LD blocks, images, and local references passed checks.`);
