import fs from 'fs';
import path from 'path';

// The operator's own texts (the blog, the policies, the white paper, llms.txt, the landing pages)
// are not in this repository. scripts/fetch.sh puts them under content/ before a build: the real
// files from the assets repository, or, for some of them, the stand-ins from
// placeholders/content/ (see https://github.com/dualityvpn/site/wiki/Texts-Not-in-the-Repository).
const CONTENT_DIR = path.join(process.cwd(), 'content');

/** Whether content/<relative> is there. */
export function hasContent(relative: string): boolean {
  return fs.existsSync(path.join(CONTENT_DIR, relative));
}

/** content/<relative>; a missing file stops the build with how to get it. */
export function readContent(relative: string): string {
  const file = path.join(CONTENT_DIR, relative);
  if (!fs.existsSync(file)) {
    throw new Error(
      `content/${relative} is missing: run scripts/fetch.sh (see https://github.com/dualityvpn/site/wiki/Build)`,
    );
  }
  return fs.readFileSync(file, 'utf-8');
}
