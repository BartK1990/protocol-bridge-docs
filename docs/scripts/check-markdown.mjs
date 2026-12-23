// Checks the built documentation (dist/) for AI assistants, after `astro build`: every page has a
// Markdown version, links to it and is in llms.txt and llms-full.txt, in sidebar order, and no link
// in the Markdown leads to a page that does not exist.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (file) => readFileSync(join(dist, file), 'utf8');
const errors = [];

const pages = readdirSync(dist, { recursive: true })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file === 'index.html' || file.endsWith('/index.html'))
    .map((file) => (dirname(file) === '.' ? '' : `${dirname(file)}/`));

const alternate = (page) =>
    read(`${page}index.html`).match(/<link rel="alternate" type="text\/markdown" href="([^"]+)"/)?.[1];
const root = alternate('')?.replace(/index\.md$/, '');
if (!root) throw new Error('dist/index.html has no link to its Markdown version.');

const index = read('llms.txt');
const full = read('llms-full.txt');
for (const page of pages) {
    const name = page || 'the first page';
    if (!existsSync(join(dist, page, 'index.md'))) {
        errors.push(`${name}: no index.md`);
        continue;
    }
    if (alternate(page) !== `${root}${page}index.md`) errors.push(`${name}: the HTML does not link to its index.md`);
    if (!index.includes(`](${root}${page}index.md): `)) errors.push(`${name}: not in llms.txt`);
    if (!full.includes(read(`${page}index.md`).trimEnd())) errors.push(`${name}: not in llms-full.txt`);
    for (const [, link] of read(`${page}index.md`).matchAll(/\]\(([^)\s]+)\)/g)) {
        if (!link.startsWith(root)) continue;
        const target = decodeURI(link.slice(root.length).replace(/#.*$/, ''));
        if (!target || target.endsWith('/') || !existsSync(join(dist, target))) errors.push(`${name}: broken link ${link}`);
    }
}

const path = new URL(root).pathname;
const sidebar = read('index.html').match(/<nav[^>]*class="sidebar[\s\S]*?<\/nav>/)?.[0] ?? '';
const inSidebar = [...sidebar.matchAll(/<a href="([^"]+)"/g)]
    .map(([, href]) => href)
    .filter((href) => href.startsWith(path))
    .map((href) => href.slice(path.length));
const inIndex = [...index.matchAll(/^- \[.*?\]\((.+?)index\.md\): /gm)].map(([, url]) => url.slice(root.length));
if (inSidebar.join() !== inIndex.join()) {
    errors.push(`llms.txt is not in sidebar order.\n  sidebar:  ${inSidebar.join(' ')}\n  llms.txt: ${inIndex.join(' ')}`);
}

if (errors.length) {
    console.error(`Markdown for assistants:\n${errors.map((error) => `- ${error}`).join('\n')}`);
    process.exit(1);
}
console.log(`Markdown for assistants: ${pages.length} pages, llms.txt and llms-full.txt are complete.`);
