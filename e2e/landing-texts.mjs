// The landing pages have no stand-ins (wiki page Landing-Pages): without the private assets
// every landing route answers 404, so a production build in CI would never render one. In CI,
// when content/landing is not there, this puts the test texts of e2e/landing-texts in its
// place (the English files under every language of LANDING_LOCALES) so that the production smoke
// tests render a hub and a page of every kind. Elsewhere, and over the real texts, it does nothing.
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const target = path.join(root, 'content/landing');
const source = path.join(root, 'e2e/landing-texts');

if (!process.env.CI || fs.existsSync(path.join(target, 'ui.en.json'))) process.exit(0);

// src/data/landing-pages.ts is TypeScript; its LANDING_LOCALES line is read rather than repeated here.
const declaration = /LANDING_LOCALES = \[([^\]]+)\]/.exec(
  fs.readFileSync(path.join(root, 'src/data/landing-pages.ts'), 'utf8'),
);
if (!declaration) throw new Error('src/data/landing-pages.ts: LANDING_LOCALES not found');
const locales = [...declaration[1].matchAll(/'([a-z]+)'/g)].map((match) => match[1]);

for (const file of fs.readdirSync(source, { recursive: true })) {
  if (!file.endsWith('.en.json')) continue;
  for (const locale of locales) {
    const destination = path.join(target, file.replace(/\.en\.json$/, `.${locale}.json`));
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.copyFileSync(path.join(source, file), destination);
  }
}
console.log(`landing test texts in content/landing (${locales.join(', ')})`);
