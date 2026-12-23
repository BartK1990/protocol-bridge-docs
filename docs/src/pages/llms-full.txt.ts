import type { APIRoute } from 'astro';
import { pageMarkdown, pagesBySection } from '../markdown';

// Every page in one file, in sidebar order.
export const GET: APIRoute = async () => {
    const pages = (await pagesBySection()).flatMap((section) => section.pages);
    const texts = await Promise.all(pages.map(pageMarkdown));
    return new Response(texts.join('\n---\n\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
