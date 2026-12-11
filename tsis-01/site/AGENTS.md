# AGENTS.md — instructions for any AI assistant working on this folder

## Scope

This folder (`site/`) is the entire released source of a static personal website: one HTML page,
one stylesheet, one script, three language files. There is no backend, no database, no build
step, and no package manager — do not introduce any of these without being asked.

## Commands

There is no build/test command. To check your work:

```bash
cd site
python3 -m http.server 8080      # serve locally (fetch() needs http://, not file://)
```

Then open `http://localhost:8080/index.html` and click each `.lang-btn` to confirm all three
languages render and nothing breaks in the browser console.

## Conventions

- Plain HTML/CSS/JavaScript only. No frameworks, no bundlers, no npm dependencies.
- Every piece of visible text goes through `data-i18n="<key>"` + the matching key in
  `lang/kk.json`, `lang/ru.json`, and `lang/en.json` — never hardcode text directly in `index.html`.
- Keep the three `lang/*.json` files structurally identical: same keys, same nesting, in all three.
- No inline event-handler attributes (`onclick=`, etc.) — all JS behaviour lives in `js/i18n.js` and
  is attached with `addEventListener`.
- External links (the art portfolio, GitHub) always carry `target="_blank" rel="noopener noreferrer"`.
- Never add a student ID, phone number, home address, grade or document file anywhere in this
  folder or in any URL used by it.
- Never commit credentials of any kind (hosting, email, platform, test accounts) in this folder.

## Acceptance criteria

Match `report.md` §2.3 (AC-01 … AC-07) and §2.2 (FR-01 … FR-09, NFR-01 … NFR-07) in the parent
`tsis-01/` folder. In particular:

- The language switch must never navigate away from the current scroll position (AC-05).
- The layout must not overflow horizontally at a 390px-wide viewport (AC-06, NFR-01).
- Every interactive element must be a real `<button>` or `<a>`, reachable by keyboard (NFR-03).
- No framework, template or icon set is used without recording it, with its licence, in
  `report.md` §4.5.
