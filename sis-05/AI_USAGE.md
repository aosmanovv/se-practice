# AI Usage Disclosure — SIS #05

Required by the course academic policy (Generative AI use level **D — AI-integrated**).
You are responsible for the accuracy, testing and integrity of everything you submit,
including anything an AI tool produced.

| Tool | Exact model / plan | Used for | Which files it touched |
| --- | --- | --- | --- |
| Claude, a separate read-only sub-agent (no file-editing tools) started from the session below | Claude Opus 5.5 (`claude-opus-5-5`) | read-only risk review (Task 4) | none — "do not modify files"; SHA-256 of all ten files matched before and after (`evidence/review-checksums-*.txt`) |
| Claude, an agent session in the Claude app (shell, file tools, computer use in GitHub Desktop) | Claude Opus 5.5 (`claude-opus-5-5`) | ran every command and pasted its output; wrote `project/AGENTS.md`; wrote the `test_R1_*` / `test_R2_*` tests and the two fixes; checked the nine findings I chose and ran their commands; wrote the report text in English from my decisions (given in Russian); filled `AI_USAGE.md` and `submission.yml`; commits made in GitHub Desktop at my instruction; I chose and approved every change | `project/AGENTS.md`, `project/expenses/ledger.py`, `project/expenses/cli.py`, `project/tests/test_ledger.py`, `project/tests/test_cli.py`, `report.md`, `AI_USAGE.md`, `submission.yml`, everything in `evidence/` |

**The risk review ran in a mode where the assistant could not modify files, and `git status` showed
no change afterwards:** yes
The sub-agent had no Edit or Write tools and worked on a copy of `project/`; the checksums of all ten files matched afterwards.

**Every finding in report.md §5.2 was labelled after I opened the file or ran the command myself:** yes
The commands were run by the assistant on a scratch ledger (`evidence/finding-checks.txt`); I read their output and chose each label myself.

**Every change to `project/` was reviewed by me as a diff before I accepted it:** yes
The R1 and R2 diffs were shown to me in the chat, and I approved them, before they were committed.

**`AGENTS.md`: the assistant loaded it by itself / I pasted it / I did not use it with an assistant:**
Neither: it was written in the same session, so its text was already in that conversation. The read-only review ran before it existed.

**The weaknesses, the labels, the scores, the decisions and the reflection are my own judgement,
written by me:** yes
The judgements are mine (given in Russian); the assistant translated them into the English in report.md.

**Every output in report.md was pasted from a real run, unedited:** yes
All runs were made in the assistant's Linux workspace (Python 3.13.18), not on my computer (report §8.3).

**No real credentials, confidential data or personal data are anywhere in `sis-05/`:** yes

**Anything I accepted from the AI without fully understanding it:**
nothing

Signed: Osmanov Amal
Date: 2026-12-06
