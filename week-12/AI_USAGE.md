# AI Usage Disclosure — Week 12

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude (agent session in the Claude app, with a shell and file tools) | Claude Opus 5.5 | the code-based build, with the deck's implementation prompt (Task 3) | `app/src/booking.ts`, `bookings.ts`, `validation.ts`, `message.ts`, `App.tsx`, `App.css`, `contract.test.ts`, `app/README.md` — all decided in §4.4 |
| none (LibreOffice Calc has no built-in AI) — the same Claude session wrote the workbook through `lowcode/build/build_sheet.py` | Claude Opus 5.5 | the low-code build (Task 4): cells, formulas, the Tests sheet, the per-case runs and the screenshots | everything in `lowcode/`, `evidence/lowcode-*.png` |
| Claude (the same session) | Claude Opus 5.5 | the comparison, with the deck's comparison prompt (Part 8) | none — answered in the session;|

**Every file the assistant changed in Task 3 was reviewed by me before I accepted it (§4.4):** yes
<!-- Name anything you accepted without reading. -->

**The contract and T1–T8's expected results were committed before either build:** yes
Commit `f8261f4` (contract) comes before `51e722f` (code build) and `3ee1c73` (low-code build).

**No booking rule was changed to make one build pass:** yes
The only rule change is `past_time` from `start < now` to `start <= now`, which is README §3.3 rule 2; it was made before any T-case ran.

**No simulated, mocked or hand-typed result is counted as a PASS in §6:** yes
Code results come from the running page (Chrome) and Vitest; low-code results are LibreOffice Calc's own recalculation. How the low-code inputs were set (by a script, one copy per case) is labelled in §5.4.

**I tested only my own builds and my own account in §8:** yes
Only the local dev server and the local .ods file; no third-party service was scanned.

**I labelled every claim in §9.3 after checking it myself:** yes

**I used another assistant as well (to explain an error, to draft text in lab-report.md, …):** no
One assistant only
<!-- If "yes": which one, the exact model, and for which section. -->

**Every terminal output in lab-report.md was pasted from a real run, unedited:** yes
Vitest, `npm audit`, the Playwright run of T1–T7 and the LibreOffice read-back are pasted as they came out.

**Anything I accepted from the AI without fully understanding it:**
nothing
<!-- Name the file and the part. An honest entry here costs far less than a blank one that turns out to be untrue. -->

Signed: Osmanov Amal
Date: 2026-12-06
    