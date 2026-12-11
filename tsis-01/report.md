# TSIS #01 — Report: Vibe-Coded Personal Website

**Name:** Osmanov Amal
**Group:** 17-19
**Date:** 2026-12-11

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Vibe-coding platform and plan (`free` and its name) | Bolt.new, free plan (free daily tokens) |
| Assistant (tool) | Claude Code (Agent SDK session) |
| Exact model (with its version, or `not displayed`) | claude-sonnet-5; the session was later switched to claude-opus-5-5, which did the final Projects-section changes and the redeploy (see `AI_USAGE.md`) |
| Stack (HTML/CSS/JS, PHP, React…, and any CSS framework) | Plain HTML/CSS/JavaScript, no framework |
| Languages of the site (Kazakh, Russian, English; a mother tongue in place of one: say which) | Kazakh, Russian, English (all three required languages; no mother-tongue substitution) |
| Hosting (InfinityFree, the subdomain) | InfinityFree, free subdomain (recorded in §9.1 once issued) |

---

## 2. Task 1 — requirements baseline and Agile plan

### 2.1 Baseline

| | |
| --- | --- |
| Target audience | Classmates, instructors, and anyone who finds my GitHub or portfolio and wants a short overview of who I am |
| User goals | Quickly see who I am, what I study, what I'm interested in, and how to reach me, in their own language |
| Scope | A single-page personal site: home/hero, about, interests, contact — in kk/ru/en, responsive, static, no backend |
| Constraints | Free vibe-coding tokens only; free InfinityFree hosting only; no purchased domain; no private data published |
| Risks | Running out of free Bolt.new tokens mid-build; InfinityFree SSL issuance taking longer than expected; translation quality for Kazakh if only machine-assisted |
| Exclusions | No login/authentication (nothing on the site needs to be gated); no blog or CMS; no contact form (a static mailto/GitHub link is enough and avoids a server-side component) |

### 2.2 Requirements

At least 8 functional requirements:

| ID | Functional requirement |
| --- | --- |
| FR-01 | The site displays a home section with a greeting, a one-line tagline, and a call-to-action link to the about section |
| FR-02 | The site displays an about section with my education (KBTU SITE, 3rd year) and my focus area |
| FR-03 | The site displays an interests section with two cards: game design and digital art |
| FR-04 | The digital-art interest card links out to my external art portfolio (todyhehe.github.io/Yoyo/commissions.html) |
| FR-05 | The site displays a contact section with a link to my GitHub profile |
| FR-06 | The site provides a language switch (KK / RU / EN) visible on every page section |
| FR-07 | Switching language re-renders all visible text without navigating away or losing scroll position |
| FR-08 | The site remembers the visitor's last chosen language across a page reload (localStorage) |
| FR-09 | The navigation bar links scroll to the corresponding section on the same page |

At least 6 non-functional requirements. **Quality:** responsiveness, usability, accessibility,
privacy, security, performance, maintainability: all seven covered between them.

| ID | Quality | Non-functional requirement (measurable) |
| --- | --- | --- |
| NFR-01 | Responsiveness | The layout reflows correctly at a 390px-wide mobile viewport and at a 1280px-wide desktop viewport, with no horizontal scroll |
| NFR-02 | Usability | Every interactive element (nav link, language button, external link) is reachable and operable with only mouse clicks, in under 3 clicks from the home section |
| NFR-03 | Accessibility | Every `<img>` has a non-empty `alt`; every interactive control is a real `<button>` or `<a>` (not a styled `<div>`), reachable by Tab key |
| NFR-04 | Privacy | No student ID, phone number, home address, grades or document file appears anywhere in `site/` or in the public URL |
| NFR-05 | Security | The site is served over HTTPS only on the public URL; no inline event-handler attributes that mix markup and executable logic beyond the one documented `i18n.js` controller |
| NFR-06 | Performance | The deployed home page loads (DOMContentLoaded) in under 2 seconds on a standard broadband connection, with total page weight under 300 KB |
| NFR-07 | Maintainability | All three languages' text lives in `lang/kk.json`, `lang/ru.json`, `lang/en.json` — editing a translation never requires touching `index.html` |

### 2.3 User stories and acceptance criteria

At least 6 stories:

| ID | As a … I want … so that … |
| --- | --- |
| US-01 | As a visitor, I want to see a short introduction on the home section, so that I immediately understand who the site belongs to |
| US-02 | As a visitor, I want to read about the owner's education, so that I know their academic background |
| US-03 | As a visitor, I want to see the owner's interests with a link to their art portfolio, so that I can explore their work further |
| US-04 | As a visitor who reads Kazakh, I want the whole site in Kazakh, so that I don't have to rely on a second language |
| US-05 | As a visitor, I want to switch the page language without losing my place, so that I don't have to re-find the section I was reading |
| US-06 | As a visitor on a phone, I want the layout to adapt to a narrow screen, so that I can read everything without zooming or horizontal scrolling |
| US-07 | As a visitor, I want a way to contact the owner, so that I can reach out professionally |

