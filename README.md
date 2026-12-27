# Protocol Bridge website

Source of the public Protocol Bridge website, published with GitHub Pages.

- Static HTML and CSS, no build step. [htmx](https://htmx.org) (vendored in `site/assets/htmx.min.js`)
  loads the example setups and the download section as small HTML fragments from `site/partials/`.
- Diagrams are inline SVG styled by `site/assets/style.css`, so they follow the light and dark theme.
- The site and documentation are public, and the product's source repository is private: never link to it
  (its files, specs, ADRs, contracts, issues or pull requests) and never point readers to it. Describe what a
  reader needs on the page itself. Links to this repository and its releases are fine.
- Links are relative, so the site works under [https://bartk1990.github.io/protocol-bridge-docs](https://bartk1990.github.io/protocol-bridge-docs)
  and on a custom domain.
- The documentation (`/docs/`, linked from the main menu) is an [Astro Starlight](https://starlight.astro.build)
  project in `docs/`. The Pages workflow builds it into `site/docs/`.

```
site/
  index.html                 the page
  assets/                    style, htmx, logo animations, favicon, UI screenshots
  partials/setups/*.html     example setups, loaded into the page by the tabs
  partials/release.html      download buttons; regenerated from the latest release on deploy
docs/                        Starlight documentation
  astro.config.mjs           title, sidebar, base path (SITE_BASE + /docs)
  src/content/docs/          the pages (Markdown): concepts, tester/*, gateway/*, licence/*
  src/sections.mjs           the sidebar's groups, also the order of llms.txt
  src/markdown.ts, src/pages/  the Markdown version of the pages for AI assistants
  src/styles/brand.css       brand colours
  scripts/check-markdown.mjs checks that version after every build
scripts/release-partial.sh   writes partials/release.html from the latest GitHub release
.github/workflows/pages.yml  publishes site/ to GitHub Pages
.github/workflows/audit.yml  checks the documentation build's packages for known vulnerabilities, daily
.github/dependabot.yml       pull requests for vulnerable packages
```

## Preview locally

```bash
cd site && python3 -m http.server 8000     # http://localhost:8000
```

(htmx loads fragments over HTTP, so open the page through a server, not as a file.)

The documentation, with live reload (Node.js 22.12 or later):

```bash
cd docs && npm install && npm run dev        # http://localhost:4321/protocol-bridge-docs/docs/
```

To see it under the website as it is published, build it into `site/docs/` (ignored by git):

```bash
(cd docs && npm run build && rm -rf ../site/docs && cp -r dist ../site/docs && cp dist/llms.txt ../site/)
cd site && python3 -m http.server 8000       # http://localhost:8000/docs/
```

Add a page by creating a Markdown file in `docs/src/content/docs/tester/` or `.../gateway/`; the
sidebar lists it by itself (`sidebar.order` in the front matter sets the position).

## Documentation for AI assistants

The build also writes the documentation as Markdown: `docs/llms.txt` (an index of the pages in the
[llms.txt](https://llmstxt.org) format, also published at the website's root), `docs/llms-full.txt`
(every page in one file) and an `index.md` next to every page. They are made from the pages
themselves, so there is nothing to keep up to date by hand. `npm run build` fails when:

- a page has no `description`, or is in no group of `docs/src/sections.mjs` (a new directory of
  pages gets a group there);
- an `.mdx` page uses a component that `docs/src/markdown.ts` cannot write as Markdown: add a rule
  for it there;
- a page is missing from one of the files, their order differs from the sidebar, or a link in the
  Markdown leads to a page that does not exist.

## Protocol lists

When Protocol Bridge gains a protocol, or a protocol gains a role or a feature named on the site,
update every place that lists protocols, in the same PR as the protocol's documentation page:

- `site/index.html`: the meta description, the protocol chips under the title, the overview,
  gateway and security diagrams (the device boxes), the tester section's text and screenshot
  caption, the troubleshooting hints and the list of protocols with a connection check;
- `site/partials/setups/*.html`: the example setups whose diagrams name field protocols;
- `docs/src/content/docs/`: `index.mdx` (protocol sentence and cards), `concepts.md` (roles and
  address formats), `tester/connect-a-device.md`, `tester/live-data-and-commands.md` (polled
  protocols, flags) and a page of its own under `tester/`.

`grep -rn "Siemens S7" site docs/src/content` finds most of them. Check that a longer label still
fits its diagram box (12.5 px text, about 6.5 px per character).

## Publishing

1. In the repository settings, **Pages > Build and deployment > Source: GitHub Actions** (once).
2. Every push to `main` builds the documentation into `site/docs/` and deploys `site/`.

## Releasing

The download section lists the files of the **latest release of this repository**.

1. Take the packages that the application's release workflow made, e.g.
   `ProtocolBridge-Tester-1.0.0-win-x64-portable.zip`. Never publish the output of a manual
   `dotnet publish`: such a build is a development build, without the limits of a licence.
2. Create a release here. Its notes contain the line `Release-Month: 2027-03`, with the month that
   the application's release states; a fix (`1.0.1`) keeps the month of its `1.0.0`. The download
   section shows it, since it decides which licences cover the version:

   ```bash
   gh release create v1.0.0 ProtocolBridge-Tester-1.0.0-win-x64-portable.zip \
     --repo BartK1990/protocol-bridge-docs --notes $'What is new ...\n\nRelease-Month: 2027-03'
   ```
3. Publishing, editing or deleting a release redeploys the site, and the download buttons,
   version, date and release month update by themselves.
