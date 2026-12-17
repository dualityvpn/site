import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import type { Root, Heading, RootContent, Paragraph, Image, ImageReference, Definition, Nodes } from 'mdast';
import type { Locale } from '@/i18n/locales';
import type { FaqEntry } from '@/lib/seo/schema';

export type ArticleBlock =
  | { type: 'intro'; html: string }
  | { type: 'section'; title: string; html: string }
  | { type: 'image'; src: string; alt: string };

export type ArticleDoc = {
  frontmatter: Record<string, unknown>;
  blocks: ArticleBlock[];
  /** The questions of the post's FAQ section, as the page shows them; empty when it has none. */
  faq: FaqEntry[];
};

/**
 * The title of a post's FAQ section in each language. The section is an H3 with exactly this text,
 * each question a paragraph that is only bold text, its answer the paragraphs and lists after it:
 *
 *     ### Frequently asked questions
 *
 *     **Can the school see that I am using a VPN?**
 *
 *     Usually yes. ...
 */
export const FAQ_SECTION_TITLES: Record<Locale, string> = {
  en: 'Frequently asked questions',
  es: 'Preguntas frecuentes',
  pt: 'Perguntas frequentes',
  ru: 'Частые вопросы',
  tr: 'Sık sorulan sorular',
  id: 'Pertanyaan yang sering diajukan',
  ar: 'الأسئلة الشائعة',
  fa: 'پرسش‌های متداول',
};

const faqSectionTitles: ReadonlySet<string> = new Set(Object.values(FAQ_SECTION_TITLES));

/** Rewrites the address of every link and link definition in the tree. */
function rewriteLinks(node: Nodes, href: (url: string) => string): void {
  if (node.type === 'link' || node.type === 'definition') node.url = href(node.url);
  if ('children' in node) node.children.forEach((child) => rewriteLinks(child, href));
}

function isHeading(node: RootContent): node is Heading {
  return node.type === 'heading';
}
function isParagraph(node: RootContent): node is Paragraph {
  return node.type === 'paragraph';
}
function isDefinition(node: RootContent): node is Definition {
  return node.type === 'definition';
}

/** Build a map of definitions (for resolving imageReference/linkReference). */
function buildDefinitionMap(tree: Root): Record<string, Definition> {
  const defs: Record<string, Definition> = {};
  for (const n of tree.children) {
    if (n.type === 'definition') {
      const d = n as Definition;
      // Definitions identifiers are case-insensitive in Markdown
      defs[d.identifier.toLowerCase()] = d;
    }
  }
  return defs;
}

function hasImageChild(node: RootContent): boolean {
  if (!isParagraph(node)) return false;
  return node.children.some((c) => c.type === 'image' || c.type === 'imageReference');
}

/** Return an image source/alt from a paragraph that contains an image or imageReference. */
function extractImageFromParagraph(
  node: Paragraph,
  defs: Record<string, Definition>,
): { src: string; alt: string } | null {
  // Find the first image-like child
  const imgLike = node.children.find(
    (c): c is Image | ImageReference => c.type === 'image' || c.type === 'imageReference',
  );
  if (!imgLike) return null;

  if (imgLike.type === 'image') {
    return { src: imgLike.url, alt: imgLike.alt ?? '' };
  }

  // imageReference → resolve from definitions
  const def = defs[imgLike.identifier.toLowerCase()];
  if (def?.url) {
    return { src: def.url, alt: imgLike.alt ?? '' };
  }
  return null;
}

/** The text a reader sees in a node: its text and inline code, without markup; blocks and list items apart by a space. */
function nodeText(node: Nodes): string {
  if (node.type === 'text' || node.type === 'inlineCode') return node.value;
  if (node.type === 'break') return ' ';
  if (!('children' in node)) return '';
  const separator = ['root', 'blockquote', 'list', 'listItem'].includes(node.type) ? ' ' : '';
  return node.children.map((child: Nodes) => nodeText(child)).join(separator);
}

/** A paragraph that is only bold text: an FAQ question. */
function questionText(node: RootContent): string | null {
  if (!isParagraph(node) || node.children.length !== 1) return null;
  const [only] = node.children;
  return only.type === 'strong' ? nodeText(only) : null;
}

