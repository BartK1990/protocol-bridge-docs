// The documentation as plain Markdown for AI assistants: llms.txt, llms-full.txt and an index.md
// next to every page (src/pages/). Made from the pages' own source at build time.
import { getCollection, type CollectionEntry } from 'astro:content';
import { sections } from './sections.mjs';

type Page = CollectionEntry<'docs'>;

export const websiteUrl = new URL('..', docsUrl()).href;

/** The address of the documentation's root, with a trailing slash. */
function docsUrl(): URL {
    return new URL(`${import.meta.env.BASE_URL.replace(/\/$/, '')}/`, import.meta.env.SITE);
}

export function pageUrl(id: string): string {
    return new URL(id === 'index' ? '' : `${id}/`, docsUrl()).href;
}

export function markdownUrl(id: string): string {
    return `${pageUrl(id)}index.md`;
}

export const fullTextUrl = new URL('llms-full.txt', docsUrl()).href;

/** Every page, grouped and ordered as in the sidebar. Fails when a page is in no group. */
export async function pagesBySection(): Promise<{ label: string; pages: Page[] }[]> {
    const all = await getCollection('docs');
    const order = (page: Page) => page.data.sidebar.order ?? Number.MAX_VALUE;
    const groups = sections.map(({ label, pages, directory }) => ({
        label,
        pages: directory
            ? all
                  .filter((page) => page.id.startsWith(`${directory}/`))
                  .sort((a, b) => order(a) - order(b) || a.id.localeCompare(b.id))
            : (pages ?? []).map((id) => {
                  const page = all.find((candidate) => candidate.id === id);
                  if (!page) throw new Error(`src/sections.mjs names the page '${id}', which does not exist.`);
                  return page;
              }),
    }));
    const listed = new Set(groups.flatMap((group) => group.pages));
    const missing = all.filter((page) => !listed.has(page)).map((page) => page.id);
    if (missing.length) throw new Error(`Pages in no section of src/sections.mjs: ${missing.join(', ')}`);
    return groups;
}

/** One page as Markdown: title, description, address and the text. */
export async function pageMarkdown(page: Page): Promise<string> {
    const ids = new Set((await getCollection('docs')).map(({ id }) => id));
    const parts = [`# ${page.data.title}`];
    if (page.data.description) parts.push(`> ${page.data.description}`);
    parts.push(`Source: ${pageUrl(page.id)}`, toMarkdown(page, ids));
    return `${parts.join('\n\n')}\n`;
}

/**
 * Replaces what only the website understands: MDX imports and components, asides and relative
 * links. Code blocks stay as they are. A component without a rule here fails the build, so a page
 * is never published with markup an assistant cannot read.
 */
function toMarkdown(page: Page, ids: Set<string>): string {
    const mdx = page.filePath?.endsWith('.mdx') ?? false;
    const out: string[] = [];
    let fence = '';
    let aside: string | undefined;
    let inCard = false;

    const attribute = (line: string, name: string) => line.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '';
    const emit = (line: string) => out.push(aside === undefined ? line : `${aside}> ${line.slice(aside.length)}`.trimEnd());

    for (const source of (page.body ?? '').split(/\r?\n/)) {
        const marker = source.match(/^\s*(`{3,}|~{3,})/)?.[1];
        if (fence || marker) {
            if (!fence) fence = marker!;
            else if (marker?.startsWith(fence) && source.trim() === marker) fence = '';
            emit(source);
            continue;
        }

        const opening = source.match(/^(\s*):::(\w+)(?:\[(.*)\])?\s*$/);
        if (opening) {
            aside = opening[1]!;
            const kind = opening[2]![0]!.toUpperCase() + opening[2]!.slice(1);
            emit(`${aside}**${opening[3] ? `${kind}: ${opening[3]}` : kind}**`);
            emit(aside);
            continue;
        }
        if (aside !== undefined && source.trim() === ':::') {
            aside = undefined;
            continue;
        }

        let line = source;
        if (mdx) {
            const component = source.trim();
            if (/^import .* from ['"].*['"];?$/.test(component)) continue;
            if (/^<\/?CardGrid>$/.test(component)) continue;
            if (component === '</Card>') {
                inCard = false;
                out.push('');
                continue;
            }
            if (/^<Card\s[^>]*>$/.test(component)) {
                inCard = true;
                out.push(`**${attribute(component, 'title')}**`, '');
                continue;
            }
            if (/^<LinkCard\s.*\/>$/.test(component)) {
                line = `- [${attribute(component, 'title')}](${attribute(component, 'href')}): ${attribute(component, 'description')}`;
            } else if (/^<Image\s.*\/>$/.test(component)) {
                // Every screenshot is there twice; the dark theme's copy says nothing new.
                if (attribute(component, 'class') === 'light:sl-hidden') continue;
                line = `${source.match(/^\s*/)![0]}*Screenshot: ${attribute(component, 'alt')}*`;
            } else if (inCard) {
                line = component;
            }
            const unknown = line.replace(/`[^`]*`/g, '').match(/<\/?[A-Z]\w*/);
            if (unknown) {
                throw new Error(`${page.filePath}: src/markdown.ts has no Markdown for '${unknown[0]}' in: ${component}`);
            }
        }
        emit(line.replace(/\]\(([^)\s]+)\)/g, (_, href: string) => `](${absolute(href, page.id, ids)})`));
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** A link to another page leads to that page's Markdown; every other link only becomes absolute. */
function absolute(href: string, from: string, ids: Set<string>): string {
    const url = new URL(href, pageUrl(from));
    const root = docsUrl().href;
    if (url.href.startsWith(root) && url.pathname.endsWith('/')) {
        const id = url.pathname.slice(docsUrl().pathname.length, -1) || 'index';
        if (ids.has(id)) return `${markdownUrl(id)}${url.hash}`;
    }
    return url.href;
}
