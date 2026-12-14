import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import type {
  Root,
  Heading,
  RootContent,
  Paragraph,
  Image,
  ImageReference,
  Text,
  PhrasingContent,
  Definition,
  Nodes,
} from 'mdast';

export type ArticleBlock =
  | { type: 'intro'; html: string }
  | { type: 'section'; title: string; html: string }
  | { type: 'image'; src: string; alt: string };

export type ArticleDoc = {
  frontmatter: Record<string, unknown>;
  blocks: ArticleBlock[];
};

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

function extractTextFromHeading(heading: Heading): string {
  return heading.children
    .map((child: PhrasingContent) => {
      if (child.type === 'text') return (child as Text).value;
      if (child.type === 'inlineCode') return child.value;
      if ('children' in child) {
        return extractTextFromPhrasingContent((child as unknown as { children: PhrasingContent[] }).children);
      }
      return '';
    })
    .join('');
}

function extractTextFromPhrasingContent(children: PhrasingContent[]): string {
  return children
    .map((child) => {
      if (child.type === 'text') return (child as Text).value;
      if (child.type === 'inlineCode') return child.value;
      if ('children' in child) {
        return extractTextFromPhrasingContent((child as unknown as { children: PhrasingContent[] }).children);
      }
      return '';
    })
    .join('');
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
      const title = extractTextFromHeading(node);
      currentIndex++;

      const bodyNodes = takeWhile((n) => {
        // stop body if next is H3 or an image paragraph
        if (isHeading(n) && (n as Heading).depth === 3) return false;
        if (hasImageChild(n)) return false;
        return isSectionBodyNode(n);
      });

      const html = bodyNodes.length > 0 ? renderNodesToHtml(bodyNodes) : '';
      blocks.push({ type: 'section', title, html });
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

  return { frontmatter, blocks };
}
