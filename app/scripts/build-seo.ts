/// <reference types="node" />
// Runs after `expo export --platform web`. Adds the static article pages next to the privacy SPA
// and never touches the files the web root must keep (see PROTECTED_FILES).
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ARTICLES } from '../src/content';
import { PROTECTED_FILES, SITE, siteFiles } from '../src/content/html';

const dist = process.argv[2] ?? 'dist';

for (const f of PROTECTED_FILES) {
  if (!existsSync(join(dist, f))) throw new Error(`${dist}/${f} is missing: run expo export --platform web first`);
}

const files = siteFiles(Object.values(ARTICLES));
for (const f of files) {
  mkdirSync(dirname(join(dist, f.file)), { recursive: true });
  writeFileSync(join(dist, f.file), f.body);
}
copyFileSync(join(__dirname, '..', 'assets', 'icon.png'), join(dist, SITE.ogImage));
console.log(`build-seo: wrote ${files.length} files and ${SITE.ogImage} to ${dist}`);
