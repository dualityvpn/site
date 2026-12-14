import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { fillPrices } from '@/lib/pricing/fillPrices';

const baseBlogDir = path.join(process.cwd(), 'content/blog');

/** The language whose posts a locale's blog lists: its own, or English when it has no posts folder. */
export function blogListLocale(locale: string): string {
  return fs.existsSync(path.join(baseBlogDir, locale)) ? locale : 'en';
}

export function getAllPosts(locale: string = 'en') {
  const postsDir = path.join(baseBlogDir, blogListLocale(locale));

  if (!fs.existsSync(postsDir)) {
    return [];
  }

  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith('.md'));

  return files
    .map((filename) => {
      const slug = filename.replace('.md', '');
      const fileContent = fillPrices(fs.readFileSync(path.join(postsDir, filename), 'utf-8'));
      const { data, content } = matter(fileContent);
      return {
        slug,
        title: data.title,
        date: data.date,
        updated: data.updated || data.date,
        excerpt: data.excerpt,
        coverImage: data.coverImage || null,
        content,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}