/** The question and answer pairs of an FAQ section's body; a question without an answer is left out. */
function faqEntries(body: RootContent[]): FaqEntry[] {
  const pairs: { question: string; answer: RootContent[] }[] = [];
  for (const node of body) {
    const question = questionText(node);
    if (question !== null) pairs.push({ question, answer: [] });
    else pairs.at(-1)?.answer.push(node);
  }
  return pairs
    .filter((pair) => pair.answer.length > 0)
    .map((pair) => ({ question: pair.question.trim(), answer: pair.answer.map(nodeText).join(' ').trim() }));
}

function renderNodesToHtml(nodes: RootContent[]): string {
  const root: Root = { type: 'root', children: nodes };
  const processor = unified().use(remarkRehype).use(rehypeStringify);
  const result = processor.stringify(processor.runSync(root));
  return String(result);
}

type NodePredicate = (node: RootContent) => boolean;

function isIntroNode(node: RootContent): boolean {
  // Intro is paragraphs and hr; DEFINITIONS are not content
  return node.type === 'paragraph' || node.type === 'thematicBreak';
}

function isSectionBodyNode(node: RootContent): boolean {
  // Allow common body nodes (tables and code blocks included); skip definitions
  return (
    node.type === 'paragraph' ||
    node.type === 'list' ||
    node.type === 'blockquote' ||
    node.type === 'table' ||
    node.type === 'code'
  );
}

/**
 * The article's front matter and blocks. `linkHref` rewrites each link address, so a link to a
 * page of the site can carry the locale it should open in.
 */
export function parseArticleMarkdown(
  markdownFile: string,
  linkHref: (url: string) => string = (url) => url,
): ArticleDoc {
  const { data: frontmatter, content } = matter(markdownFile);

  // GitHub-flavoured Markdown: tables (and strikethrough, task lists, autolinks).
  const processor = unified().use(remarkParse).use(remarkGfm);
  const tree = processor.runSync(processor.parse(content)) as Root;
  rewriteLinks(tree, linkHref);
  const defs = buildDefinitionMap(tree);

  const blocks: ArticleBlock[] = [];
  let faq: FaqEntry[] = [];

  // Work on a copy of children WITHOUT definition nodes so the index math is simple.
  const children = tree.children.filter((n) => !isDefinition(n)) as RootContent[];
  let currentIndex = 0;

  const takeWhile = (predicate: NodePredicate): RootContent[] => {
    const buffer: RootContent[] = [];
    while (currentIndex < children.length && predicate(children[currentIndex])) {
      buffer.push(children[currentIndex]);
      currentIndex++;
    }
    return buffer;
  };

  // Collect intro: paragraphs before first H3 or image (skip definitions already)
  const introCandidates = takeWhile(isIntroNode);
  const introParagraphs = introCandidates.filter(isParagraph);

  if (introParagraphs.length > 0) {
    const html = renderNodesToHtml(introParagraphs);
    blocks.push({ type: 'intro', html });
  }

  // Walk the rest: H3 sections, images, skip other headings
  while (currentIndex < children.length) {
    const node = children[currentIndex];

    if (isHeading(node) && node.depth === 3) {
      // Section: H3 + following paragraphs until next H3 or image
      const title = nodeText(node);
      currentIndex++;

      const bodyNodes = takeWhile((n) => {
        // stop body if next is H3 or an image paragraph
        if (isHeading(n) && (n as Heading).depth === 3) return false;
        if (hasImageChild(n)) return false;
        return isSectionBodyNode(n);
      });

      const html = bodyNodes.length > 0 ? renderNodesToHtml(bodyNodes) : '';
      blocks.push({ type: 'section', title, html });
      if (faqSectionTitles.has(title.trim())) faq = faqEntries(bodyNodes);
      continue;
    }

    if (hasImageChild(node)) {
      const paragraph = node as Paragraph;
      const image = extractImageFromParagraph(paragraph, defs);
      if (image) {
        blocks.push({
          type: 'image',
          src: image.src,
          alt: image.alt,
        });
      }
      currentIndex++;
      continue;
    }

    // Ignore other node types or move on
    currentIndex++;
  }

  return { frontmatter, blocks, faq };
}