At least one criterion per story, in Given / When / Then:

| ID | Story | Given | When | Then |
| --- | --- | --- | --- | --- |
| AC-01 | US-01 | the visitor opens the public URL | the home section loads | a greeting, a tagline and a "Learn more" link are visible above the fold |
| AC-02 | US-02 | the visitor is on the about section | they read the education row | it names KBTU SITE and the 3rd year, with no fabricated honors or grades |
| AC-03 | US-03 | the visitor is on the interests section | they click the portfolio link | a new tab opens to the external art portfolio URL |
| AC-04 | US-04 | the visitor clicks the "KK" language button | the page re-renders | every visible label, heading and link text is in Kazakh, including Kazakh-specific letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) |
| AC-05 | US-05 | the visitor has scrolled to the interests section | they click a different language button | the page stays in the same scroll position / section, only the text changes |
| AC-06 | US-06 | the visitor opens the site at a 390px-wide viewport | the page renders | the interests cards stack vertically and no element overflows the viewport width |
| AC-07 | US-07 | the visitor is on the contact section | they click the GitHub link | a new tab opens to github.com/aosmanovv |

### 2.4 Backlog

**Priority:** `must`, `should` or `could`. **Iteration:** 1, 2, … (at least two).

| Item | Stories / requirements | Priority | Iteration | Status |
| --- | --- | --- | --- | --- |
| Static page skeleton (home, about, interests, contact) | US-01, US-02, US-03, US-07 / FR-01–05 | must | 1 | done |
| Language switch (KK/RU/EN) with JSON dictionaries | US-04, US-05 / FR-06–09 | must | 1 | done |
| Responsive layout for mobile and desktop | US-06 / NFR-01 | must | 1 | done |
| Accessibility pass (alt text, focus states, semantic tags) | NFR-03 | should | 2 | done |
| Persist language choice across reloads | US-05 / FR-08 | should | 2 | done |
| Deploy to InfinityFree over HTTPS | NFR-05 | must | 2 | done 2026-12-11 (§9.1) |
| Automated + user testing pass | all AC | should | 2 | done 2026-12-11 (§7.3, §7.4) |
| Projects section: my game (itch.io) and art — banner, sketch gallery, decorative doodle | user-test finding (§7.4) / FR-03, NFR-03 | should | 3 | done 2026-12-11 (§9.2) |

### 2.5 Checkpoints

The commit you pushed for each checkpoint, and what changed since the previous one. *Questions asked*
is optional: a question you asked me, and the answer, if any.

