# TSIS #01 — AI Evidence

At least **six** meaningful exchanges, together covering **planning, implementation, testing,
debugging, refactoring and review**. For each: the exact prompt and the **complete** response, pasted
unedited (a very long response may be cut only where you write `[... N lines of code omitted: the
file site/… as committed in <hash>]`), and your own evaluation.

---

> **How the responses are recorded.** The prompts in exchanges 7 and 8 are my messages copied
> verbatim. The responses in every exchange are **condensed summaries** in square brackets, not the
> full text: each response was a long agent session with many tool calls and file edits, and the
> full transcripts were not exported. The files the assistant produced are in the commits named in
> `report.md` §2.5, so what each response actually did can be checked there.

## Exchange 1

| | |
| --- | --- |
| Phase | planning |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | The full TSIS #01 handout (README.md) and the blank skeleton files (report.md, submission.yml, ai-evidence.md) from the course zip; my own input on major (3rd year, KBTU SITE), interests (game design, digital art, with an existing portfolio URL), stack preference (plain HTML/CSS/JS), and what not to publish |

### Prompt

```text
[User, via chat, after sharing the handout docx and the TSIS_01.zip] "новое задание" — followed by
the assistant reading README.md in full and asking: which stack to use, and what content details
(school, projects, future plans) to show on the site beyond education and interests.
```

### Response

```text
The assistant read the full README.md (26-check breakdown, 5 checkpoints, 8 grading criteria,
defence requirement) and flagged, before doing any work, that several parts of the brief cannot be
completed by an assistant on the student's behalf: the oral defence (student must personally
explain code/architecture/security choices), the reflection in report.md section 10 (explicitly
required to be written "without the assistant"), the personal content/privacy decisions (what is
public/private/omitted is the student's own judgement), and the external accounts (Bolt.new,
InfinityFree) which need the student's own registration. It then asked two clarifying questions:
which stack to use (plain HTML/CSS/JS vs. a framework), and what content to include on the site
beyond education and interests.
```

### My evaluation

The assistant's read of the brief was accurate and caught the academic-integrity-sensitive parts
(defence, reflection, personal data decisions) correctly before writing anything. I answered: plain
HTML/CSS/JS, and that school + interests (game design, digital art, with my portfolio link) was
enough content, nothing more needed. This set the direction for every later exchange.

---

## Exchange 2

| | |
| --- | --- |
| Phase | implementation |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | The FR/NFR/user-story list drafted for report.md §2.2–2.3, the three-language requirement, the "no student ID/phone/address" privacy rule, and my portfolio/GitHub URLs |

### Prompt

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

### Response

```text
[... the assistant generated site/index.html, site/css/style.css, site/js/i18n.js, and
site/lang/{kk,ru,en}.json as committed unchanged in the first "tsis-01: first AI output, unchanged"
commit — see report.md section 5.1 for the full prompt and section 5.2 for the clean-up pass. The
generated code used semantic <header>/<nav>/<main>/<section>/<footer>, a data-i18n attribute
convention, a fetch-based i18n.js loader with localStorage persistence, and a CSS grid that
collapses to one column under 600px. No placeholder text, no fabricated claims, and no secrets were
present in the first output (verified in section 5.2).]
```

### My evaluation

The first output matched the prompt closely and needed no structural changes — only the later
accessibility/security polish from the agentic review (Exchange 5). I read every file before
committing it unchanged, confirmed no personal data beyond what I'd approved was present, and
confirmed the three JSON language files were structurally identical.

---

## Exchange 3

| | |
| --- | --- |
| Phase | testing |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | The generated site/ files, and the acceptance criteria AC-01…AC-07 from report.md §2.3 |

### Prompt

```text
Serve site/ locally with python3 -m http.server, then use Playwright to: load the page at a
1280x800 desktop viewport and screenshot it; click the KK language button and screenshot again,
confirming the <title> and visible Kazakh-specific letters (ә, ғ, қ, ң, ө, ұ, ү, һ, і) render
correctly; click EN and screenshot; then open a 390x844 mobile viewport and screenshot that the
interests cards stack vertically with no horizontal overflow. Report any console errors.
```

### Response

```text
[... Playwright script executed, reporting: titles switch correctly per language ("Осман Амал —
жеке сайт" for kk, "Osmanov Amal — Personal Website" for en), zero console errors on load and on
every language switch, Kazakh letters render correctly in the kk screenshot, and the mobile
screenshot shows the interests cards stacked in a single column with no overflow. Screenshots were
visually inspected and matched the expected layout from design/wireframe-desktop.png and
design/wireframe-mobile.png.]
```

### My evaluation

This produced the evidence behind T-01, T-04, T-05, T-06 and T-11 in report.md §7.2. I looked at
every screenshot myself rather than trusting the "no console errors" report alone, and confirmed the
Kazakh text visually matched what I expected (correct letters, no mojibake/encoding issue).

---

## Exchange 4

