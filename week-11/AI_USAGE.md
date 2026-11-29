# AI Usage Disclosure — Week 11

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude (claude.ai chat) | Claude Sonnet 5.5 | the feature: mock adapter, explain.ts, the button (Task 3) | `app/src/booking.ts`, `explain.ts`, `App.tsx`, `App.css`, `availabilityReason.test.ts`, `explain.test.ts` (modified by me: `test.each` → one test per case), `app/README.md` (one line corrected) — every file decided in §4.2 |
| Claude (claude.ai chat) | Claude Sonnet 5.5 | the three prompts compared (Task 4) | none — a fresh chat per prompt |
| Claude (claude.ai chat, a fresh chat) | Claude Opus 5.5 | read-only agentic review (Task 6) | none — "Do not edit files" (two chats: the first got an empty diff, §7.1) |
| Claude (a separate chat that guided the whole lab) | Claude Opus 5.5 | the two fixes (Task 7): the V1 test and the change to `validateOutput`, and `app/.gitignore`; also the E1–E9 tests, `SYSTEM_INSTRUCTION`, the temporary review probe, checking the builder's files, and drafts of lab-report.md §1–§10 | `app/src/explain.ts`, `app/src/explain.test.ts`, `app/.gitignore`, `lab-report.md` |

**Every file the assistant changed in Task 3 was reviewed by me before I accepted it (§4.2):** yes
The decisions in §4.2 were proposed by Claude Opus 5.5 after it read and ran the builder's files; I applied them and ran the suite myself.
<!-- Name anything you accepted without reading. -->

**No API key, token or provider call is anywhere in `app/src/`:** yes

**The review in Task 6 ran in a mode where the assistant could not edit, and `git status` showed no
change afterwards:** yes
A claude.ai chat with attached files; `git status` showed only `app/node_modules/` as untracked.
<!-- If it edited anything, say what and how you undid it. -->

**I labelled every finding in §7.3 after verifying it myself:** yes
I ran the review probe myself (V1–V4 `accepted=true`, the timeout warning) and checked V5–V8 in the files; the wording of the labels was drafted by Claude Opus 5.5 from my run.

**I used another assistant as well (to explain an error, to draft text in lab-report.md, …):** yes
Claude Opus 5.5, in a separate chat: it explained the README, prepared the messages for the builder and the reviewer, checked the builder's code, wrote the E1–E9 tests, the two fixes and the review probe, and drafted lab-report.md §1–§10, including the reflection in §10.
<!-- If "yes": which one, the exact model, and for which section. -->

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes

**I can explain how explainAvailability handles a timeout and a contradicting answer, without the
assistant:** yes

**Anything I accepted from the AI without fully understanding it:**
Nothing

Signed: Amal Osmanov
Date: 2026-11-29
