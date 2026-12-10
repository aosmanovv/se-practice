# TSIS #01 — site/

My personal website: a single static HTML page, in Kazakh, Russian and English, with a client-side
language switch. No framework, no build step, no backend.

## What it is

- `index.html` — the one page, semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`).
  Every translatable text node carries a `data-i18n="<key>"` attribute instead of hardcoded text.
- `css/style.css` — layout, theme, and the responsive rules (stacks to one column under ~600px).
- `js/i18n.js` — fetches `lang/<code>.json`, applies every `[data-i18n]` element's text, sets
  `<html lang>`, and remembers the chosen language in `localStorage` (falling back gracefully if
  storage is unavailable).
- `lang/kk.json`, `lang/ru.json`, `lang/en.json` — the three languages' full text, one flat/nested
  JSON object each, same keys across all three files.

## How to run it locally

No build step and no dependencies. `fetch()` needs an HTTP origin (not `file://`), so serve the
folder with any static server, for example:

```bash
cd site
python3 -m http.server 8080
# then open http://localhost:8080/index.html
```

## How to deploy it

Upload the contents of `site/` as-is (no build step) to the InfinityFree subdomain's web root
(usually `htdocs/`), through the File Manager or FTP. Issue the free SSL certificate in the
InfinityFree control panel and use the `https://` URL.

## Conventions

- Add new translatable text as a `data-i18n="section.key"` attribute on the element, and add the
  matching `"section": { "key": "..." }` entry to **all three** `lang/*.json` files in the same
  commit — never hardcode visible text directly into `index.html`.
- Keep the three JSON files structurally identical (same keys, same nesting) so a missing key in
  one language fails loudly rather than silently showing blank text.
- No inline `onclick=` or other inline event-handler attributes in `index.html`; all behaviour lives
  in `js/i18n.js`, attached via `addEventListener`.
- No external images are stored in this folder; the art portfolio is linked out to its existing
  external page rather than copied in, to keep `site/` small and avoid duplicating content I
  maintain elsewhere.

## Licences of reused parts

None. No template, CSS framework, icon set or external font is used (§4.5 of `report.md`).
