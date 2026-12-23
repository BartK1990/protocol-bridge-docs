import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { pageMarkdown } from '../../markdown';

// Every page as Markdown next to its HTML: tester/mqtt/ has tester/mqtt/index.md.
export const getStaticPaths = (async () =>
    (await getCollection('docs')).map((page) => ({
        params: { slug: page.id === 'index' ? undefined : page.id },
        props: { page },
    }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
    new Response(await pageMarkdown(props.page), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } });
