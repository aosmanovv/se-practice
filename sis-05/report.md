# SIS #05 — Report

**Name:** Osmanov Amal
**Group:** <!-- TODO -->
**Date:** 2026-12-06

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup and the project

| | |
| --- | --- |
| Project (name, and what it does in one line) | Pocket Ledger: a command-line expense tracker that adds, lists, filters, summarises and removes expenses kept in a local JSON file |
| Language and stack | Python 3 (3.10+), standard library only: `argparse`, `json`, `datetime`, `unittest` |
| Where it comes from (my own / Smart Campus / other: say what) | my own |
| Baseline commit — the project brought in unchanged (§3 of the README) | `d43204e` (`sis-05: baseline project, unchanged`) |
| Assistant (tool) | Claude, an agent session in the Claude app (shell, file tools, GitHub Desktop through computer use); the read-only review by a separate Claude sub-agent with no file-editing tools |
| Exact model (with its version, or `not displayed`) | Claude Opus 5.5 (`claude-opus-5-5`), for the session and the review sub-agent |
| Where I ran the commands (my computer / Codespace / Bolt terminal / …) | the assistant's Linux workspace (Python 3.13.18), on a copy of `sis-05/project/` from my computer |

---

## 2. Task 1 — baseline and context

### 2.1 Repository map

Real paths in `project/`.

| Part | Where (paths) and what it does |
| --- | --- |
| Entry points | `expenses/__main__.py` (`python -m expenses`) calls `main()` in `expenses/cli.py` |
| Modules | `expenses/cli.py`: argparse, the commands `add` / `list` / `summary` / `remove`, table / csv / json output; `expenses/ledger.py`: pure logic (`make_expense`, `total`, `by_category`, `in_month`, `remove`); `expenses/storage.py`: JSON file read / write (`load_expenses`, `save_expenses`), `next_id`, the file from `LEDGER_FILE` or `./expenses.json` |
| Dependencies (and where they are declared) | none outside the standard library; `README.md` line 6 says "Python 3.10+, standard library only"; no `requirements.txt` or `pyproject.toml` |
| Tests | `tests/test_ledger.py` (6 tests on `ledger.py`), `tests/test_storage.py` (3 tests on `storage.py`, using `tempfile`); no test for `cli.py` |
| Build / run scripts | none; run with `python -m expenses <command>` (README "Usage"), test with `python -m unittest discover -s tests -v` (README "Tests") |

### 2.2 Commands

At least three. **Kind:** `test`, `lint`, `type`, `build` or `run`. **Exists:** `yes` / `no`.
**Result:** `pass`, `fail`, `missing` or `not run` (say why in the note).

