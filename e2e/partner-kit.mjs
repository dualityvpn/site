// The partner cabinet's creative kit has no stand-in (src/lib/partners/kit.ts): without the private assets
// the cabinet shows no kit. In CI, when content/partners/kit.en.json is not there, this puts the test kit
// of e2e/partner-kit.en.json in its place so that the cabinet's tests see one. Elsewhere, and over the
// real kit, it does nothing.
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const target = path.join(root, 'content/partners/kit.en.json');

if (!process.env.CI || fs.existsSync(target)) process.exit(0);
fs.mkdirSync(path.dirname(target), { recursive: true });
fs.copyFileSync(path.join(root, 'e2e/partner-kit.en.json'), target);
console.log('partner kit test texts in content/partners');
