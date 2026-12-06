# SIS #05 — Report

**Name:** Osmanov Amal
**Group:** 16-19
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
| 1 | No linter: no configuration and none of `ruff`, `flake8`, `pylint` | `project/` has no `pyproject.toml`, `setup.cfg`, `.flake8` or `tox.ini`; none of the three tools is configured or declared (2.2, the lint row) | fact |
| 2 | No tests for `cli.py` | `tests/test_ledger.py` line 3 imports only `ledger`, `tests/test_storage.py` line 5 only `storage`; nothing imports `cli` | fact |
| 3 | `remove` of an ID that does not exist reports success | `python -m expenses remove 3` on a ledger with only #1 printed `Removed #3` (`evidence/baseline-run.txt`) | fact |
| 4 | Two runs at the same time can lose an entry | `expenses/cli.py` line 61 loads the whole file and line 69 writes it back, with no lock in `expenses/storage.py`; not reproduced | assumption |

### 2.5 Acceptance criteria

Three to five things that must still be true after every change, and how you check each one.

| ID | Must remain true | How I check it (a test, a command, a step) |
| --- | --- | --- |
| AC1 | All existing tests pass | `python -m unittest discover -s tests -v` ends with `OK` |
| AC2 | `add` with a valid amount and date saves the expense, and `list` shows it with the right Total | the README's `add` and `list` commands on a scratch `LEDGER_FILE` |
| AC3 | `summary` gives the same totals by category | `test_by_category`, and `python -m expenses summary` on the scratch file |
| AC4 | `remove` of an existing ID removes only that expense | `test_remove`, and `remove` then `list` on the scratch file |
| AC5 | Standard library only | no `requirements.txt` or `pyproject.toml`; every `import` in `expenses/` and `tests/` is from the standard library |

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
`expenses/cli.py` lines 7-20 (`print_expenses`) and lines 23-36 (`print_summary`) each repeat the same chain `if fmt == "table"` / `elif fmt == "csv"` / `elif fmt == "json"` / `else: print("Unknown format: " + fmt)`. Adding a fourth format, or changing how an unknown one is handled, means editing both chains in the same way, and `--format` has no `choices=`, so a typo only reaches the `else` branch at the end.

### 4.2 The pattern I evaluated

<!-- Strategy, Adapter, or another you can name; what it would change for this problem. Write below this line -->
Strategy: one formatter function per format, kept in a dictionary keyed by the format name, so that `main()` picks the formatter once instead of each print function branching on `fmt`. Because the rows of expenses and the category summary are printed differently, this needs two families of strategies (two dictionaries, six formatter functions) for three formats.

### 4.3 My decision, before and after

**Decision:** not warranted

<!-- Why, and the structure before and after (functions, modules, or a diagram in a code block). Write below this line -->
There are only three formats, used in two places. Since the expense rows and the summary are printed differently, Strategy would need two families of strategies, which is more code for a small problem. The `else` branch is easier to remove with `choices=["table", "csv", "json"]` on `--format` in argparse, which needs no pattern. No refactoring was made, so the structure is the same before and after:

```text
expenses/cli.py
  print_expenses(expenses, fmt)   table | csv | json | else
  print_summary(expenses, fmt)    table | csv | json | else
  main(argv)                      argparse -> add | list | summary | remove
expenses/ledger.py                make_expense, total, by_category, in_month, remove
expenses/storage.py               data_file, load_expenses, save_expenses, next_id
```

### 4.4 The acceptance criteria still hold

