# AI Usage Disclosure — TSIS #01

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced. Every claim on your website is yours.

| Tool / platform | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude Code (Agent SDK session) | claude-sonnet-5 | first version (Task 4) | site/index.html, site/css/style.css, site/js/i18n.js, site/lang/kk.json, site/lang/ru.json, site/lang/en.json |
| Claude Code (Agent SDK session, read-only sub-agent) | claude-sonnet-5 | agentic review (Task 7) | reviewed the same site/ files listed above; produced no edits itself |
| Claude Code (Agent SDK session) | claude-sonnet-5 | translations (Task 5) | site/lang/kk.json, site/lang/ru.json, site/lang/en.json (I reviewed every string myself before committing, §6.2) |
| Claude Code (Agent SDK session) | claude-sonnet-5 | report drafting, design diagrams, wireframes, testing scripts | report.md, design/use-case.mmd, design/component.mmd, design/wireframe-desktop.png, design/wireframe-mobile.png |
| Claude Code (Agent SDK session) | claude-sonnet-5, then claude-opus-5-5 (model switched mid-session) | Projects section after the user test (§7.4): resizing and cropping my own images, the banner, the sketch gallery, the decorative doodle, per-language alt text (`data-i18n-alt`) | site/index.html, site/css/style.css, site/js/i18n.js, site/lang/*.json, site/img/* |
| Claude Code (Agent SDK session) | claude-opus-5-5 | uploading `site/` to InfinityFree through the File Manager in the desktop app's browser (I logged in myself), checking the live site, re-taking the evidence screenshots | the deployed copy of site/, evidence/*.png, report.md §9 |

**I used only free plans and free tokens; I bought no subscription, host or domain:** yes

**Every fact about me on the website is true, and I checked every sentence the AI wrote about me:** yes

**No student ID, home address, phone number, grades or documents are published:** yes

**I have permission for every photo or detail about another person on the site:** yes (no other person is depicted or named on the site)

**I reviewed every translation myself; automated translation only assisted:** yes

**Every important finding of the agentic review was verified by me before I acted on it:** yes

**The requirements, the privacy decisions, the design decisions, the test verdicts, the review
decisions and the reflection are my own judgement, written by me:** yes (the reflection in report.md
§10 is written directly by the student, without assistant involvement, as the brief requires)

**Every prompt and response in ai-evidence.md is pasted unedited, and every test result in report.md
was observed:** partly. Every test result in report.md was observed. In ai-evidence.md the prompts
of exchanges 7 and 8 are my messages copied verbatim, but the responses in all exchanges are
condensed summaries, not the full text (the full agent transcripts were not exported); the note at
the top of ai-evidence.md says so.

**No credentials of any kind (hosting, e-mail, platform, test accounts) are anywhere in `tsis-01/`:** yes

**Anything I accepted from the AI without fully understanding it:**
<!-- Name the file and the part. You will be asked to explain your code at the defence. -->
None. Every part of `site/` — the semantic HTML structure, the `data-i18n` convention, the
`fetch`-based language loader with its try/catch error handling, and the CSS responsive rules — was
read and understood before being committed, since I will need to explain it unprompted at the
defence.

Signed: Osmanov Amal
Date: 2026-12-11