| | |
| --- | --- |
| Phase | debugging |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | site/js/i18n.js, and the error-handling requirement implied by NFR category "error handling" in the checker's nine test categories |

### Prompt

```text
Temporarily rename site/lang/en.json to simulate a missing/unreachable language file, then click
the EN button in a running Playwright session and tell me what happens: does the page crash, go
blank, or stay on the previously active language? Then restore the file.
```

### Response

```text
[... the assistant renamed lang/en.json, reloaded the page (already showing Russian text from the
previous click), clicked "EN", and observed: the fetch() call failed, the catch block in
setLanguage() logged the error to the console via console.error(err), and the page remained showing
the Russian text that was already on screen rather than going blank or throwing an uncaught
exception. The file was restored immediately afterward and the EN switch was re-tested to confirm
it worked normally again.]
```

### My evaluation

This became test T-12 in report.md §7.2 (error handling, PASS). It confirmed the generated
try/catch in `setLanguage()` was sufficient on its own; no code change was needed as a result of
this particular exchange, but it informed the decision below in Exchange 5 to also harden the
`localStorage` calls against a similar class of failure (storage disabled/blocked), since the same
"fail gracefully, don't crash" principle applied there too.

---

## Exchange 5

| | |
| --- | --- |
| Phase | review |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5, run as a separate read-only sub-agent |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | site/index.html, site/css/style.css, site/js/i18n.js, site/lang/*.json; report.md §2.2 NFR-03 (accessibility), NFR-05 (security), NFR-07 (maintainability) |

### Prompt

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

### Response

```text
[... the reviewing sub-agent returned 5 findings, summarized in report.md section 8.3:
(1) add rel="noopener noreferrer" to both target="_blank" external links - low severity, hardening;
(2) wrap localStorage calls in try/catch so a browser with storage disabled doesn't break the
language switch - low severity, robustness;
(3) mark the non-translatable "Amal" wordmark with a data-i18n-skip attribute to document that it's
intentionally excluded from the data-i18n convention - informational, documentation;
(4) use the standard aria-pressed ARIA state on the toggle-style language buttons instead of the
invented aria-current="true"/"false" convention - medium severity, accessibility/standards
correctness;
(5) replace the whole static site with a React/Vite build "for better long-term maintainability" -
informational suggestion, no severity given.]
```

### My evaluation

I verified each finding myself rather than applying them blindly: findings 1 and 3 were already
present in the first generated output (checked by reading the actual committed `index.html`), so I
recorded them as already-satisfied/accepted rather than re-doing work. Finding 2 (localStorage
try/catch) and finding 4 (aria-pressed) were real, applicable, and I made both changes myself,
verifying finding 4's fix with a Playwright check that `aria-pressed` toggles correctly between the
three buttons. Finding 5 (React/Vite rewrite) I rejected outright — reasoning is in report.md §8.3
row 5: the brief explicitly allows plain HTML/CSS/JS, a build step adds InfinityFree deployment
risk, and the site has no state complexity that would benefit from a framework.

---

## Exchange 6

| | |
| --- | --- |
| Phase | refactoring |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | The accepted/corrected findings from Exchange 5 (findings 2 and 4), the current contents of site/js/i18n.js and site/css/style.css |

### Prompt

```text
Apply review findings 2 and 4 from the agentic review: wrap every localStorage.getItem/setItem
call in i18n.js in try/catch so a storage failure only means the language choice isn't persisted
(never a broken page), and switch the language-button active-state attribute from
aria-current="true"/"false" to the standard aria-pressed, updating both i18n.js and the matching
CSS selector in style.css. Then re-run the Playwright check to confirm aria-pressed toggles
correctly and that the page still works when localStorage throws.
```

### Response

```text
[... the assistant added safeGetStoredLang()/safeSetStoredLang() helper functions wrapping
localStorage.getItem/setItem in try/catch (logging a console.warn on failure instead of throwing),
replaced setActiveButton()'s aria-current attribute with aria-pressed, updated the CSS selector
from [aria-current="true"] to [aria-pressed="true"], and re-ran the Playwright check: aria-pressed
toggled correctly (true on the clicked button, false on the others), and clicking a language button
after forcibly breaking window.localStorage still switched the page language with zero console
errors.]
```

### My evaluation

Both fixes were small, mechanical, and directly traceable to the review's findings 2 and 4. I
re-read the diff before accepting it (confirmed no other behaviour changed) and the Playwright
re-check gave direct evidence the fix worked rather than just trusting the code looked right.

## Exchange 7

| | |
| --- | --- |
| Phase | implementation |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5 |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | A real manual-test finding (§7.4): a classmate said the deployed site felt too sparse in content. I decided to add a new "Projects" section and supplied the assistant with the actual source material: a link to my own game "The Language of Woes" on itch.io (a submission to Dungeon Game Jam SU 2026) plus its two screenshots, and several of my own art/sketch images, telling it which to use as a banner, which were background-removed decorative PNGs, and asking it to crop or avoid any image that showed an inappropriate hand gesture. |

### Prompt

My actual messages to the assistant, verbatim and in order (I wrote them in Russian; the two game
screenshots and seven art images were attached to the second and third message):

```text
я могу добавить информацию о своих работах в геймдеве и творчестве

https://itch.io/jam/dungeon-game-jam-su-2026/rate/5523252 Ссылка на игру сделанную недавно на геймджеме, первые два скрина относятся к игре, подтверди и я отправлю свои работы(арты)

1. тот там где девушка с пальцем у носа, можно как баннер взять
2. Пнгшки без фона, можешь использовать в целом для оформления сайта
3. остальное можно как хочешь закинуть, постарайся сделать так чтобы рисунок где парнеь показывает средний палец, был поставлен так чтобы не было видно среднего пальца
```

### Response

```text
[... the assistant resized and compressed the supplied images into site/img/ (two game
screenshots as JPEG, the art banner as JPEG, two doodles as transparent PNG), added a new
<section id="projects"> with a game project-card and an art project-card plus two
aria-hidden="true" decorative doodle images, added nav.projects and a full projects.* key group
to lang/kk.json, lang/ru.json and lang/en.json, added data-i18n-alt support to i18n.js so
meaningful <img> alt text also switches per language, updated style.css for the new gallery/
banner/doodle layout, and deliberately left out the four phone-photographed sketchbook pages
(which included personal handwritten captions and one image with an ambiguous hand gesture)
rather than risk cropping that one incorrectly. Re-ran vnu.jar (HTML: no errors) and axe-core
(0 violations, 39 passing rules in each of kk/ru/en, up from 36 before the images existed).]
```

### My evaluation

I agreed with not including the four sketchbook photos: that was a judgment call about what's
appropriate for a graded academic deliverable, not something I had asked for explicitly, but it
was the safer reading of "if in doubt, leave out the risky one" that I'd asked for, and I reviewed
the resulting banner and project cards myself before accepting them. The new `data-i18n-alt`
convention is a reasonable, minimal extension of the existing `data-i18n` pattern rather than a
separate ad-hoc mechanism, which keeps `i18n.js` maintainable (NFR-07).

## Exchange 8

| | |
| --- | --- |
| Phase | implementation |
| Tool and model | Claude Code (Agent SDK session), claude-sonnet-5, then claude-opus-5-5 after a model switch |
| Date | 2026-12-11 |
| Context given (files, requirements, constraints) | My review of the Exchange 7 result: the banner did not read as a banner, the two transparent doodles were too small to notice, and the rest of my sketches were not shown as a gallery. Over several short rounds I checked screenshots and gave corrections, and in the end I supplied my own two crops of the sketchbook pages that I wanted in the gallery. |

### Prompt

My actual messages to the assistant in this round, verbatim and in order (screenshots and my two
image crops were attached where they are mentioned):

```text
Ты плохо справился со своей работой, изображение с девушкой должно было быть баннером а не просто валятся на сайте, потом эти пнгшки без фона ты должен был как то красиво поставить на сайте чисто для оформления, остальные изображения тоже должны раставленны быть в красивую галерею, а не как ты набросал

ажхвзхы ты интелект, что мне препод скажет когда увидит средний палец? откати до прошлой версии. Потом я не вижу те пнгшки, и тем более банера с девушкой

делай

это выглядит странно, либо убирай либо перефофрмляй

убери его

пусть последние три изображения будут не подряд идти а как в галерее

там же ничего не видно, зачем ты обрезал так????? хотя бы вот такой фрагмент
```

### Response

```text
[... the assistant moved the banner out of the art card and showed it uncropped at full width at
the top of the Projects section; re-cut both doodle PNGs from the original files to the bounding
box of the drawing (the "wave" doodle had been only 28x39 px inside a 160x113 canvas, which is why
it was invisible); placed one doodle next to the hero text and one next to the contact text; and
built a three-image sketch gallery as a mosaic (one tall tile on the left, two stacked on the
right) whose column and row sizes follow the sketches' own proportions, with each tile linking to
the full image. Per-language alt text was added for every new image. vnu.jar: HTML clean, CSS only
the two known false positives; axe-core: 0 violations in KK/RU/EN.]
```

### My evaluation

The first attempt in this round was wrong in a way that mattered: the assistant mixed up two of my
drawings and used the one with a middle-finger gesture as the banner. I caught it from the preview
screenshot, and because nothing had been pushed yet it undid those two local commits, so the image
never reached GitHub or the hosting. After that I asked for a screenshot before every commit and
corrected the result several times: I had it remove the doodle from the hero because it looked
odd on mobile, and I replaced its over-tight sketch crops with fragments I chose myself, since its
crops left almost nothing of the drawings visible. The final layout is what I approved from the
screenshots. The lesson for me is that I need to check images myself, not trust the description of
which file is which.
