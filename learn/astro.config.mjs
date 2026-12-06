// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

// Protocol guides, served under the website: https://bartk1990.github.io/protocol-bridge-docs/learn/.
// The Pages workflow passes the site's base path (it changes with a custom domain), as for docs/.
const site = process.env.SITE_URL || 'https://bartk1990.github.io';
const siteBase = (process.env.SITE_BASE ?? '/protocol-bridge-docs').replace(/\/$/, '');

export default defineConfig({
    site,
    base: `${siteBase}/learn`,
    trailingSlash: 'always',
    integrations: [
        starlight({
            title: 'Protocol Guides',
            description: 'How industrial communication protocols work: data models, frames byte by byte, and what to watch for in the field.',
            logo: { light: '../site/assets/logo-light.svg', dark: '../site/assets/logo-dark.svg', alt: 'Protocol Bridge' },
            favicon: '/favicon.svg',
            customCss: ['../docs/src/styles/brand.css'],
            social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/BartK1990/protocol-bridge-docs' }],
            components: {
                PageTitle: './src/components/PageTitle.astro',
                Head: './src/components/Head.astro',
            },
            sidebar: [
                { label: '← Protocol Bridge website', link: `${site}${siteBase}/`, attrs: { target: '_self' } },
                { label: 'Documentation', link: `${site}${siteBase}/docs/`, attrs: { target: '_self' } },
                { label: 'All guides', link: '/' },
                { label: 'Modbus', items: [{ autogenerate: { directory: 'modbus' } }] },
            ],
        }),
    ],
});