The real output of the same checks, run after the decision:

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
| R1 | correctness | `remove` does not check that the ID exists → `remove 99999` rewrites the file and prints `Removed #99999` with exit 0 → the user (or a script) believes an expense was deleted when nothing was | `expenses/cli.py` lines 76-78 | 5.2 #1; `evidence/finding-checks.txt` | confirmed | 3 | 2 | 6 | refuse a missing ID: message on stderr, exit 1, file not rewritten | Osmanov Amal | `test_R1_remove_missing_id_fails_and_keeps_the_file` fails before the fix, passes after |
| R2 | correctness | `float(amount)` accepts anything Python parses → `nan`, `inf` or a negative amount is saved → the Total becomes `nan` for good and strict JSON parsers can no longer read the file | `expenses/ledger.py` line 9 | 5.2 #2; `Added #1: nan food`, `"amount": NaN` in the file | confirmed | 2 | 3 | 6 | accept only a finite amount above 0; the CLI reports a clear error | Osmanov Amal | `test_R2_...` tests fail before the fix, pass after |
| R3 | correctness | `in_month` compares text prefixes → `--month 2026-1` matches October, November and December → wrong lists and totals for a month | `expenses/ledger.py` line 28 | 5.2 #3; both 2026-10 and 2026-12 listed | confirmed | 2 | 2 | 4 | check `--month` is `YYYY-MM` and compare the month part exactly | Osmanov Amal | a test that `--month 2026-1` is rejected and `2026-10` matches only October |
| R4 | security | csv is built with f-strings → a comma, quote or newline in a note or category is not escaped → columns shift when the file is opened elsewhere (formula injection only plausible) | `expenses/cli.py` lines 16 and 32 | 5.2 #4; `3,2026-12-06,1.00,food,a,b`, 6 columns | confirmed | 2 | 2 | 4 | write csv with the `csv` module | Osmanov Amal | a test that a note `a,b` comes back as one field through `csv.reader` |
| R5 | agent operations | handled errors print a message but `main()` never sets an exit code → `--format xml` exits 0 → a script or agent cannot tell that the command failed | `expenses/cli.py` lines 20, 36; `expenses/__main__.py` line 4 | 5.2 #5; `Unknown format: xml`, exit 0 | confirmed | 3 | 2 | 6 | `choices=` on `--format` (argparse exits 2), and non-zero exits for every error | Osmanov Amal | a test that `list --format xml` exits non-zero |
| R6 | security | `save_expenses` opens the file with `"w"`, which empties it first → a crash, Ctrl-C or two runs at once during a save → the ledger is left empty, half-written, or loses an entry | `expenses/storage.py` lines 19-22 | 5.2 #6; the code only, not reproduced | plausible | 1 | 3 | 3 | write to a temporary file and `os.replace` it | Osmanov Amal | a test that a failing write leaves the old file intact |
| R7 | maintainability | `make_expense` imports `storage.next_id` inside the function → ID logic is split across modules with a hidden near-circular import → harder to change either module safely | `expenses/ledger.py` line 5 | 5.2 #7 | confirmed | 1 | 1 | 1 | move `next_id` into `ledger.py` | Osmanov Amal | the existing tests still pass after the move |

### 6.2 The top two for action

Two confirmed risks, highest score first, each with the evidence that justifies its score.