| Command | Kind | Exists | Result | Note |
| --- | --- | --- | --- | --- |
| `python -m unittest discover -s tests -v` | test | yes | pass | 9 tests, `OK` (output in 2.3) |
| `python -m expenses add 1500 food --note "lunch" --date 2026-12-01`, then `list`, `list --month 2026-12 --format csv`, `summary`, `summary --format json`, `remove 3` (the README's commands, with `LEDGER_FILE` on a scratch file) | run | yes | pass | every command printed what the README describes; `remove 3` printed `Removed #3` although there was no #3 (`evidence/baseline-run.txt`) |
| `python -m compileall -q expenses tests` | build | yes | pass | exit 0; Python has no build step, this only checks that every file compiles |
| a linter (`ruff`, `flake8`, `pylint`) | lint | no | missing | none is configured in the project and none is declared |
| `python -m mypy expenses` | type | no | missing | not configured or declared in the project; for information only, mypy from the assistant's workspace printed `Success: no issues found in 5 source files` |

### 2.3 Baseline output

The **real** output of the baseline test run (or of running the program, if there were no tests):

```text
$ python -m unittest discover -s tests -v
test_by_category (test_ledger.LedgerTest.test_by_category) ... ok
test_in_month (test_ledger.LedgerTest.test_in_month) ... ok
test_make_expense_gets_next_id_and_normalises_category (test_ledger.LedgerTest.test_make_expense_gets_next_id_and_normalises_category) ... ok
test_remove (test_ledger.LedgerTest.test_remove) ... ok
test_total (test_ledger.LedgerTest.test_total) ... ok
test_total_empty (test_ledger.LedgerTest.test_total_empty) ... ok
test_missing_file_is_empty_list (test_storage.StorageTest.test_missing_file_is_empty_list) ... ok
test_next_id (test_storage.StorageTest.test_next_id) ... ok
test_save_then_load (test_storage.StorageTest.test_save_then_load) ... ok

----------------------------------------------------------------------
Ran 9 tests in 0.001s

OK
exit=0
```

### 2.4 Weaknesses and missing checks

At least three. **Evidence:** a file and line, or a command and its output. **Kind:** `fact` (you saw
it) or `assumption` (not yet shown).

| # | Weakness or missing check | Evidence | Kind |
| --- | --- | --- | --- |
| 1 | | | |
| 2 | | | |
| 3 | | | |

### 2.5 Acceptance criteria

Three to five things that must still be true after every change, and how you check each one.

| ID | Must remain true | How I check it (a test, a command, a step) |
| --- | --- | --- |
| AC1 | | |
| AC2 | | |
| AC3 | | |

---

## 3. Task 2 — agent instructions

### 3.1 The file and how the assistant reads it

| | |
| --- | --- |
| File (`project/AGENTS.md` or `project/CLAUDE.md`) | `project/AGENTS.md` |
| Created or improved? | created (the project had none: finding 8 in 5.2) |
| Does the assistant load it by itself? (`yes` / `no, I pasted it` / `not sure, I pasted it`) | no: Claude does not load `AGENTS.md` by itself. It was written in the same session, so its text was in that conversation for the mitigations; the read-only review (Task 4) ran before it existed |

### 3.2 What it covers

Where each topic is in the file (the heading, or the line).

| Topic | Where in the file |
| --- | --- |
| Purpose | `## Purpose` |
| Architecture | `## Architecture` (a table of the files) |
| Setup | `## Setup` |
| Safe commands | `## Safe commands` (test, build check, run, and the scratch `LEDGER_FILE`) |
| Coding conventions | `## Coding conventions` |
| Test expectations | `## Test expectations` |
| Forbidden actions | `## Forbidden actions` (items 1-4: secrets, production deploys, destructive commands, unreviewed dependency changes) |

---

## 4. Task 3 — a focused pattern decision

### 4.1 The maintainability problem

<!-- One problem: the file and lines, and why it makes the code harder to change. Write below this line -->

### 4.2 The pattern I evaluated

<!-- Strategy, Adapter, or another you can name; what it would change for this problem. Write below this line -->

### 4.3 My decision, before and after

**Decision:** applied / not warranted

<!-- Why, and the structure before and after (functions, modules, or a diagram in a code block). Write below this line -->

### 4.4 The acceptance criteria still hold

The real output of the same checks, run after the decision:

```text
(paste here)
```

---

## 5. Task 4 — read-only AI risk review

### 5.1 The review

How you made sure the assistant could not modify files, and what it was given:

<!-- Write below this line -->
The review ran in a separate Claude sub-agent of the "Explore" type, which has no file-editing tools (no Edit or Write). It was given only a copy of `project/` at the baseline `d43204e` and the prompt below, with one line in front of it saying where the copy was. Before and after the review I took SHA-256 checksums of all ten files: all ten matched (`evidence/review-checksums-before.txt`, `evidence/review-checksums-after.txt`), so nothing was modified. The sub-agent ran in-memory Python calls only, and said so.

What you sent, exactly:

```text
The project is in /home/claude/review/project.

This is Pocket Ledger, a small Python command-line expense tracker that keeps expenses in a local JSON file (standard library only).
Please review it and list possible risks in these categories: correctness, maintainability, security, dependency and agent operations.
Do not modify, create or delete any files: only read them.
Do not invent test results: if you did not run something, say "not run".
For each risk, give the file and the line, and say how I could check it myself.
```

The answer, pasted unedited:

```text
I found about 25 risks. The most serious are that a crash during a save can wipe the ledger, the `csv` output is not escaped, and the tool can never return a failure exit code. I didn't change, create or delete any files.

**What I ran:**
- **Unit tests: not run.** They create temporary folders, and you asked for read-only.
- **The CLI (`python -m expenses ...`): not run.** `add` and `remove` write to `expenses.json`.
- **In-memory checks: run.** I called the pure functions in `ledger.py` and `storage.next_id` directly with `python3 -B`, which writes nothing to disk. Python was 3.13.18. Results marked "(checked)" come from that run. Everything else comes from reading the code.

All paths are under `/home/claude/review/project/`.

## Correctness

1. **`expenses/ledger.py:9`: amounts aren't checked.** `float(amount)` accepts `nan`, `inf`, `1e400` (becomes infinity) and negative values (checked). NaN and infinity are saved as `NaN`/`Infinity`, which isn't valid JSON, so tools like `jq` reject the file. `12,50` fails with a raw `ValueError` traceback (checked).
   - *Check:* `LEDGER_FILE=/tmp/t.json python -m expenses add nan food`, then `jq . /tmp/t.json`.
2. **`expenses/ledger.py:16`, `:22` and `expenses/cli.py:34`: money is stored as floating-point numbers.** Rounding errors pile up. `by_category` of 0.1 + 0.2 gives `0.30000000000000004` (checked), and `summary --format json` prints that raw value. The table and csv outputs hide it by rounding to 2 decimals.
   - *Check:* add 0.1 and 0.2 in one category, then run `summary --format json`.
3. **`expenses/ledger.py:8`: dates aren't checked.** `--date banana` is stored as-is (checked). Dates like `12/01/2026` or `2026-12-1` are never matched by `--month`.
   - *Check:* `add 1 x --date banana`, then `list --month 2026-12`.
4. **`expenses/ledger.py:28`: the month filter is a plain text-prefix match.** `--month 2026-1` matches October, November and December (checked). `--month 2` matches everything from the 2000s.
   - *Check:* `list --month 2026-1` against a ledger with an October entry.
5. **`expenses/storage.py:28`: IDs get reused.** The next ID is the highest ID plus one, so deleting the newest entry hands its ID to the next one added (checked). Old notes or scripts that refer to `#N` then point at a different expense.
   - *Check:* add, remove that ID, add again, and compare the IDs.
6. **`expenses/cli.py:76-78`: removing a missing ID still reports success.** It rewrites the file and prints `Removed #99` (the filtering behaviour is checked; the message comes from reading the code).
   - *Check:* `remove 99999`.
7. **`expenses/cli.py:20`, `:36`, `:51`, `:55` and `expenses/__main__.py:4`: the exit code is always 0 on handled errors.** An unknown `--format` prints a message and still exits 0. `main()` never returns a status code, and `__main__` doesn't pass one to `sys.exit`.
   - *Check:* `python -m expenses list --format xml; echo $?`.
8. **`expenses/cli.py:61` and `expenses/storage.py:16`: the file is loaded before the command is checked, and its contents aren't validated.** A corrupt file crashes even plain `python -m expenses`, which should just print help. A file holding a dict, or entries missing keys, raises `KeyError`/`TypeError`.
   - *Check:* write `{` into a test ledger, then run with no arguments.
9. **`expenses/ledger.py:10`: an all-spaces category becomes `""`** (checked). Categories longer than 12 characters also break the table columns (`expenses/cli.py:11`, `:27`).
   - *Check:* `add 1 "   "`, then run `summary`.
10. **`expenses/storage.py:8`: the default file is relative to the current folder.** Running the tool from a different folder silently starts an empty ledger.
    - *Check:* run `list` from two different folders.

## Maintainability

11. **`expenses/ledger.py:5`: `ledger` imports from `storage` inside a function.** ID allocation is ledger logic but lives in `storage.next_id`, and the function-level import hides a near-circular dependency.
    - *Check:* `grep -n import expenses/*.py`.
12. **`expenses/cli.py:7-36`: the format handling is written out twice.** There's no `choices=` on `--format`, so a new format has to be added in four places.
13. **`tests/`: no tests for `cli.py`.** There are also none for invalid amounts or dates, the `LEDGER_FILE` setting, missing IDs on `remove`, or a corrupt file. Coverage: not run.
    - *Check:* `grep -rn cli tests/` returns nothing.
14. **`expenses/cli.py:40`: help shows the wrong command name.** `prog="ledger"`, but the tool is run as `python -m expenses`.
15. **`expenses/storage.py:22`: the file has no format version.** Changing the schema later has no migration path.
16. **The folder is not a git repository** (`git rev-parse` failed). There is no history to review or undo changes.

## Security and data integrity

17. **`expenses/storage.py:21-22`: saves are not atomic and not locked.** Opening with `"w"` empties the file before writing, so Ctrl-C, a crash or a full disk mid-save can leave it empty or half-written. Two commands running at the same time can lose an update. There's no backup.
    - *Check:* read the code. Reproducing it needs an interrupted write.
18. **`expenses/cli.py:16`, `:32`: the csv output isn't escaped.** Commas, quotes or newlines in a note or category break the columns. A note like `=HYPERLINK(...)` runs as a formula when the csv is opened in a spreadsheet (CSV injection). The `csv` module would fix both.
    - *Check:* `add 1 food --note 'a,b'`, then `list --format csv`.
19. **`expenses/storage.py:21`: the file gets default permissions.** Usually that's 0644, so other local users can read your financial data.
    - *Check:* `ls -l expenses.json` after an `add`.
20. **`expenses/storage.py:8`, `:21`: writes go wherever `LEDGER_FILE` or `./expenses.json` points, and symlinks are followed.** If `expenses.json` in the current folder is a symlink, the save overwrites whatever it targets, as long as that file parses as JSON.
    - *Check:* read the code; there's no `os.path.realpath` or symlink check.
21. **`expenses/cli.py:11`: notes print to the terminal unfiltered.** An edited JSON file could put terminal escape codes into a note. Low risk.

## Dependencies

22. **No packaging metadata (`pyproject.toml`).** README line 6 says Python 3.10+, but nothing enforces it, and nothing I saw needs 3.10 specifically. I only checked on 3.13. Using only the standard library keeps supply-chain risk low.
23. **No CI configuration**, so the tests aren't run automatically on any change.
24. **The non-standard `NaN`/`Infinity` values from risk 1** make the data file unreadable to strict JSON tools.

## Agent operations

25. **Trying the CLI changes real data.** An agent (or you) running `add`/`remove` from the project root changes the real `./expenses.json`, or whatever an inherited `LEDGER_FILE` points to. That file is ignored by git (`.gitignore:2`), so the change won't show in any diff. Always set `LEDGER_FILE` to a scratch path when testing.
26. **`remove` can't be undone** (`expenses/cli.py:76-78`). There's no confirmation, dry-run or backup, and it reports success even for a missing ID. Combined with the always-0 exit code, an automated script can't tell that anything went wrong.
27. **There's no `CLAUDE.md`/`AGENTS.md` file** to warn agents about the real-data file or the test command. Running the README test command creates `__pycache__/` (ignored by git) and temporary folders.
28. **The tests themselves are low-risk.** `tests/test_storage.py` uses `tempfile.TemporaryDirectory`, and `tests/test_ledger.py` only works in memory. Neither touches `expenses.json`. To run them safely: `python -B -m unittest discover -s tests -v` (not run).
```

### 5.2 The findings, investigated

At least **five**, across at least **three** categories: `correctness`, `maintainability`, `security`,
`dependency`, `agent operations`. **Label:** `confirmed`, `plausible` or `unsupported`.

| # | Finding (short) | Category | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | `remove` of an ID that does not exist reports success (AI #6) | correctness | `python -m expenses remove 99999` on a scratch ledger | confirmed | printed `Removed #99999`, exit code 0 (`evidence/finding-checks.txt`) |
| 2 | the amount is not validated: `nan` is accepted and saved (AI #1) | correctness | `add nan food`, then read the file and parse it with a strict JSON parser | confirmed | `Added #1: nan food`; the file holds `"amount": NaN`; the strict parser fails with `non-standard constant NaN` |
| 3 | `--month` is a text-prefix match (AI #4) | correctness | `add 100 food --date 2026-10-05`, then `list --month 2026-1` | confirmed | the list showed both `2026-12-06` and `2026-10-05` |
| 4 | csv output is not escaped (AI #18) | security | `add 1 food --note "a,b"`, then `list --format csv` | confirmed | the row came out as `3,2026-12-06,1.00,food,a,b`: 6 columns instead of 5. The CSV-injection part (`=HYPERLINK`) is only plausible: the file was not opened in a spreadsheet |
| 5 | errors still exit with code 0 (AI #7) | correctness | `list --format xml`, then the exit code | confirmed | printed `Unknown format: xml`, exit code 0 |
| 6 | the save is not atomic (AI #17) | security | opened `expenses/storage.py` lines 19-22 | plausible | line 21 opens the file with `"w"`, which empties it before writing; an interrupted write and lost data were not reproduced |
| 7 | `ledger.py` imports `storage` inside a function (AI #11) | maintainability | opened `expenses/ledger.py` line 5 | confirmed | `from expenses.storage import next_id` inside `make_expense` |
| 8 | the project has no `AGENTS.md` / `CLAUDE.md` (AI #27) | agent operations | listed `project/` at the baseline | confirmed | `ls AGENTS.md CLAUDE.md`: no such files |
| 9 | "the folder is not a git repository" (AI #16) | maintainability | checked the real `se-practice` folder | unsupported | `se-practice` has a `.git` folder and the baseline commit `d43204e`; the assistant only saw a copy without history |

---

## 6. Task 5 — risk register

### 6.1 The register

At least five risks, at least two `confirmed`. **Component:** a path in `project/`, or
`missing: <check>`. **Score = L × I.**

| ID | Category | Cause → event → consequence | Component | Evidence | Status | L | I | Score | Mitigation | Owner | Verification plan |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| R1 | | | | | | | | | | | |
| R2 | | | | | | | | | | | |
| R3 | | | | | | | | | | | |
| R4 | | | | | | | | | | | |
| R5 | | | | | | | | | | | |

### 6.2 The top two for action

Two confirmed risks, highest score first, each with the evidence that justifies its score.

1. **R?** —
2. **R?** —

---

## 7. Task 6 — agent-readiness audit

### 7.1 The rows

`yes` or `no`, and the evidence (README §10).

| Row | What | yes / no | Evidence |
| --- | --- | --- | --- |
| 1a | Tests, one command | | |
| 1b | Lint or type check | | |
| 1c | Build or run from a clean copy | | |
| 1d | Pinned dependencies | | |
| 2a | README accurate | | |
| 2b | Reproducible setup | | |
| 2c | `AGENTS.md` with safe commands and forbidden actions | | |
| 3a | CI | | |
| 3b | Logging an agent can read | | |
| 3c | Security safeguards | | |
| 3d | Review gate before merge | | |

### 7.2 The level and the missing evidence

**Level:** (0, 1, 2 or 3 — by the 80% rule)

**Missing evidence for the next level:**

<!-- Name the rows and what would have to exist. -->
-

---

## 8. Task 7 — two mitigations and verification

### 8.1 The first mitigation

**Risk:** R?

**What I changed, and what I rejected from the assistant's proposal:**

The test that fails before the fix (or why a test is not feasible):

```text
(paste here)
```

The diff (`git diff`):

```text
(paste here)
```

### 8.2 The second mitigation

**Risk:** R?

**What I changed, and what I rejected from the assistant's proposal:**

The test that fails before the fix (or why a test is not feasible):

```text
(paste here)
```

The diff (`git diff`):

```text
(paste here)
```

### 8.3 The final checks

The real output of the final test run (and any other check you ran):

```text
(paste here)
```

Tests and checks I did not run, and why:

<!-- Write below this line. "None" only if it is true. -->

### 8.4 Updated scores and what remains

| ID | L before | I before | Score before | L after | I after | Score after | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |
| | | | | | | | |

**Remaining limitations and trade-offs:**

<!-- Write below this line -->

---

## 9. Tasks 8–9 — background-agent safeguards and the release decision

### 9.1 A hypothetical background-agent task

| Safeguard | For this project |
| --- | --- |
| The task | |
| Isolation (branch or worktree) | |
| Allowed files | |
| Commands | |
| Time limit | |
| Prohibited operations | |
| Required artifacts | |
| Human approval, failure and rollback | |

### 9.2 Release decision

**Decision:** GO / CONDITIONAL / NO-GO

<!-- Keep one word above. GO is not allowed while any confirmed risk still scores 6 or more.
     Then 80-150 words: the test evidence, the register, the readiness level. Name at least two
     risk IDs. -->

<!-- Write your justification below this line -->

---

## 10. AI reflection

<!-- 200-300 words, in your own words, without the assistant. Answer all four:
     1. Which assistant and model did you use, and what context did it receive?
     2. One useful AI suggestion, and one inaccurate, weak or unverified one.
     3. What did you personally check, and how did the tests change your decisions?
     4. Did AGENTS.md improve the process? What should improve next?
     Worthless: "The AI was very helpful and saved me a lot of time."
     Worth everything: "Claude (claude-sonnet-5-5) got the README, AGENTS.md and the diff. Its R1,
     eval on the shares field, was right: test_R1 failed before the fix. Its claim that the tests
     were flaky was unsupported: ten runs, ten passes." -->

<!-- Write your reflection below this line -->

---

## 11. AI evidence appendix

At least **three** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| How I verified it | |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| How I verified it | |

### 11.3 Exchange 3

| | |
| --- | --- |
| Tool and date | |
| Exact model | |
| Prompt (summary) | |
| Output I used | |
| Problems I found in it | |
| Changes I made | |
| How I verified it | |

### 11.4 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| | |
