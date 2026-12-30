import { JSDOM } from 'jsdom';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { brandAssets } from '../../src/app/seo/brand.ts';
import { SITE_NAME, SITE_URL, publicSeoRoutes } from '../../src/app/seo/routes.ts';
import { formatSeoTitle } from '../../src/app/seo/title.ts';
import {
  createLegacyRedirectMap,
  createServerRouteMap,
  getLegacyPaths,
  getLegacyRedirects,
  getMountedPaths,
  getServerRoutePatterns,
  resolveLegacyRedirect,
} from './server-routes.mjs';

const output = path.resolve(process.argv[2] || 'dist');
const { pageTitles } = JSON.parse(
  await readFile('src/app/locales/langs/en/page-titles.json', 'utf8'),
);
const { seo } = JSON.parse(await readFile('src/app/locales/langs/en/seo.json', 'utf8'));
const legacySource = await readFile('src/app/routes/legacy-routes.tsx', 'utf8');
const routerSource = await readFile('src/app/routes/router.tsx', 'utf8');
const legacyPaths = getLegacyPaths(legacySource);
const mountedPaths = getMountedPaths(routerSource);
const allRedirects = getLegacyRedirects(legacySource);
const redirects = getLegacyRedirects(legacySource, routerSource);
assert.equal(
  allRedirects.length,
  legacyPaths.length,
  'All legacy aliases must have a recognized target',
);
assert.equal(
  await readFile(path.join(output, 'spa-redirects.map'), 'utf8'),
  createLegacyRedirectMap(redirects, mountedPaths),
);
for (const [source, target] of [
  ['/home?utm_source=old', '/?utm_source=old'],
  ['/competitions/contests/contest/502?source=old', '/contests/502?source=old'],
  ['/users/user/a%2Eb?source=old', '/users/a%2Eb?source=old'],
  ['/users/user/a.b', '/users/a.b'],
  ['/users/alice/ratings?source=old', '/users/alice?source=old#ratings'],
  ['/practice/problems/attempts/alice?old=1', '/problems/attempts?username=alice'],
  ['/practice/projects/project/12', '/projects/12'],
  ['/problems/attempts/445112', undefined],
  ['/users/user/followers', undefined],
  ['/learn/courses', undefined],
  ['/learn/lugavar', undefined],
])
  assert.equal(
    resolveLegacyRedirect(new URL(source, SITE_URL), redirects, mountedPaths),
    target,
    source,
  );

const pngDimensions = async (asset) => {
  const data = await readFile(path.join(output, asset));
  assert.equal(data.subarray(1, 4).toString(), 'PNG', asset);
  return [data.readUInt32BE(16), data.readUInt32BE(20)];
};
assert.deepEqual(await pngDimensions(brandAssets.favicon), [96, 96]);
assert.deepEqual(await pngDimensions(brandAssets.logo), [512, 512]);
assert.deepEqual(await pngDimensions(brandAssets.socialImage), [
  brandAssets.socialWidth,
  brandAssets.socialHeight,
]);
const manifest = JSON.parse(await readFile(path.join(output, 'site.webmanifest'), 'utf8'));
assert.equal(manifest.name, SITE_NAME);
for (const icon of manifest.icons)
  assert.equal((await pngDimensions(icon.src)).join('x'), icon.sizes);
const serverPatterns = getServerRoutePatterns([...mountedPaths, ...legacyPaths]);
assert.equal(
  await readFile(path.join(output, 'spa-routes.map'), 'utf8'),
  createServerRouteMap(serverPatterns),
);
const knownRoute = (url) =>
  serverPatterns.some((pattern) => new RegExp(pattern, 'i').test(new URL(url, SITE_URL).pathname));