1. **R2** — score 6 (L 2 × I 3). Impact 3 because one `nan` makes the Total `nan` for good and strict JSON parsers can no longer read the file (5.2 #2). It has a simple test that fails before the fix.
2. **R1** — score 6 (L 3 × I 2). Likely, because any mistyped ID triggers it, and the user is told `Removed #99999` with exit 0 (5.2 #1). It also has a simple test that fails before the fix. R5 also scores 6 and is not mitigated here, so it stays open (see 9.2).

---

## 7. Task 6 — agent-readiness audit

### 7.1 The rows

`yes` or `no`, and the evidence (README §10).

| Row | What | yes / no | Evidence |
| --- | --- | --- | --- |
| 1a | Tests, one command | yes | `python -m unittest discover -s tests -v` runs all tests (2.3) |
| 1b | Lint or type check | no | no linter or type checker is configured (2.2, 2.4 #1) |
| 1c | Build or run from a clean copy | yes | `python -m compileall -q expenses tests` exits 0, and `python -m expenses ...` runs from a copy with nothing installed (2.2) |
| 1d | Pinned dependencies | yes | no third-party dependencies at all: standard library only (AC5) |
| 2a | README accurate | yes | every command in `project/README.md` "Usage" and "Tests" ran as written (`evidence/baseline-run.txt`) |
| 2b | Reproducible setup | yes | the README says Python 3.10+ and nothing to install; that is the whole setup |
| 2c | `AGENTS.md` with safe commands and forbidden actions | yes | `project/AGENTS.md`: `## Safe commands` and `## Forbidden actions` (section 3) |
| 3a | CI | no | no `.github/workflows/` or other CI configuration |
| 3b | Logging an agent can read | no | errors are printed, but the exit code was always 0 (R5) |
| 3c | Security safeguards | no | no secret scanning or dependency audit; input validation was missing (R2) |
| 3d | Review gate before merge | yes | `project/AGENTS.md` requires a human to review every change as a diff and forbids an agent merging its own changes |

### 7.2 The level and the missing evidence

**Level:** 0

**Missing evidence for the next level:**

<!-- Name the rows and what would have to exist. -->
- Level 1 has 3 of 4 rows `yes` (75%, under 80%), so the project is at Level 0.
- 1b is missing: a configured linter or type checker (for example `ruff` with a config in `pyproject.toml`). That is a new dependency, so under `AGENTS.md` it needs review before it is added.
- After that, Level 2 (2a, 2b, 2c) is already `yes`; Level 3 would need CI (3a), non-zero exit codes for every error (3b, R5) and a dependency audit or secret scanning (3c).

---

## 8. Task 7 — two mitigations and verification

### 8.1 The first mitigation

**Risk:** R2

**What I changed, and what I rejected from the assistant's proposal:**

`expenses/ledger.py` gets `parse_amount()`, which accepts only a finite amount above 0 and raises `ValueError` otherwise; `make_expense()` uses it. `expenses/cli.py` catches that `ValueError` in `add` and calls `parser.error()`, so the user sees one line and the command exits with code 2 instead of a traceback, and nothing is saved. Tests: `test_R2_non_finite_or_non_positive_amount_is_rejected` (`nan`, `inf`, `-inf`, `1e400`, `-5`, `0`), `test_R2_valid_amount_is_still_accepted`, and the CLI test `test_R2_add_nan_amount_fails_and_saves_nothing` in the new `tests/test_cli.py`.

Rejected: nothing. I reviewed the diff and approved it as written; the trade-off it brings (no negative amounts, so no refunds as negative expenses) is listed in 8.4.

The test that fails before the fix (or why a test is not feasible):

```text
$ python -m unittest discover -s tests -v -k R2
test_R2_add_nan_amount_fails_and_saves_nothing (test_cli.CliTest.test_R2_add_nan_amount_fails_and_saves_nothing) ... FAIL
test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) ... 
  test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='nan') ... FAIL
  test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='inf') ... FAIL
  test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='-inf') ... FAIL
  test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='1e400') ... FAIL
  test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='-5') ... FAIL
  test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='0') ... FAIL
test_R2_valid_amount_is_still_accepted (test_ledger.LedgerTest.test_R2_valid_amount_is_still_accepted) ... ok

======================================================================
FAIL: test_R2_add_nan_amount_fails_and_saves_nothing (test_cli.CliTest.test_R2_add_nan_amount_fails_and_saves_nothing)
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_cli.py", line 57, in test_R2_add_nan_amount_fails_and_saves_nothing
    self.assertNotEqual(code, 0)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^
AssertionError: 0 == 0

======================================================================
FAIL: test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='nan')
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_ledger.py", line 39, in test_R2_non_finite_or_non_positive_amount_is_rejected
    with self.assertRaises(ValueError):
         ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
AssertionError: ValueError not raised

======================================================================
FAIL: test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='inf')
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_ledger.py", line 39, in test_R2_non_finite_or_non_positive_amount_is_rejected
    with self.assertRaises(ValueError):
         ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
AssertionError: ValueError not raised

======================================================================
FAIL: test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='-inf')
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_ledger.py", line 39, in test_R2_non_finite_or_non_positive_amount_is_rejected
    with self.assertRaises(ValueError):
         ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
AssertionError: ValueError not raised

======================================================================
FAIL: test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='1e400')
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_ledger.py", line 39, in test_R2_non_finite_or_non_positive_amount_is_rejected
    with self.assertRaises(ValueError):
         ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
AssertionError: ValueError not raised

======================================================================
FAIL: test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='-5')
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_ledger.py", line 39, in test_R2_non_finite_or_non_positive_amount_is_rejected
    with self.assertRaises(ValueError):
         ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
AssertionError: ValueError not raised

======================================================================
FAIL: test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) (amount='0')
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_ledger.py", line 39, in test_R2_non_finite_or_non_positive_amount_is_rejected
    with self.assertRaises(ValueError):
         ~~~~~~~~~~~~~~~~~^^^^^^^^^^^^
AssertionError: ValueError not raised

----------------------------------------------------------------------
Ran 3 tests in 0.004s

FAILED (failures=7)
exit=1
```

The diff (`git diff`):

```text
diff --git a/expenses/cli.py b/expenses/cli.py
index a23a774..2d02398 100644
--- a/expenses/cli.py
+++ b/expenses/cli.py
@@ -61,7 +61,10 @@ def main(argv=None):
     expenses = storage.load_expenses()
 
     if args.command == "add":
-        expense = ledger.make_expense(expenses, args.amount, args.category, args.note, args.date)
+        try:
+            expense = ledger.make_expense(expenses, args.amount, args.category, args.note, args.date)
+        except ValueError as error:
+            parser.error(str(error))
         expenses.append(expense)
         storage.save_expenses(expenses)
         print(f"Added #{expense['id']}: {expense['amount']:.2f} {expense['category']}")
diff --git a/expenses/ledger.py b/expenses/ledger.py
index 464dacd..e0486c1 100644
--- a/expenses/ledger.py
+++ b/expenses/ledger.py
@@ -1,12 +1,21 @@
+import math
 from datetime import date
 
 
+def parse_amount(text):
+    """Return the amount as a float; reject anything that is not a finite number above zero."""
+    amount = float(text)
+    if not math.isfinite(amount) or amount <= 0:
+        raise ValueError(f"amount must be a finite number above 0, got {text!r}")
+    return amount
+
+
 def make_expense(expenses, amount, category, note="", when=None):
     from expenses.storage import next_id
     return {
         "id": next_id(expenses),
         "date": when or date.today().isoformat(),
-        "amount": float(amount),
+        "amount": parse_amount(amount),
         "category": category.strip().lower(),
         "note": note,
     }
diff --git a/tests/test_cli.py b/tests/test_cli.py
new file mode 100644
index 0000000..2a384a4
--- /dev/null
+++ b/tests/test_cli.py
@@ -0,0 +1,49 @@
+import io
+import os
+import tempfile
+import unittest
+from contextlib import redirect_stderr, redirect_stdout
+from unittest import mock
+
+from expenses import cli, storage
+
+
+class CliTest(unittest.TestCase):
+    def setUp(self):
+        self.dir = tempfile.TemporaryDirectory()
+        self.path = os.path.join(self.dir.name, "ledger.json")
+        storage.save_expenses(
+            [{"id": 1, "date": "2026-12-01", "amount": 10.0, "category": "food", "note": ""}],
+            self.path,
+        )
+        self.env = mock.patch.dict(os.environ, {"LEDGER_FILE": self.path})
+        self.env.start()
+
+    def tearDown(self):
+        self.env.stop()
+        self.dir.cleanup()
+
+    def read_file(self):
+        with open(self.path, encoding="utf-8") as f:
+            return f.read()
+
+    def run_cli(self, *argv):
+        out, err = io.StringIO(), io.StringIO()
+        with redirect_stdout(out), redirect_stderr(err):
+            try:
+                cli.main(list(argv))
+                code = 0
+            except SystemExit as e:
+                code = e.code
+        return code, out.getvalue(), err.getvalue()
+
+    def test_R2_add_nan_amount_fails_and_saves_nothing(self):
+        before = self.read_file()
+        code, out, err = self.run_cli("add", "nan", "food")
+        self.assertNotEqual(code, 0)
+        self.assertNotIn("Added", out)
+        self.assertEqual(self.read_file(), before)
+
+
+if __name__ == "__main__":
+    unittest.main()
diff --git a/tests/test_ledger.py b/tests/test_ledger.py
index c94979b..0354bcb 100644
--- a/tests/test_ledger.py
+++ b/tests/test_ledger.py
@@ -33,6 +33,15 @@ class LedgerTest(unittest.TestCase):
     def test_remove(self):
         self.assertEqual([e["id"] for e in ledger.remove(sample(), 2)], [1, 3])
 
+    def test_R2_non_finite_or_non_positive_amount_is_rejected(self):
+        for bad in ["nan", "inf", "-inf", "1e400", "-5", "0"]:
+            with self.subTest(amount=bad):
+                with self.assertRaises(ValueError):
+                    ledger.make_expense(sample(), bad, "food")
+
+    def test_R2_valid_amount_is_still_accepted(self):
+        self.assertEqual(ledger.make_expense(sample(), "0.5", "food")["amount"], 0.5)
+
 
 if __name__ == "__main__":
     unittest.main()
```

### 8.2 The second mitigation

**Risk:** R1

**What I changed, and what I rejected from the assistant's proposal:**

`expenses/cli.py`, the `remove` command: if no expense has that ID, it prints `No expense #N: nothing removed` to stderr and exits with code 1, without rewriting the file. A real ID is removed exactly as before. `ledger.remove()` is unchanged. Tests: `test_R1_remove_missing_id_fails_and_keeps_the_file` and `test_R1_remove_existing_id_still_works` in `tests/test_cli.py`.

Rejected: nothing. I reviewed the diff and approved it as written: it only adds a check before the existing code, and `remove` of a real ID works as before (`test_R1_remove_existing_id_still_works`).

The test that fails before the fix (or why a test is not feasible):

```text
$ python -m unittest discover -s tests -v -k R1
test_R1_remove_existing_id_still_works (test_cli.CliTest.test_R1_remove_existing_id_still_works) ... ok
test_R1_remove_missing_id_fails_and_keeps_the_file (test_cli.CliTest.test_R1_remove_missing_id_fails_and_keeps_the_file) ... FAIL

======================================================================
FAIL: test_R1_remove_missing_id_fails_and_keeps_the_file (test_cli.CliTest.test_R1_remove_missing_id_fails_and_keeps_the_file)
----------------------------------------------------------------------
Traceback (most recent call last):
  File "/home/claude/w/sis-05/project/tests/test_cli.py", line 43, in test_R1_remove_missing_id_fails_and_keeps_the_file
    self.assertNotEqual(code, 0)
    ~~~~~~~~~~~~~~~~~~~^^^^^^^^^
AssertionError: 0 == 0

----------------------------------------------------------------------
Ran 2 tests in 0.005s

FAILED (failures=1)
exit=1
```

The diff (`git diff`):

```text
diff --git a/expenses/cli.py b/expenses/cli.py
index 2d02398..2d4b088 100644
--- a/expenses/cli.py
+++ b/expenses/cli.py
@@ -1,5 +1,6 @@
 import argparse
 import json
+import sys
 
 from expenses import ledger, storage
 
@@ -77,6 +78,9 @@ def main(argv=None):
             expenses = ledger.in_month(expenses, args.month)
         print_summary(expenses, args.format)
     elif args.command == "remove":
+        if not any(e["id"] == args.id for e in expenses):
+            print(f"No expense #{args.id}: nothing removed", file=sys.stderr)
+            sys.exit(1)
         storage.save_expenses(ledger.remove(expenses, args.id))
         print(f"Removed #{args.id}")
     else:
diff --git a/tests/test_cli.py b/tests/test_cli.py
index 2a384a4..8fc025b 100644
--- a/tests/test_cli.py
+++ b/tests/test_cli.py
@@ -37,6 +37,20 @@ class CliTest(unittest.TestCase):
                 code = e.code
         return code, out.getvalue(), err.getvalue()
 
+    def test_R1_remove_missing_id_fails_and_keeps_the_file(self):
+        before = self.read_file()
+        code, out, err = self.run_cli("remove", "99")
+        self.assertNotEqual(code, 0)
+        self.assertNotIn("Removed", out)
+        self.assertIn("99", err)
+        self.assertEqual(self.read_file(), before)
+
+    def test_R1_remove_existing_id_still_works(self):
+        code, out, err = self.run_cli("remove", "1")
+        self.assertEqual(code, 0)
+        self.assertIn("Removed #1", out)
+        self.assertEqual(storage.load_expenses(self.path), [])
+
     def test_R2_add_nan_amount_fails_and_saves_nothing(self):
         before = self.read_file()
         code, out, err = self.run_cli("add", "nan", "food")
```

### 8.3 The final checks

The real output of the final test run (and any other check you ran):

```text
$ python -m unittest discover -s tests -v
test_R1_remove_existing_id_still_works (test_cli.CliTest.test_R1_remove_existing_id_still_works) ... ok
test_R1_remove_missing_id_fails_and_keeps_the_file (test_cli.CliTest.test_R1_remove_missing_id_fails_and_keeps_the_file) ... ok
test_R2_add_nan_amount_fails_and_saves_nothing (test_cli.CliTest.test_R2_add_nan_amount_fails_and_saves_nothing) ... ok
test_R2_non_finite_or_non_positive_amount_is_rejected (test_ledger.LedgerTest.test_R2_non_finite_or_non_positive_amount_is_rejected) ... ok
test_R2_valid_amount_is_still_accepted (test_ledger.LedgerTest.test_R2_valid_amount_is_still_accepted) ... ok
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
Ran 14 tests in 0.008s

OK
exit=0

$ python -B -m compileall -q expenses tests
exit=0
$ python -B -m expenses add 1500 food --note lunch --date 2026-12-01
Added #1: 1500.00 food
exit=0
$ python -B -m expenses add 900 transport --date 2026-12-02
Added #2: 900.00 transport
exit=0
$ python -B -m expenses list
 ID  DATE            AMOUNT  CATEGORY      NOTE
  1  2026-12-01     1500.00  food          lunch
  2  2026-12-02      900.00  transport     
Total: 2400.00
exit=0
$ python -B -m expenses summary
food             1500.00
transport         900.00
TOTAL            2400.00
exit=0
$ python -B -m expenses remove 2
Removed #2
exit=0
$ python -B -m expenses list
 ID  DATE            AMOUNT  CATEGORY      NOTE
  1  2026-12-01     1500.00  food          lunch
Total: 1500.00
exit=0
$ python -B -m expenses remove 3
No expense #3: nothing removed
exit=1
$ python -B -m expenses add nan food
usage: ledger [-h] {add,list,summary,remove} ...
ledger: error: amount must be a finite number above 0, got 'nan'
exit=2
$ imports used in expenses/ and tests/
from contextlib
from datetime
from expenses
from expenses.cli
from unittest
import argparse
import io
import json
import math
import os
import sys
import tempfile
import unittest
$ ls requirements.txt pyproject.toml
ls: cannot access 'requirements.txt': No such file or directory
ls: cannot access 'pyproject.toml': No such file or directory
exit=2
```

Tests and checks I did not run, and why:

<!-- Write below this line. "None" only if it is true. -->
- No linter or type checker: none is configured in the project (1b).
- Everything ran in the assistant's Linux workspace with Python 3.13.18 on a copy of `project/`; not on my Windows computer and not on Python 3.10, the oldest version the README names.
- R6 (an interrupted save, or two runs at once) was not reproduced and has no test.
- The CSV-injection part of R4: the csv was never opened in a spreadsheet.
- No coverage measurement.

### 8.4 Updated scores and what remains

| ID | L before | I before | Score before | L after | I after | Score after | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R2 | 2 | 3 | 6 | 1 | 3 | 3 | L 1: a `nan` amount can no longer get in through `add`, and the tests show it. I stays 3: the file can still be broken by hand, and then the consequences are just as serious. `test_R2_*` failed before (7 failures) and pass after; `add nan food` now exits 2 with `amount must be a finite number above 0`, nothing saved |
| R1 | 3 | 2 | 6 | 1 | 2 | 2 | L 1: a missing ID now gives an error with exit code 1 and the file is not touched. I stays 2: removing the wrong expense is still a moderate mistake. `test_R1_remove_missing_id_fails_and_keeps_the_file` failed before and passes after; `remove 3` now prints `No expense #3: nothing removed`, exit 1, file unchanged |

**Remaining limitations and trade-offs:**

<!-- Write below this line -->
- R5 is only partly reduced: `add` with a bad amount now exits 2 and a missing ID in `remove` exits 1, but an unknown `--format` still prints a message and exits 0. It still scores 6.
- R2 rejects amounts of 0 and below, so a refund or a correction can no longer be stored as a negative expense; it would need its own command.
- The amount is still a float (rounding, 5.2 of the AI answer #2), and the file can still be edited by hand to contain `NaN`: the check only guards `add`.
- R3, R4, R6 and R7 are not mitigated.

---

## 9. Tasks 8–9 — background-agent safeguards and the release decision

### 9.1 A hypothetical background-agent task

| Safeguard | For this project |
| --- | --- |
| The task | Fix R5: add `choices=["table", "csv", "json"]` to `--format` in `expenses/cli.py` and make every handled error exit non-zero, with a `test_R5_...` test that fails first |
| Isolation (branch or worktree) | a new branch `agent/r5-exit-codes` from `sis-05`, in its own `git worktree`; never on `sis-05` or `main` |
| Allowed files | `project/expenses/cli.py`, `project/expenses/__main__.py`, `project/tests/test_cli.py`; nothing else, and never `report.md`, `AGENTS.md` or the provided `tests/` checker |
| Commands | only the safe commands of `AGENTS.md`: `python -m unittest discover -s tests -v`, `python -m compileall -q expenses tests`, and `python -m expenses ...` with `LEDGER_FILE` on a scratch file |
| Time limit | 30 minutes of wall time and at most 3 test runs; then it stops and reports what it has |
| Prohibited operations | the four forbidden actions of `AGENTS.md` (secrets, deploy, destructive commands, dependency changes), plus no push, no merge, and no `add` / `remove` against a real `expenses.json` |
| Required artifacts | a change summary, the full `git diff`, the failing test run before the fix and the passing run after, the `compileall` result, and risk notes on what it did not test |
| Human approval, failure and rollback | I review the diff and the logs before anything is merged into `sis-05`; if a test fails, the time runs out or a file outside the list changed, the branch and worktree are deleted and nothing is merged |

### 9.2 Release decision

**Decision:** CONDITIONAL

<!-- Keep one word above. GO is not allowed while any confirmed risk still scores 6 or more.
     Then 80-150 words: the test evidence, the register, the readiness level. Name at least two
     risk IDs. -->

<!-- Write your justification below this line -->
All 14 tests pass, including the new `test_R1_*` and `test_R2_*` tests that failed before the fixes, and the README commands still work on a scratch ledger (8.3). The two top risks are reduced: R2 from 6 to 3 and R1 from 6 to 2. GO is not allowed because R5 is confirmed and still scores 6: an unknown `--format` exits 0, so a script cannot detect the error. R3 and R4 (4 each) also remain, and the readiness level is 0 because no linter is configured. The control: R5 is fixed next with `choices=` and a `test_R5_*` test, owned by me, before anyone scripts this tool.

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
I used Claude Opus 5.5 in the Claude app. The read-only review ran in a separate session that could not edit files; it received only a copy of project/ at the baseline d43204e and my prompt, not AGENTS.md, which did not exist yet. The later steps had AGENTS.md in the conversation.

The most useful suggestion was finding 6: remove 99999 printed "Removed #99999" with exit code 0. Finding 1, that nan is accepted as an amount, was as concrete; both became my top two risks, R1 and R2. The weakest part of the answer was finding 16, "the folder is not a git repository": the assistant only saw a copy without history, while se-practice has a .git folder, so I labelled it unsupported. It also announced "about 25 risks" but listed 28, and finding 24 repeated finding 1 under the wrong category.

Claude picked nine findings and ran the checks on a scratch ledger; I read each output and chose every label myself. I kept R6 plausible because nobody reproduced an interrupted save, and the CSV-injection part of R4 plausible because the file was never opened in a spreadsheet. The tests decided the mitigations: R2 and R1 got a test that failed first (seven failures and one), so I fixed them, while R5, which scores the same 6, stayed open, and that is why the release is CONDITIONAL and not GO.

AGENTS.md did not help the review, which came before it. It helped the fixes: the scratch LEDGER_FILE kept my real data safe, the risk ID in the test names made the failing runs easy to find, and the rule against unreviewed dependencies is why no linter was added. Next I would add a linter after review and CI that runs the tests.

---

## 11. AI evidence appendix

At least **three** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | Claude app agent session, 2026-12-06; the review in a separate read-only sub-agent |
| Exact model | Claude Opus 5.5 (`claude-opus-5-5`) |
| Prompt (summary) | My prompt in 5.1: list risks in five categories, do not modify, create or delete files, do not invent test results, give file and line and how to check |
| Output I used | Nine of its 28 findings, checked and labelled in 5.2; they became R1-R7 in the register |
| Problems I found in it | It said "about 25 risks" but listed 28; #16 ("not a git repository") was unsupported: it saw a copy without history; #24 repeats #1 under the wrong category; the CSV-injection part of #18 could not be checked |
| Changes I made | I labelled #16 unsupported, and #17 and the CSV-injection part of #18 plausible, instead of taking its wording as confirmed |
| How I verified it | Ran every check myself on a scratch ledger (`evidence/finding-checks.txt`); SHA-256 of all ten files before and after showed no change |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | Claude app agent session, 2026-12-06 |
| Exact model | Claude Opus 5.5 (`claude-opus-5-5`) |
| Prompt (summary) | Write `project/AGENTS.md` with the seven topics, real commands for this project and the four forbidden actions |
| Output I used | The whole `project/AGENTS.md` |
| Problems I found in it | No linter exists, so it could not list one; it wrote "none is configured" instead of inventing a command |
| Changes I made | none: accepted as written after checking the three safe commands |
| How I verified it | Ran the three safe commands (`evidence/agents-safe-commands.txt`); `check_sis.py` P3-P5 pass |

### 11.3 Exchange 3

| | |
| --- | --- |
| Tool and date | Claude app agent session, 2026-12-06 |
| Exact model | Claude Opus 5.5 (`claude-opus-5-5`) |
| Prompt (summary) | For R2 and R1: write a test named with the risk ID that fails first, then the smallest fix |
| Output I used | The `test_R1_*` and `test_R2_*` tests and the two diffs in 8.1 and 8.2 |
| Problems I found in it | Its first CLI test left a file open (a `ResourceWarning`); its first test class was named `CliRemoveTest` although it also held the R2 test |
| Changes I made | The file read was moved into a `with` block and the class renamed `CliTest` before the failing runs in 8.1-8.2 were taken |
| How I verified it | The failing runs before each fix, the passing run after, and the README commands on a scratch file (8.3) |

### 11.4 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| L10 | The checker reads a diff only when it has both added (`+`) and removed (`-`) lines. The R1 fix in 8.2 is a real `git diff` that only adds lines (an `import sys` and a check before the existing code), so it has no `-` line. I did not change the code to satisfy the checker; the diff and the failing-first run are in 8.2. |
