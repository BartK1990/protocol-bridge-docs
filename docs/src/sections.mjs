// The groups of pages, in sidebar order. Read by the sidebar (astro.config.mjs) and by the
// Markdown version of the documentation (markdown.ts), so both list the same pages in the same order.
/** @type {{ label: string, pages?: string[], directory?: string }[]} */
export const sections = [
    { label: 'Start here', pages: ['index', 'concepts'] },
    { label: 'Tester', directory: 'tester' },
    { label: 'Gateway', directory: 'gateway' },
    { label: 'Licence', directory: 'licence' },
    { label: 'AI assistant', directory: 'assistant' },
];