for (const url of [
  '/contests/502/standings',
  '/hackathons/3/projects/A',
  '/games/bug-hunt',
  '/labs/solo',
  '/labs/team/OLD-22',
  '/labs/solo/git-2/runs/10',
  '/admin/manage/problems/problem/2',
  '/admin/advanced/contests/505',
  '/settings/teams',
  '/learner-individual',
  '/users/admin/followers',
  '/competitions/contests/contest/502',
  '/updates/',
  '/contests?page=2',
]) {
  assert.ok(knownRoute(url), `Valid route must not return 404: ${url}`);
}
for (const url of [
  '/no-such-kep-page',
  '/contests/502/not-a-tab',
  '/settings/not-a-setting',
  '/users/admin/followers/not-a-page',
]) {
  assert.equal(knownRoute(url), false, `Unknown route must return 404: ${url}`);
}
const sitemap = await readFile(path.join(output, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
assert.deepEqual(new Set(urls), new Set(publicSeoRoutes.map((route) => SITE_URL + route.path)));

for (const route of publicSeoRoutes) {
  const canonical = SITE_URL + route.path;
  const html = await readFile(path.join(output, route.path.slice(1), 'index.html'), 'utf8');
  const dom = new JSDOM(html);
  const document = dom.window.document;
  assert.equal(
    document.title,
    formatSeoTitle(seo[route.key].title || pageTitles[route.key]),
    canonical,
  );
  assert.equal(document.querySelectorAll('link[rel="canonical"]').length, 1, canonical);
  assert.equal(document.querySelector('link[rel="canonical"]').href, canonical);
  assert.ok(!document.querySelector('meta[name="robots"]').content.includes('noindex'), canonical);
  assert.ok(document.querySelector('meta[name="description"]').content.length > 60, canonical);
  assert.equal(document.querySelector('meta[property="og:url"]').content, canonical);
  assert.equal(document.querySelector('meta[property="og:title"]').content, document.title);
  assert.equal(document.querySelector('meta[name="twitter:title"]').content, document.title);
  assert.equal(
    document.querySelector('meta[property="og:image"]').content,
    SITE_URL + brandAssets.socialImage,
  );
  assert.equal(
    document.querySelector('meta[name="twitter:image"]').content,
    SITE_URL + brandAssets.socialImage,
  );
  assert.equal(
    document.querySelector('link[rel="icon"][sizes="96x96"]').getAttribute('href'),
    brandAssets.favicon,
  );
  if (route.path === '/') {
    const schema = JSON.parse(document.getElementById('kep-website-schema').textContent);
    assert.equal(schema.publisher['@type'], 'Organization');
    assert.equal(schema.publisher.logo.url, SITE_URL + brandAssets.logo);
  }
  assert.ok(document.querySelector('script[type="module"][src]'), canonical);
  assert.equal(Boolean(document.getElementById('kep-website-schema')), route.path === '/');
  assert.equal(
    Boolean(document.querySelector('link[rel="preload"][as="image"]')),
    route.path === '/',
  );
  assert.equal(document.querySelector('script[src*="mathjax"]'), null, canonical);
  dom.window.close();
}

const fallback = new JSDOM(await readFile(path.join(output, 'app.html'), 'utf8'));
assert.equal(fallback.window.document.title, SITE_NAME);
assert.equal(fallback.window.document.querySelector('link[rel="canonical"]'), null);
assert.equal(fallback.window.document.getElementById('kep-website-schema'), null);
assert.ok(
  !fallback.window.document.querySelector('meta[name="robots"]').content.includes('noindex'),
);
fallback.window.close();

const notFound = new JSDOM(await readFile(path.join(output, '404.html'), 'utf8'));
assert.equal(
  notFound.window.document.querySelector('meta[name="robots"]').content,
  'noindex, follow',
);
notFound.window.close();
assert.match(
  await readFile(path.join(output, 'robots.txt'), 'utf8'),
  /Sitemap: https:\/\/kep\.uz\/sitemap.xml/,
);
assert.match(
  await readFile(path.join(output, 'robots.txt'), 'utf8'),
  /Sitemap: https:\/\/kep\.uz\/api\/seo\/sitemap.xml/,
);
console.log(`SEO checks passed for ${urls.length} public pages, SPA fallback, and 404.`);
