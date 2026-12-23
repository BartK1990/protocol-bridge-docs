import type { APIRoute } from 'astro';
import { fullTextUrl, markdownUrl, pagesBySection, websiteUrl } from '../markdown';

// The index for AI assistants, in the llms.txt format (https://llmstxt.org).
export const GET: APIRoute = async () => {
    const blocks = [
        '# Protocol Bridge',
        '> Protocol Bridge tests industrial protocols from the desktop and bridges them on a gateway at the edge. ' +
            'This documentation covers the desktop tester, the gateway, Central and the MCP server for AI assistants.',
        `Every page below is Markdown. All pages in one file: ${fullTextUrl}. Website: ${websiteUrl}`,
    ];
    for (const { label, pages } of await pagesBySection()) {
        const lines = pages.map(({ id, data }) => {
            if (!data.description) throw new Error(`The page '${id}' has no description, which llms.txt needs.`);
            return `- [${data.title}](${markdownUrl(id)}): ${data.description}`;
        });
        blocks.push(`## ${label}`, lines.join('\n'));
    }
    return new Response(`${blocks.join('\n\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
