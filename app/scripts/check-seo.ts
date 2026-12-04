/// <reference types="node" />
// Checks a finished web export: the privacy SPA and app-ads.txt are intact, and every static
// article page, the index, the sitemap and robots.txt are in place. Exits 1 with each problem.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SLUGS } from '../src/content';
import { paths, SITE } from '../src/content/html';

const dist = process.argv[2] ?? 'dist';
const problems: string[] = [];
const read = (f: string) => (existsSync(join(dist, f)) ? readFileSync(join(dist, f), 'utf8') : null);
const expect = (ok: boolean, problem: string) => ok || problems.push(problem);

const root = read('index.html');
expect(root !== null && root.includes('<div id="root">') && root.includes('/_expo/static/js/web/'), 'index.html is not the Expo privacy SPA');
expect(read('app-ads.txt') === readFileSync(join(__dirname, '..', 'public', 'app-ads.txt'), 'utf8'), 'app-ads.txt differs from public/app-ads.txt');
expect(existsSync(join(dist, SITE.ogImage)), `${SITE.ogImage} is missing`);

const index = read(paths.file(paths.indice));
expect(index !== null, `${paths.indice} is missing`);
const sitemap = read('sitemap.xml') ?? '';
expect(sitemap.includes(`<loc>${SITE.origin}/</loc>`), 'sitemap.xml does not list /');
expect((read('robots.txt') ?? '').includes(`Sitemap: ${SITE.origin}/sitemap.xml`), 'robots.txt does not point at the sitemap');

for (const slug of SLUGS) {
  const path = paths.artigo(slug);
  const html = read(paths.file(path));
  if (html === null) {
    problems.push(`${path} is missing`);
    continue;
  }
  expect((html.match(/<h1>/g) ?? []).length === 1, `${path} needs exactly one h1`);
  expect(html.includes(`<link rel="canonical" href="${SITE.origin}${path}">`), `${path} has the wrong canonical`);
  expect(!/<script(?![^>]*application\/ld\+json)/.test(html), `${path} has a script that is not JSON-LD`);
  expect(index?.includes(`href="${path}"`) ?? false, `${paths.indice} does not link ${path}`);
  expect(sitemap.includes(`<loc>${SITE.origin}${path}</loc>`), `sitemap.xml does not list ${path}`);
}

if (problems.length) {
  console.error(`check-seo: ${problems.length} problems\n${problems.join('\n')}`);
  process.exit(1);
}
console.log(`check-seo: ok, ${SLUGS.length} articles, index, sitemap, robots, og image, privacy SPA and app-ads.txt`);