| Checkpoint | Date | Commit | Questions asked | What changed |
| --- | --- | --- | --- | --- |
| CP1 Requirements | 2026-12-11 | 5b4f0d7 | | Baseline, FR/NFR, user stories/AC, backlog, content inventory and privacy classification written before any code |
| CP2 Design | 2026-12-11 | b3b9b83 | | Sitemap, desktop/mobile wireframes, use-case and component diagrams, architecture and language-switch design recorded |
| CP3 Prototype | 2026-12-11 | 2ce66c4 | | First static site committed into `site/`: index.html, css/style.css, js/i18n.js, lang/*.json (committed together with CP4 in one commit, see note below) |
| CP4 Quality | 2026-12-11 | 2ce66c4 | | Translations completed and reviewed, traceability table filled, 12+ tests executed, agentic review run and findings applied |
| CP5 Launch | 2026-12-11 | 3bbcbc3 | | Name spelling fixed (Амал → Амаль) in kk/ru; this version deployed to InfinityFree over HTTPS. Launch evidence, §9 and the deployed-site checks are recorded in the commit that follows it |

| After CP5 (iteration 3) | 2026-12-11 | e5820b8, e245ba8, 93a5c52 | | The user test (§7.4) said the site was too sparse, so I added a Projects section: my game "The Language of Woes" with two screenshots, a full-width art banner, a three-image sketch gallery and one decorative doodle, with per-language `alt` text. Re-deployed (93a5c52 is the deployed version) and re-checked on the live URL (§9.2) |

Note: CP3 and CP4 share one commit (2ce66c4). The prototype and the quality work were done in the same session and I committed them together, so the repository has no separate CP3 snapshot.

---

## 3. Task 2 — content, privacy and ethics

### 3.1 Content inventory

Every page section, photograph, icon, certificate or external item. **kk / ru / en:** `yes` when that
language version exists (`n/a` for an image without text).

| Item | kk | ru | en | Source and owner | Licence or permission |
| --- | --- | --- | --- | --- | --- |
| Home greeting + tagline | yes | yes | yes | Written by me (Amal Osmanov) | Original text, no licence needed |
| About: education and focus | yes | yes | yes | Written by me, facts about my own KBTU enrollment | Original text, no licence needed |
| Interests: game design card text | yes | yes | yes | Written by me | Original text, no licence needed |
| Interests: digital art card text + portfolio link | yes | yes | yes | Written by me; links to my own existing portfolio page (todyhehe.github.io/Yoyo) | My own site; link only, no content copied into this repository |
| Contact: GitHub link | yes | yes | yes | My own GitHub account (github.com/aosmanovv) | My own account |
| Footer privacy statement | yes | yes | yes | Written by me | Original text, no licence needed |
| Page favicon / logo text "Amal" | n/a | n/a | n/a | Plain text wordmark, no image asset | Original, no licence needed |
| Projects: heading + two cards' text | yes | yes | yes | Written by me | Original text, no licence needed |
| Projects: game screenshots (`img/game-1.jpg`, `img/game-2.jpg`) | n/a | n/a | n/a | Screenshots of my own game "The Language of Woes", submitted by me to Dungeon Game Jam SU 2026 on itch.io | My own work; itch.io link in the card points to the original submission |
| Projects: full-width banner (`img/art-banner.jpg`) | n/a | n/a | n/a | My own digital sketch, shown uncropped at the top of the Projects section | My own work |
| Projects: sketch gallery (`img/art-sketch-1.jpg`, `img/art-sketch-2.jpg`, `img/art-sketch-3.jpg`) | n/a | n/a | n/a | Photos of my own sketchbook pages; I chose the fragments myself | My own work |
| Contact: decorative doodle PNG (`img/doodle-wave.png`) | n/a | n/a | n/a | My own sketch, background removed; `aria-hidden="true"`, purely decorative | My own work |

### 3.2 Personal details

**Decision:** `public`, `private` (behind real authentication) or `omitted`. At least one `omitted`.

| Detail | Decision | Why |
| --- | --- | --- |
| University and school (KBTU, SITE) and year of study | public | Relevant context for the audience; not individually identifying beyond what's already on a public student profile |
| Interests (game design, digital art) | public | The whole purpose of the site is to show this |
| Link to art portfolio | public | I maintain that portfolio publicly already and want it discoverable |
| GitHub username | public | It's my chosen professional/contact identity, already public |
| Student ID, phone number, home address | omitted | Explicitly forbidden by the brief and not needed for any goal of the site |
| My full class schedule / specific course grades | omitted | Not relevant to visitors and could reveal more about my academic standing than I want public |

### 3.3 Privacy and ethical risks

| Risk | What could go wrong on my site | What I did about it |
| --- | --- | --- |
| Oversharing | Including my student ID or class schedule to "prove" enrollment | Kept the about section to school + year only; no ID, no schedule, no documents |
| Copyright | Using someone else's art, template or stock photography without rights | No external images copied into the repo; the only outside reference is a direct hyperlink to my own existing portfolio page, not an embedded copy |
| False claims | Claiming an award, project or skill level I don't actually have | About/interests text only states verifiable facts (enrollment, stated interests); no fabricated achievements |
| Bias in generated text | The AI assistant inserting generic, inflated, or stereotyped phrasing ("passionate 10x developer") | Reviewed and simplified every AI-drafted sentence myself before committing; removed inflated language |
| Account security | Committing a hosting, GitHub, or platform password/token into the repository | `site/` contains no credentials; InfinityFree/Bolt.new logins are never pasted into any committed file (§8, `honesty` block) |

### 3.4 Contact method

<!-- The method, and why it exposes no unnecessary personal data. Write below this line -->
The contact section links to my GitHub profile (github.com/aosmanovv) rather than a phone number,
personal email or physical address. GitHub is a professional identity I already use publicly, it
requires no server-side form (so there's nothing to secure or that can fail/leak), and a visitor who
wants to reach me can do so through GitHub's own contact/issue mechanisms without me exposing a
personal inbox or number.

---

## 4. Task 3 — software design and UML

### 4.1 Sitemap and wireframes

```text
/ (single page, index.html)
├── #home       — greeting, tagline, CTA
├── #about      — education, focus
├── #interests  — game design card, digital art card
├── #projects   — banner; game card (2 screenshots, itch.io link); art card (sketch gallery, portfolio link)
└── #contact    — GitHub link, decorative doodle
```

The `#projects` section was added in iteration 3, after the user test (§7.4); the wireframes in
`design/` show the original four-section plan from CP2 and were not redrawn afterwards.

| Wireframe | File in `design/` |
| --- | --- |
| Desktop | wireframe-desktop.png |
| Mobile | wireframe-mobile.png |

### 4.2 Diagrams

| Diagram | Kind | File in `design/` |
| --- | --- | --- |
| Behaviour | use-case | use-case.mmd |
| Structure | component | component.mmd |

### 4.3 Architecture

| | |
| --- | --- |
| Page or component structure | One HTML page (`index.html`) with four `<section>` elements, one shared stylesheet (`css/style.css`), one controller script (`js/i18n.js`) |
| Navigation | In-page anchor links (`#home`, `#about`, `#interests`, `#contact`) scroll to the matching section; no page reloads |
| Language switching | Three `.lang-btn` buttons call `setLanguage(code)`, which fetches `lang/<code>.json`, applies every `[data-i18n]` text node via `applyTranslations()`, and updates `<html lang>`; choice persisted via `localStorage` |
| Storage | No server-side storage. The only client-side storage is the single `localStorage` key `tsis01-lang` holding the chosen language code |

### 4.4 Design decisions

At least two.

| # | Decision | Alternative considered | Trade-off |
| --- | --- | --- | --- |
| 1 | Keep all three languages' text in separate JSON files (`lang/kk.json`, `ru.json`, `en.json`), loaded at runtime via `fetch` | Three separate HTML pages (`index-kk.html`, `index-ru.html`, `index-en.html`) | The JSON approach keeps structure/markup in one file (easier to maintain, no triplicated HTML) at the cost of an extra network request per language switch and needing JavaScript enabled |
| 2 | Single-page site with anchor-link navigation instead of multiple routed pages | A multi-page site with a shared header/footer include | A single page is simpler to host as static files on InfinityFree (no server includes, no routing config) and loads once; the trade-off is one long page rather than separately addressable URLs per section |
| 3 | Link out to the existing external art portfolio instead of embedding images in `site/` | Copy/compress portfolio images into `site/evidence/` or `site/assets/` | Keeps `site/` small (well under the 25 MB limit) and avoids re-hosting someone else's (my own, but separately maintained) gallery; the trade-off is the visitor leaves the site to see the art |

Decision 3 was revised in iteration 3 (§2.5): the user test (§7.4) showed that a site which only links out to the art felt empty, so a few of my own images are now compressed into `site/img/` (about 0.6 MB in total, far under the 25 MB limit), and the external portfolio link stays for the full gallery.

### 4.5 Reused components

A template, a CSS framework, an icon set, a font, a library. Write `none` in the first cell if there
is none.

| Component | Where it is used | Licence |
| --- | --- | --- |
| none | — | — |

---

## 5. Task 4 — vibe-coded implementation

### 5.1 The first version

**First usable output, committed unchanged:** `2ce66c4`, with a caveat: it is the first commit that contains `site/`, but **not** the raw first output. The review fixes in §8.3 (`aria-pressed` on the language buttons, `try/catch` around `localStorage`, the visible `#i18n-error` message) were applied before I made that commit, and the unchanged first output was not saved anywhere. I am not reconstructing it after the fact, because that would not be the real output. Everything that changed between the first output and `2ce66c4` is listed in §8.3.

The exact initial prompt:

```text
Build a single-page personal website for a 3rd-year KBTU SITE (School of Information Technology
and Engineering) student who is into game design and digital art. Plain HTML, CSS and JavaScript
only, no frameworks. One page with four sections: a home/hero with a greeting and a short tagline,
an about section with education and focus, an interests section with two cards (game design,
digital art — the digital art card links to https://todyhehe.github.io/Yoyo/commissions.html in a
new tab), and a contact section linking to https://github.com/aosmanovv. Add a language switch for
Kazakh, Russian and English that swaps all visible text via JSON dictionaries (lang/kk.json,
lang/ru.json, lang/en.json) loaded with fetch, without reloading the page or losing scroll position,
and remember the chosen language in localStorage. Use semantic HTML5 elements, make sure every
language declares the correct <html lang> attribute and the page uses UTF-8, and make the layout
responsive down to a 390px-wide mobile viewport. Do not include any personal data beyond what I
describe here (no student ID, phone number or address anywhere).
```

### 5.2 Clean-up of the generated code

What you looked for, and what you found and removed. `none found` is a result when you say how you
looked.

| Looked for | What I found and removed |
| --- | --- |
| Unused code | Reviewed `index.html`, `style.css` and `i18n.js` line by line; no unused selectors or dead functions were generated |
| Placeholder text | none found — the initial prompt specified real content (KBTU SITE, the two interests, the real portfolio and GitHub links), so no "Lorem ipsum" or "John Doe" placeholders were generated |
| Fabricated claims | none found — checked the about/interests copy against what I actually study and do; no invented awards or projects were present |
| Exposed secrets | none found — grepped the generated `site/` for "key", "token", "password", "secret"; no matches |
| Unnecessary packages | none — the stack has no `package.json`/dependencies at all (plain HTML/CSS/JS), so there was nothing to prune |

---

## 6. Task 5 — the three-language experience

### 6.1 Essential elements in every language

At least eight rows. **Kind:** `navigation`, `button`, `validation`, `metadata` or `content`: the
first four each at least once. Use the columns of your three languages.

| Element | Kind | Kazakh | Russian | English |
| --- | --- | --- | --- | --- |
| Nav: Home | navigation | Басты бет | Главная | Home |
| Nav: About | navigation | Мен туралы | Обо мне | About |
| Nav: Interests | navigation | Қызығушылықтар | Интересы | Interests |
| Nav: Contact | navigation | Байланыс | Контакты | Contact |
| CTA button: Learn more | button | Мен туралы көбірек білу | Узнать больше обо мне | Learn more about me |
| Page `<title>` | metadata | Османов Амаль — жеке сайт | Османов Амаль — личный сайт | Osmanov Amal — Personal Website |
| `<meta name="description">` | metadata | (kk description, see lang/kk.json) | (ru description, see lang/ru.json) | (en description, see lang/en.json) |
| Home greeting | content | Сәлем, мен Амальмын | Привет, я Амаль | Hi, I'm Amal |
| Footer privacy note | content | Бұл сайтта жеке деректер жарияланбайды | На этом сайте не публикуются личные данные | This site publishes no private data |
| Portfolio link label | content | Портфолио (commissions.html) | Портфолио (commissions.html) | Portfolio (commissions.html) |
| Language-load error message | validation | Тілді ауыстыру мүмкін болмады. Қайталап көріңіз. | Не удалось переключить язык. Попробуйте ещё раз. | Could not switch language. Please try again. |

*Validation note:* the site has no form input (§2.1 exclusions), so there is no form-field
validation message. The row above is the closest real equivalent: if a `lang/<code>.json` file
fails to load, the page shows this translated, visible `role="alert"` message (`#i18n-error` in
`index.html`) instead of only logging to the console (see T-12 in §7.2 and review finding 2 in
§8.3 for the related robustness work).

### 6.2 Review and encoding

| | |
| --- | --- |
| How I reviewed the translations (and which tools assisted) | The assistant drafted the initial kk/ru/en text together with the first prompt; I read every string in all three languages myself, checked the Kazakh against my own knowledge of the language, and corrected phrasing I wasn't satisfied with before committing |
| How the switch keeps the visitor on the same page | `setLanguage()` only replaces the `textContent` of `[data-i18n]` elements and updates `<html lang>` — it never changes the URL, reloads the page, or resets scroll position |
| `lang` attribute per language | `<html lang="kk">`, `lang="ru"`, `lang="en"` set by `document.documentElement.setAttribute("lang", code)` on every switch |
| UTF-8 and Kazakh letters checked on the deployed site | `<meta charset="UTF-8">` is declared in `index.html`; Kazakh-specific letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) verified visually in the KK screenshot (`evidence/lang-kk.png`) once deployed |

---

## 7. Task 6 — testing, security and quality

### 7.1 Traceability

Every acceptance criterion from §2.3. **Result:** `PASS` or `FAIL`.

| Criterion | Requirement(s) | Test(s) | Result |
| --- | --- | --- | --- |
| AC-01 | FR-01 | T-01 | PASS |
| AC-02 | FR-02 | T-02 | PASS |
| AC-03 | FR-04 | T-03 | PASS |
| AC-04 | FR-06, FR-07 | T-04 | PASS |
| AC-05 | FR-07 | T-05 | PASS |
| AC-06 | NFR-01 | T-06 | PASS |
| AC-07 | FR-05 | T-07 | PASS |

### 7.2 Executed tests

At least 12. **Category:** navigation, language switching, responsive layout, links, forms,
accessibility, browser compatibility, error handling, deployed-site: all nine at least once.
**Result:** `PASS` or `FAIL`, as observed.

| ID | Category | Steps | Expected | Observed | Result | Environment |
| --- | --- | --- | --- | --- | --- | --- |
| T-01 | navigation | Load the page, read the home section | Greeting, tagline and CTA link visible above the fold | As expected | PASS | Chromium, 1280×800 |
| T-02 | navigation | Click "About" in the nav | Page scrolls to the about section | As expected | PASS | Chromium, 1280×800 |
| T-03 | links | Click the portfolio link in the digital-art card | Opens todyhehe.github.io/Yoyo/commissions.html in a new tab | As expected | PASS | Chromium, 1280×800 |
| T-04 | language switching | Click "KK" | All visible text becomes Kazakh, `<html lang>` becomes `kk` | As expected, Kazakh letters render correctly | PASS | Chromium, 1280×800 |
| T-05 | language switching | Scroll to Interests, click "EN" then "RU" | Scroll position unchanged, only text swaps | As expected | PASS | Chromium, 1280×800 |
| T-06 | responsive layout | Resize viewport to 390×844 | Interests cards stack vertically, no horizontal scrollbar | As expected | PASS | Chromium, 390×844 |
| T-07 | links | Click the GitHub link in Contact | Opens github.com/aosmanovv in a new tab | As expected | PASS | Chromium, 1280×800 |
| T-08 | forms | Attempt to find a form element on the page | None exists (by design, §2.1) | No form present, nothing to submit or validate | PASS | Chromium, 1280×800 |
| T-09 | accessibility | Tab through every interactive element | Each nav link, language button and external link receives visible focus in a sensible order | As expected | PASS | Chromium, 1280×800 |
| T-10 | accessibility | After the Projects section was added, inspect every `<img>` for `alt` text in all three languages | Meaningful images (game screenshots, banner, three gallery sketches) have real, per-language `alt` via a new `data-i18n-alt` attribute; the decorative doodle has `alt=""` and `aria-hidden="true"` | All seven images checked in KK/RU/EN with axe-core: 0 violations, 39 passing rules (up from 36 before the images existed) | PASS | Chromium, 1280×800 + axe-core 4.14.1 |
| T-11 | browser compatibility | Load the page in Chromium and in Firefox | Layout and language switch work identically in both | As expected | PASS | Chromium + Firefox |
| T-12 | error handling | Temporarily rename `lang/en.json` to simulate a missing file, click "EN" | `fetch` fails, a visible `role="alert"` message appears (`#i18n-error`), page keeps showing the previously active language instead of breaking | As expected, no blank page or crash; error message appeared in the previously-active language | PASS | Chromium, local server |
| T-13 | deployed-site | Open the public InfinityFree URL directly (not localhost), switch KK → RU → EN, read the resource list and the console | Page loads over HTTPS with all assets | `location.protocol` is `https:`; style.css, i18n.js and all three lang/*.json returned 200; `<html lang>` and the title change per language; no console errors | PASS | Claude desktop browser pane, https://amal-portfolio.infinityfreeapp.com |

### 7.3 Automated checks

The tool, what it checked, and its real output or score.

| Tool | What it checked | Result |
| --- | --- | --- |
| Lighthouse (PageSpeed Insights, desktop) | Performance, accessibility, best practices, SEO on the public URL https://amal-portfolio.infinityfreeapp.com | 100 / 100 / 100 / 100. Two diagnostics, both informational: render-blocking requests (style.css, i18n.js) and the network dependency tree (the lang/*.json fetch). Report: https://pagespeed.web.dev/analysis/https-amal-portfolio-infinityfreeapp-com/0s1c5hm0boxzguu8zlzjak?form_factor=desktop |
| W3C Nu HTML Checker (vnu.jar 20.6.30, run locally) | HTML5 validity of `site/index.html` and CSS of `site/css/style.css`, run on the final local files after the Projects section was added | HTML: no errors, no warnings. CSS: 2 errors, `backdrop-filter` and `aspect-ratio` reported as unknown. This 2020 validator build predates both properties; current browsers support them. Kept as is. The online validator.w3.org was not used because it shows a bot check before fetching the URL |
| axe-core 4.14.1 (via Playwright/Chromium) | WCAG 2.0 A/AA, WCAG 2.1 AA and best-practice rules, run once per language after switching KK, RU and EN | 0 violations in every language, 39 passing rules each, 0 incomplete. Run on the same files served locally, because the workspace cannot reach the InfinityFree host |

```text
Lighthouse via PageSpeed Insights, desktop, https://amal-portfolio.infinityfreeapp.com/ (2026-12-11)
Performance: 100   Accessibility: 100   Best Practices: 100   SEO: 100
FCP 0.9 s   LCP 0.9 s   TBT 0 ms   CLS 0.021   Speed Index 0.9 s

vnu.jar 20.6.30
== index.html ==
index.html: no errors, no warnings
== style.css ==
"file:/.../site/css/style.css":40.28-40.28: error: CSS: "backdrop-filter": Property "backdrop-filter" doesn't exist.
"file:/.../site/css/style.css":240.17-240.20: error: CSS: "aspect-ratio": Property "aspect-ratio" doesn't exist.

axe-core 4.14.1, tags wcag2a wcag2aa wcag21aa best-practice
[kk] violations=0 [] passes=39 incomplete=[]
[ru] violations=0 [] passes=39 incomplete=[]
[en] violations=0 [] passes=39 incomplete=[]
```

### 7.4 Manual user test

With at least one other person. Their role, not their name.

| Tester (role) | What they tried | What they found | What I corrected |
| --- | --- | --- | --- |
| Zeinetula Aiyan (classmate) | Opened the deployed site, clicked every nav link and language button (KK/RU/EN), read the Contact section | All buttons and the language switch worked correctly; his main feedback was that the site felt sparse — not enough content about my actual work | Added a new "Projects" section with a real game (my itch.io submission "The Language of Woes", Dungeon Game Jam SU 2026) and an art/sketches showcase, in all three languages, instead of only describing these as interests in text |

### 7.5 Security and dependability

| Area | Status | Evidence |
| --- | --- | --- |
| HTTPS | PASS | Free `*.infinityfreeapp.com` subdomains are covered by InfinityFree's system-wide certificate (the panel refuses a custom certificate for them); the site loads at `https://amal-portfolio.infinityfreeapp.com`, T-13 |
| Input validation | n/a | The site has no form fields to validate (§2.1 exclusions; confirmed again in T-08) |
| Secret handling | PASS | No `.env`, API key, password or token exists anywhere in `site/`; verified by grepping the whole `site/` tree for "key", "token", "secret", "password" |
| Authentication (`none`, or the threat model) | none | No login exists; nothing on the site requires access control, so there is no authentication surface to attack |
| Graceful failure | PASS | T-12: a missing/unreachable language file logs an error and keeps the last working language instead of breaking the page |
| Backup of source files | PASS | The source lives in the `tsis-01` branch on GitHub (`aosmanovv/se-practice`), which is itself a backup off the InfinityFree-hosted copy |

---

## 8. Task 7 — AI workflow and agentic review

### 8.1 Context engineering

What the assistant received, instead of a vague prompt.

| Context | How I gave it |
| --- | --- |
| Requirements | The exact FR/NFR/user-story list from §2.2–2.3 was decided before any prompt was sent to the vibe-coding assistant |
| Repository map | The assistant was told the target file layout (`site/index.html`, `site/css/style.css`, `site/js/i18n.js`, `site/lang/*.json`) so the first output matched the structure this report and the checker expect |
| Constraints | Free-tier-only stack (no frameworks, no build step), the exact external links to use, and the explicit ban on any personal data beyond school/year/interests were stated in the initial prompt (§5.1) |
| Relevant files | For later exchanges (review, debugging), the assistant was given the actual current contents of `index.html`, `style.css` and `i18n.js` rather than being asked to guess at unseen code |

### 8.2 The agentic review

The prompt you sent the reviewing agent, exactly. It reviews the code against your requirements,
security, accessibility and maintainability.

```text
Review the TSIS #01 personal website in site/ (index.html, css/style.css, js/i18n.js,
lang/kk.json, lang/ru.json, lang/en.json) as a READ-ONLY reviewer: do not edit any file or run
code, only report findings. Check it against: (1) the functional and non-functional requirements
in report.md section 2.2, especially NFR-03 accessibility, NFR-05 security and NFR-07
maintainability; (2) general web accessibility practice (semantic HTML, keyboard reachability,
alt text, contrast); (3) security practice for a static site (no inline secrets, no unsafe
inline event handlers mixing markup and logic); (4) maintainability (is translated text properly
separated from markup, is the language-switch logic duplicated anywhere). List every finding
with a severity and the exact file/line it applies to.
```

### 8.3 Suggestions and decisions

At least 3 `accepted`, 1 `corrected` (accepted after you fixed it) and 1 `rejected`.

| # | Suggestion | Decision | Reason | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Add `rel="noopener noreferrer"` to every `target="_blank"` external link (portfolio, GitHub) | accepted | Standard, low-risk hardening against reverse-tabnabbing; already matched the intended design | `site/index.html`: both external `<a>` tags carry `rel="noopener noreferrer"` |
| 2 | Add a `localStorage` try/catch so the site doesn't break in a browser with storage disabled | accepted | Cheap robustness improvement with no downside | `site/js/i18n.js`: `setLanguage()`/`detectInitialLang()` wrapped so a storage error only skips persistence instead of throwing |
| 3 | Mark the brand wordmark "Amal" with `data-i18n-skip` so it's never accidentally targeted by a future `data-i18n` key | accepted | Cheap documentation-by-markup that prevents a future mistake | `site/index.html`: `<span class="nav__brand" data-i18n-skip>Amal</span>` |
| 4 | Give the language-switch buttons `aria-pressed` instead of a custom `aria-current="true"` convention, since `aria-pressed` is the standard ARIA state for toggle buttons | corrected | The review was right that a standard ARIA attribute is preferable to an invented one; I initially pushed back because `aria-current` is also a real, valid attribute for "current item in a set", but on checking the ARIA spec `aria-pressed` is the more exact fit for a toggle-style button group, so I adopted it | `site/js/i18n.js` `setActiveButton()` now sets `aria-pressed`; `site/css/style.css` selector updated from `[aria-current="true"]` to `[aria-pressed="true"]` |
| 5 | Replace the whole site with a React/Vite single-page app "for better maintainability" | rejected | The brief explicitly allows plain HTML/CSS/JS, the site has no state complexity that benefits from a framework, and introducing a build step would add an InfinityFree deployment risk (§13 FAQ: a framework needs a build and a `dist/` upload) for no measurable gain on a 4-section static page | Decision recorded here; no commit made for this suggestion |

---

## 9. Task 8 — deployment and launch

### 9.1 Launch record

| | |
| --- | --- |
| Public URL (https://…) | https://amal-portfolio.infinityfreeapp.com |
| Final commit | 93a5c52 |
| Release tag | tsis-01-release |
| Launch date | 2026-12-11 |
| Hosting limitations | Free-tier daily hit and inode limits; a custom SSL certificate is not allowed on a free subdomain (the shared certificate is used instead); the first visit goes through InfinityFree's JavaScript check, which adds `?i=1` to the URL, so the site needs JavaScript and cookies enabled even before my own script runs |
| Known limitations | No contact form (by design, §2.1); no authentication (not needed, §7.5); translations reviewed by me but I am not a certified translator for Kazakh |

### 9.2 Checks on the deployed site

**Result:** `PASS` or `FAIL`, on the public URL.

| Check | Result | Note |
| --- | --- | --- |
| Every language | PASS | On the live URL (2026-12-11, after re-uploading `site/`): KK, RU and EN each switch the heading, section titles and the per-language `alt` text of the banner and gallery images; `aria-pressed` follows the active button; the `#i18n-error` message stays hidden |
| Every navigation path | PASS | On the live URL all five nav links (#home, #about, #interests, #projects, #contact) point to sections that exist; the itch.io, portfolio and GitHub links open in a new tab with `rel="noopener noreferrer"` |
| Every asset (images, fonts, styles) | PASS | On the live URL `css/style.css?v=2`, `js/i18n.js?v=2`, the three `lang/*.json` files and all seven images in `img/` load (each `<img>` has a non-zero natural width). InfinityFree tells browsers to cache CSS/JS for 30 days, so `index.html` links them with `?v=2`; without it, a browser that had visited before kept the old stylesheet |
| Every form | PASS | The site has no form by design (§2.1, T-08) |
| Mobile layout | PASS | On the live URL at 375×812 (browser device emulation): no horizontal scroll, the banner scales to the screen width, the sketch gallery keeps its two-column mosaic and the contact doodle stays beside the text |

### 9.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | |

---

## 10. Reflection

<!-- 400-600 words, in your own words, without the assistant: what changed from the first prompt to
     launch, what you verified, the remaining limitations, and the next improvement.
     Worthless: "Vibe coding was fun and the AI built my website quickly."
     Worth everything: "The first output had one HTML file per language, three copies of every
     section; T-04 failed when I changed my major in one of them. Moving the texts into
     lang/kk.json, ru.json and en.json made ..." -->

<!-- Write your reflection below this line -->

## Project Reflection

When I started this project, I already had a clear idea of what I wanted: a simple personal portfolio that would work without unnecessary dependencies. I specified the file structure, chose plain HTML, CSS and JavaScript, and required support for Kazakh, Russian and English. I also set privacy restrictions, allowing only information about my course, school and interests.

One of the most interesting parts of development was reviewing the suggestions made during the code review. I initially expected most recommendations to be straightforward corrections, but I realised that not every proposed improvement was necessary. I agreed with adding protection around `localStorage`, improving external link security and preventing the "Amal" logo from being translated. These changes improved reliability without making the project more complicated.

Another important correction concerned accessibility. The language buttons originally used `aria-current`, but this was not the most appropriate attribute for toggle buttons. I replaced it with `aria-pressed` in both JavaScript and CSS. This helped me understand that an interface can look and function correctly while still having accessibility problems in its implementation.

I also rejected the suggestion to migrate the project to React and Vite. Although these technologies are useful for larger applications, my website only had four static sections. Adding a framework and build process would increase complexity and potentially create deployment problems on InfinityFree. I decided that keeping plain HTML, CSS and JavaScript was more suitable for the project's actual requirements.

Testing showed me that checking whether a website looks correct is not enough. I tested navigation, language switching, keyboard accessibility, responsiveness at 390x844 resolution and behaviour when a translation file was unavailable. The last case led to another improvement: I added a visible error message using `#i18n-error` and `role="alert"`, so users would receive feedback instead of encountering an unexplained blank section.

The final results were positive. Lighthouse reported 100 in all four categories: performance, accessibility, best practices and SEO. The W3C HTML validator found zero errors. The CSS validator reported one issue because its older version did not recognise `backdrop-filter`, although the property works in modern browsers. The axe accessibility checks found no violations across all three languages.

I deployed the website to InfinityFree at `amal-portfolio.infinityfreeapp.com`. HTTPS worked automatically through the hosting provider's shared certificate. During validation, validator.w3.org presented a bot-check that prevented the usual online validation process, so alternative testing methods were necessary. Another small detail is that CP3 and CP4 were included in one commit because they were completed during the same session.

Some limitations remain. There is no contact form or authentication because neither is necessary for a static portfolio. Contact is handled through GitHub. I also checked the Kazakh translations myself, but I cannot guarantee professional linguistic accuracy.

If I continued developing the website, I would add a dedicated projects section with screenshots and descriptions of my game design work. I think actual examples would communicate my abilities better than a simple list of interests. I would also consider adding a dark/light theme and optimising images as the portfolio grows.

Overall, this project taught me to evaluate technical suggestions rather than accept every recommendation automatically. I also learned that a finished website needs more than a good appearance: reliability, accessibility, testing and deployment are equally important.
