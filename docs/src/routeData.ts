import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { markdownUrl } from './markdown';

// Links every page to its Markdown version.
export const onRequest = defineRouteMiddleware((context) => {
    const { entry, head } = context.locals.starlightRoute;
    if (entry.id === '404') return;
    // The first page's id is empty here and 'index' in the collection.
    head.push({ tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: markdownUrl(entry.id || 'index') } });
});
