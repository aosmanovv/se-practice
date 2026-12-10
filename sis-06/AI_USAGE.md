# AI Usage Disclosure — SIS #06

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude (Claude Code / Agent SDK session) | claude-sonnet-5 | code-based implementation (Task 2) | code/validate.py, code/logic.py, code/output.py, code/main.py, code/README.md |
| Claude (separate read-only sub-agent) | claude-sonnet-5 | read-only code review (Task 5) | none — "do not modify files" |
| Claude (same session) | claude-sonnet-5 | report drafting, security assessment, low-code spreadsheet formulas | report.md, lowcode/TaskPilot-lowcode.xlsx (formulas), lowcode/README.md |

**The low-code platform's built-in AI:** not used.

**The code review ran in a mode where the assistant could not modify files, and `git status`
showed no change afterwards:** yes

**Every finding in report.md §6.2 was labelled after I opened the file or ran the case myself:** yes

**The eight test cases in report.md §5 were written before I built either version:** yes

**No simulated or mocked result is counted as PASS:** yes

**I tested only my own application, on my own machine or my own free account:** yes

**The acceptance criteria, the labels, the verdicts, the threat model, the selection, the decision
and the reflection are my own judgement, written by me:** yes

**Every output in report.md was pasted from a real run, unedited:** yes

**No real credentials, payment details, student records or personal data are anywhere in `sis-06/`:** yes

**Anything I accepted from the AI without fully understanding it:**
Nothing was accepted without understanding — every confirmed finding and every fix was
reproduced independently (direct Python calls or a real CLI run) before being written into
report.md, and finding 2 from the review was explicitly rejected as unsupported after testing
showed it was not actually exploitable.

Signed: Osmanov Amal
Date: 2026-12-10
