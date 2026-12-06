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
- The protocol guides (`/learn/`, *Learn* in the main menu) are a second Starlight project in `learn/`: articles
  that explain how each protocol works. The Pages workflow builds them into `site/learn/`.

```
site/
  index.html                 the page
  assets/                    style, htmx, logo animations, favicon, UI screenshots
  partials/setups/*.html     example setups, loaded into the page by the tabs
  partials/release.html      download buttons; regenerated from the latest release on deploy
docs/                        Starlight documentation
  astro.config.mjs           title, sidebar, base path (SITE_BASE + /docs)
  src/content/docs/          the pages (Markdown): concepts, tester/*, gateway/*
  src/styles/brand.css       brand colours
learn/                       Starlight protocol guides (articles)
  astro.config.mjs           title, sidebar (a group per protocol), base path (SITE_BASE + /learn)
  src/content/docs/<proto>/  the articles of one protocol: overview, data model, frames, in practice
  src/components/Frame.astro a frame byte by byte (colour-coded bytes and a field table)
  src/components/PageTitle.astro, Head.astro   the byline and article metadata
scripts/release-partial.sh   writes partials/release.html from the latest GitHub release
.github/workflows/pages.yml  publishes site/ to GitHub Pages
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
(cd docs && npm run build && rm -rf ../site/docs && cp -r dist ../site/docs)
cd site && python3 -m http.server 8000       # http://localhost:8000/docs/
```

Add a page by creating a Markdown file in `docs/src/content/docs/tester/` or `.../gateway/`; the
sidebar lists it by itself (`sidebar.order` in the front matter sets the position).

## Protocol guides

Preview with `cd learn && npm install && npm run dev` (http://localhost:4321/protocol-bridge-docs/learn/).

- A protocol is a folder under `learn/src/content/docs/` and a sidebar group in `learn/astro.config.mjs`;
  move its card on the hub (`index.mdx`) from *Coming next* to *Guides*.
- Every article has `published: YYYY-MM-DD` in its front matter, which shows the byline (author, date,
  reading time) and adds article metadata for search engines. Set `updated:` after a substantive change.
  `author:` defaults to Bartosz Kuriata.
- Frames use the `Frame` component (see `modbus/frames.mdx`), so all protocols look the same.
- Write in your own words, with your own examples and captures: cite standards by name, but don't
  copy their text or figures. Link to the user documentation (`../../../docs/...`) for how to do
  something in Protocol Bridge, under a *Try it* aside.
- `draft: true` in the front matter keeps an article out of the published site.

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

## Releasing the desktop app

The download section lists the files of the **latest release of this repository**.

1. Build the desktop app (`dotnet publish apps/ProtocolBridge.Desktop -c Release -r win-x64` in the
   application repository) and zip the output, e.g. `ProtocolBridge-Desktop-1.0.0-win-x64.zip`.
2. Create a release here (`gh release create v1.0.0 ProtocolBridge-Desktop-1.0.0-win-x64.zip
   --repo BartK1990/protocol-bridge-docs --notes "..."`).
3. Publishing, editing or deleting a release redeploys the site, and the download buttons,
   version and date update by themselves.
