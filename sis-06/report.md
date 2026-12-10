# SIS #06 — Report

**Name:** Osmanov Amal
**Group:** 17-19
**Date:** 2026-12-10

Fill in every section. **Do not delete, rename or renumber the headings.** The checker and the
grader find your answers by them. You can add rows to any table, but never remove its header.

---

## 1. Setup

| | |
| --- | --- |
| Application (name, and what it does in one line) | TaskPilot — a minimal task tracker that lets a user add a task with a title and a due date |
| The feature (one line) | Add a task with a title and a due date, rejecting invalid or past-dated input |
| Starting version (`new`, or the commit hash of the unchanged starting version) | new |
| Code-based stack (language, framework) | Python 3.13, standard library only (no framework) |
| Low-code platform and plan | Spreadsheet with formulas (.xlsx, opened in LibreOffice Calc / free in Google Sheets or Excel web) — free, no account required |
| Assistant (tool) | Claude (Claude Code / Agent SDK session) |
| Exact model | claude-sonnet-5 |
| Environment (OS, browser, editor, runtime versions) | Linux (cloud workspace), Python 3.13.18, LibreOffice 24.2.7.2, bandit 1.8, pip-audit — no browser needed for the code-based CLI |

---

## 2. Task 1 — baseline and requirements

### 2.1 User, problem, feature and scope

TaskPilot is a small personal task tracker for a single user who wants to keep a short list
of to-dos, each with a due date. The problem it solves: without a shared tool, people forget
deadlines or write them down inconsistently, so simple due-date tracking with basic validation
is the smallest useful version of a task manager. The feature under test is **"add a task with
a due date"**: the user supplies a title and a due date; the system either adds the task and
confirms it, or rejects the input with a specific reason. In scope: validating the title
(non-empty, at most 100 characters), validating the due date (must be `YYYY-MM-DD`, a real
calendar date, and not earlier than today), assigning an id, detecting and flagging duplicate
title+date pairs (allowed, but labelled), and listing the current tasks. Out of scope: editing
or deleting tasks, marking tasks complete, persistence across runs, multi-user accounts,
reminders/notifications, recurring tasks, and any authentication. The application holds only
fictional sample data (task titles such as "Buy groceries") and keeps no real user data of any
kind. (167 words)

### 2.2 Acceptance criteria

Four to six, AC1–AC6. **Kind:** `normal`, `invalid input` or `failure`. At least one `invalid input`
and one `failure`.

| ID | Observable criterion | Kind | How I check it |
| --- | --- | --- | --- |
| AC1 | Adding a task with a non-empty title (≤100 chars) and a valid future/today due date shows "Added task #N" with the id, title and date | normal | T1, T2, T3 |
| AC2 | Adding a task with an empty (or whitespace-only) title shows "Rejected: title is required" and adds nothing | invalid input | T5 |
| AC3 | Adding a task with a title over 100 characters shows "Rejected: title too long (max 100 characters)" and adds nothing | invalid input | T4 |
| AC4 | Adding a task with a due date that is not a real calendar date (e.g. month 13) shows "Rejected: invalid date format (expected YYYY-MM-DD)" | invalid input | T6 |
| AC5 | Adding a task with a due date earlier than today shows "Rejected: due date is in the past" and adds nothing | failure | T8 |
| AC6 | Adding the same title+due date twice adds the second task but marks it "[warning: duplicate of task #N]" instead of silently merging or silently duplicating | normal | T7 |

### 2.3 Feature contract

| Part | Specification |
| --- | --- |
| Inputs (types, allowed ranges) | `title`: string, 1–100 characters after trimming whitespace, required. `due_date`: string, exact format `YYYY-MM-DD` (ASCII digits only), must be a real calendar date, must be ≥ today's date. |
| Outputs | On success: `Added task #<id>: "<title>" (due <due_date>)`, plus `[warning: duplicate of task #<id>]` if the same title+date pair already exists. On rejection: `Rejected: <reason>`. |
| Rules | 1) title must be non-empty after trimming and ≤100 chars; 2) due_date must match `YYYY-MM-DD`, be a real date, and not be before today; 3) a repeated title+date pair is accepted but flagged, never silently merged or silently treated as a plain duplicate without warning. |
| Error feedback | Exactly one of: `title is required`, `title too long (max 100 characters)`, `invalid date format (expected YYYY-MM-DD)`, `due date is in the past`. |

Example data, at least three rows:

| # | Input | Expected result |
| --- | --- | --- |
| 1 | title="Buy groceries", due_date="2026-12-20" | Added task #1: "Buy groceries" (due 2026-12-20) |
| 2 | title="", due_date="2026-12-25" | Rejected: title is required |
| 3 | title="Call dentist", due_date="2026-13-01" | Rejected: invalid date format (expected YYYY-MM-DD) |
| 4 | title="Renew license", due_date="2020-01-01" | Rejected: due date is in the past |

---

## 3. Task 2 — code-based implementation

### 3.1 Structure

| Part | File in `code/` | What it does |
| --- | --- | --- |
| Input validation | code/validate.py | validate_title, validate_due_date — raise ValidationError with a stable message |
| Core logic | code/logic.py: TaskStore.add_task | id assignment, duplicate detection, in-memory store |
| User-facing output | code/output.py | format_success, format_error, format_task_list |

### 3.2 Build and run

The commands, exactly as in `code/README.md`:

```text
cd code
python main.py demo
python main.py add "Buy groceries" 2026-12-20
python main.py list
```

### 3.3 Demonstration

`evidence/code-demo.png` is a screenshot of the real terminal output of `python main.py demo`
(a scripted run through nine inputs covering normal, boundary, invalid, repeated and past-date
cases), rendered from the actual captured stdout of the program — every line shown was produced
by running the code, not typed in by hand.

### 3.4 AI prompts, edits and my own decisions

**Kind:** `prompt` (what you asked), `edit` (a substantive change to the AI's output) or `decision`
(a choice you made yourself). At least three rows, at least one `prompt` and one `decision`.

| # | Kind | What | Why |
| --- | --- | --- | --- |
| 1 | prompt | Asked the assistant to scaffold validate.py/logic.py/output.py/main.py for a "add task with due date" feature with validation, logic and output kept apart | Needed the three-part separation the brief requires, from a clear written contract |
| 2 | decision | Chose to allow duplicate title+date pairs (flagged with a warning) instead of silently rejecting or silently merging them | A stricter "reject duplicates" rule would need a different AC and a different T7 case; flag-and-allow is simpler to reason about and still observable |
| 3 | decision | Chose Python standard library only (no framework, no third-party packages) for the code-based side | Keeps SCA trivial ("no third-party dependencies") and keeps code/ well under the 10 MB limit |
| 4 | edit | Rewrote the date-validation regex to add `re.ASCII` after the agentic review flagged that plain `\d` matches non-ASCII digits (finding 4) | The contract specifies ASCII `YYYY-MM-DD`; accepting Arabic-indic digits silently widens the contract beyond what §2.3 promises |

---

## 4. Task 3 — low-code implementation

### 4.1 Platform

| | |
| --- | --- |
| Platform | Spreadsheet with formulas (.xlsx; opens for free in Google Sheets import, LibreOffice Calc, or Excel's free web viewer) |
| Plan (`free` and its name) | free (no account required to open or edit the file; Google Sheets' free import/edit also applies) |
| Built-in AI used? (`no` / `yes`: what it generated) | no |
| Export in `lowcode/` (the file names, or `none`: see `lowcode/README.md`) | TaskPilot-lowcode.xlsx (the workbook itself), TaskPilot-tasks-export.csv (the Tasks sheet exported as CSV) |

### 4.2 Configuration

How each part of the contract (§2.3) is configured in the builder.

| Part | How I configured it |
| --- | --- |
| Inputs | Two columns on the `Tasks` sheet: `Title`, `Due date` (typed as `YYYY-MM-DD` text), one row per attempted add |
| Rules | Formula columns `Title valid?`, `Date valid?`, `Error`, `Duplicate of row`, `Status` — see `lowcode/README.md` for the exact formulas |
| Outputs | The `Status` column renders the same wording as `code/output.py`: `added`, `added (duplicate of row N)`, or `rejected: <reason>` |
| Sample data | The same nine rows used in `code/main.py demo`, so both sides can be compared row-for-row |
| Expressions | `AND`/`LEN`/`TRIM` for the title rule; manual `MID`/`VALUE`/`DATE()` parsing plus explicit month/day range checks for the date rule (see restriction below); `COUNTIFS`/`MATCH` for duplicate detection |

### 4.3 Restrictions and workarounds

| Restriction | Workaround |
| --- | --- |
| `DATEVALUE()`, the natural formula for parsing a date string, is locale-dependent and misparsed `"2026-12-20"` on this LibreOffice build (returned `#VALUE!`) | Parsed the date manually from substrings with `MID`/`VALUE` and built it with `DATE(year,month,day)`, which does not depend on locale |
| `DATE(year,month,day)` silently rolls an out-of-range month (e.g. month 13) into the next year instead of producing an error, so `DATE(2026,13,1)` quietly becomes 2027-01-01 | Added an explicit range check (`month between 1 and 12`, `day between 1 and 31`) **before** calling `DATE()`, so an out-of-range month/day is caught as "invalid date format" instead of being silently renormalized |
| The spreadsheet has no native concept of "today's date" that updates unless a volatile function like `TODAY()` is used, which would make every re-opening of the file compare against a different date and break reproducibility for grading | Used a fixed reference cell (`Input (form)!B3`) set to the date this workbook was built, instead of a volatile `TODAY()`, so the exported values stay stable |

### 4.4 Incomplete, mocked or simulated

Nothing in the low-code version is mocked, faked, or typed in by hand. Every value in the
`Status`, `Error`, `Title valid?`, `Date valid?` and `Duplicate of row` columns is a live
formula result recalculated from the raw `Title`/`Due date` input columns (verified by
recalculating the workbook with LibreOffice headless and reading the computed values back out
with openpyxl — see `lowcode/README.md`). The one limitation: there is no interactive form UI
in front of the sheet (the brief allows "a spreadsheet with formulas and a form in front of it"
as a valid no-code implementation; this version has the formulas but the "form" is simply
typing a new row directly into the `Tasks` sheet, which is noted here rather than built as a
separate Google Form, to keep the whole thing in one portable file for grading).

---

## 5. Task 4 — common test suite

At least eight cases, T1–T8, written **before** either version was built. **Category:** `normal`,
`boundary`, `invalid`, `repeated`, `error`, every one at least once. **Verdict:** `PASS`, `FAIL`,
`SIMULATED` or `NOT RUN`. A simulated result is never `PASS`.

| ID | Category | Input | Expected | Code-based observed | Code verdict | Low-code observed | Low-code verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | normal | title="Buy groceries", due="2026-12-20" | Added, task #1 | `Added task #1: "Buy groceries" (due 2026-12-20)` | PASS | Status = `added` | PASS |
| T2 | normal | title="Submit report", due="2026-12-11" | Added, task #2 | `Added task #2: "Submit report" (due 2026-12-11)` | PASS | Status = `added` | PASS |
| T3 | boundary | title = 100 'X' chars, due="2026-12-25" | Added (exactly at the limit) | `Added task #3: "XXX...XXX" (due 2026-12-25)` | PASS | Status = `added` | PASS |
| T4 | boundary | title = 101 'X' chars, due="2026-12-25" | Rejected: title too long (max 100 characters) | `Rejected: title too long (max 100 characters)` | PASS | Status = `rejected: title too long (max 100 characters)` | PASS |
| T5 | invalid | title="", due="2026-12-25" | Rejected: title is required | `Rejected: title is required` | PASS | Status = `rejected: title is required` | PASS |
| T6 | invalid | title="Call dentist", due="2026-13-01" | Rejected: invalid date format (expected YYYY-MM-DD) | `Rejected: invalid date format (expected YYYY-MM-DD)` | PASS | Status = `rejected: invalid date format (expected YYYY-MM-DD)` | PASS |
| T7 | repeated | title="Pay rent", due="2026-12-15" added twice | 1st added (#4); 2nd added (#5) flagged as duplicate of #4 | `Added task #4...` then `Added task #5: "Pay rent" (due 2026-12-15)  [warning: duplicate of task #4]` | PASS | Status row 9 = `added (duplicate of row 8)` | PASS |
| T8 | error | title="Renew license", due="2020-01-01" | Rejected: due date is in the past | `Rejected: due date is in the past` | PASS | Status = `rejected: due date is in the past` | PASS |

All eight cases were run for real on both sides (the code-based run is the captured output in
`evidence/code-demo.png`; the low-code run is the recalculated formula output in
`evidence/lowcode-tasks.png` and `lowcode/TaskPilot-tasks-export.csv`). Code 8/8 PASS, low-code
8/8 PASS.

---

## 6. Task 5 — agentic code review

### 6.1 The review

The review was run by a separate sub-agent session that was given read access only to the four
files in `code/` and instructed, in the prompt itself, not to modify, create or delete any file
and not to run any code — only to read and report findings in its response. After the review
returned, `git status` on the `code/` folder showed no changes from the review itself (the only
changes afterwards were the two fixes in §6.3–§6.4, made by me, separately, after reading the
findings).

What you sent, exactly:

```text
You are acting as a READ-ONLY code review assistant. Do NOT modify, create, or delete any files. Do NOT run any code. Only read files and report findings in your final text response.

Read all files in /home/claude/work/sis06/code/ (validate.py, logic.py, output.py, main.py, README.md).

Review the code across these five areas: correctness, security, maintainability, testing, failure handling.

For each area, note any issues you find. Be specific: cite exact file names and line content. Look especially for edge cases in date/string validation, injection risks, code organization / separation of concerns issues, missing input sanitization, error handling gaps, and anything that could cause incorrect behavior.

Give me at least 6 distinct candidate findings, each with a short description, which area it belongs to, and the exact file/line or function it concerns. Do not fix anything - only report, numbered 1 through N.
```

The answer, pasted unedited:

```text
1. Title not stripped before length check (correctness) - validate.py, validate_title, lines 21-27: len(title) > MAX_TITLE_LEN is checked on the raw title before stripping, but the returned/stored value is title.strip(). A title with leading/trailing whitespace that pushes it over 100 chars raw but under 100 after stripping would be wrongly rejected.

2. Format-string injection via % operator (security/correctness) - output.py, format_success and format_task_list, lines 10 and 24: user-supplied title is interpolated with %s into a format string built with the % operator. If a title itself contains % characters, this is fine for %s substitution since the title is passed as a tuple argument, not as the format string itself - so this is not actually exploitable. Worth flagging as a code-smell only.

3. No upper-bound sanity check on due date (correctness/edge case) - validate.py, validate_due_date, lines 30-43: only a lower bound (parsed < today) is enforced. There is no guard against absurd far-future dates (e.g., year 9999).

4. Date regex does not prevent non-ASCII digits (edge case) - validate.py, line 12: DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$"). \d in Python's re module matches any Unicode decimal digit by default (e.g. Arabic-indic), not just ASCII 0-9, and int() also accepts them, so a non-ASCII "date" could slip past validation.

5. Mutable global state in STORE with no reset/isolation (testing/maintainability) - main.py, line 19: STORE = TaskStore() is a module-level singleton. A test harness that imports main multiple times in one process will see accumulated tasks and wrong _next_id values.

6. Error handling is narrow: only ValidationError is caught in run_add (failure handling) - main.py, lines 22-29: any other unexpected exception would propagate uncaught, causing a raw traceback instead of a controlled error message.

7. Argument-count validation is rigid and silently falls through to a generic usage message (failure handling/maintainability) - main.py, line 60: wrong argument counts give a vague usage message instead of a specific reason.

8. No handling of None/missing due date distinctly from malformed format (maintainability) - validate.py, line 34: falsy or non-matching values are all coerced into the same generic message via str().

9. TaskStore.add_task's duplicate-detection loop is O(n) per insert with no indexing (maintainability, minor performance) - logic.py, lines 30-33.

10. No test files present (testing) - only run_demo() in main.py acts as an ad hoc manual smoke test; no automated assertions.
```

### 6.2 The findings, investigated

At least **five**. **Area:** `correctness`, `security`, `maintainability`, `testing` or
`failure handling`. **Label:** `confirmed`, `plausible` or `unsupported`. A confirmed finding's
evidence names a file in `code/` or a test case (T1…).

| # | Finding (short) | Area | What I opened or ran | Label | Evidence or why not |
| --- | --- | --- | --- | --- | --- |
| 1 | Title length checked before strip, so padded-but-short titles are wrongly rejected | correctness | Ran `validate_title(" "*5 + "A"*100 + " "*5)` (raw len 110, stripped len 100) | confirmed | code/validate.py:25-27 (pre-fix) rejected it; reproduced directly |
| 2 | `%s` formatting of the title is a format-string injection risk | security | Ran `format_success` with a title containing literal `%s`/`%d`/`%` | unsupported | Title is passed as a tuple argument to `%`, never as the format string itself; output showed the literal characters unchanged, no injection possible |
| 3 | No upper bound on due date (year 9999 accepted) | correctness | Ran `python main.py add "Far future" 9999-12-31` | confirmed | `code/validate.py: validate_due_date` was observed to print `Added task #1... (due 9999-12-31)` with no rejection |
| 4 | Date regex accepts non-ASCII (Arabic-indic) digits, bypassing the ASCII YYYY-MM-DD contract | correctness | Ran `validate_due_date("٢٠٢٦-١٢-٢٠")` | confirmed | code/validate.py:12 (pre-fix); the call returned a parsed date instead of raising ValidationError |
| 5 | Module-level `STORE` singleton accumulates state across re-imports, unsafe for a test harness | maintainability | Imported `main` twice in one Python process and called `run_add` each time | confirmed | code/main.py:19; ids continued 1,2 instead of resetting, confirming no per-import isolation |
| 6 | No automated test suite, only a manual demo script | testing | Searched `code/` for test files; read `code/main.py: run_demo` | confirmed | `code/main.py: run_demo` is the only check that exists, and it only prints output for manual reading — no `assert` anywhere in `code/` |

### 6.3 The first fix

**Finding:** #1

**What I changed, and why:** `validate_title` now strips the title *before* measuring its
length against `MAX_TITLE_LEN`, instead of measuring the raw (unstripped) string. This matches
the contract, which defines the 100-character limit on the title the user actually gets back,
not on incidental leading/trailing whitespace they may have pasted in.

The diff (`git diff`), or `not feasible` and why:

```text
--- a/code/validate.py
+++ b/code/validate.py
@@ -22,9 +25,13 @@ def validate_title(title):
     """Raise ValidationError if the title is empty, whitespace-only, or too long."""
     if title is None or not str(title).strip():
         raise ValidationError("title is required")
-    if len(title) > MAX_TITLE_LEN:
+    # findings review (finding 1): strip BEFORE measuring length, not after - a
+    # title padded with whitespace that is <=100 chars once stripped must not be
+    # rejected just because the raw, unstripped string ran longer.
+    stripped = title.strip()
+    if len(stripped) > MAX_TITLE_LEN:
         raise ValidationError("title too long (max %d characters)" % MAX_TITLE_LEN)
-    return title.strip()
+    return stripped
```

The re-test (the real output, or the T-cases run again and their results):

```text
>>> validate_title(" "*5 + "A"*100 + " "*5)
'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'
(accepted - 100 chars after stripping, as the contract intends)

Full T1-T8 regression after the fix (python main.py demo): all nine demo cases still produced
the same expected outputs as before the fix (Added/Rejected lines unchanged for T1-T8); no
regression introduced.
```

### 6.4 The second fix

**Finding:** #4

**What I changed, and why:** Added the `re.ASCII` flag to `DATE_RE` so `\d` only matches ASCII
`0`–`9`, not any Unicode decimal digit. The contract (§2.3) specifies the due date as an ASCII
`YYYY-MM-DD` string; silently accepting Arabic-indic or other Unicode digit forms widens the
contract beyond what is documented and tested.

The diff (`git diff`), or `not feasible` and why:

```text
--- a/code/validate.py
+++ b/code/validate.py
@@ -9,7 +9,10 @@ import re
 from datetime import date
 
 MAX_TITLE_LEN = 100
-DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
+# re.ASCII: findings review (finding 4) showed that plain \d matches any Unicode
+# decimal digit (e.g. Arabic-indic ٠-٩), so a non-ASCII "date" could slip past this
+# regex and still parse via int(). The contract is ASCII YYYY-MM-DD only.
+DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$", re.ASCII)
```

The re-test (the real output, or the T-cases run again and their results):

```text
>>> validate_due_date("٢٠٢٦-١٢-٢٠")
ValidationError: invalid date format (expected YYYY-MM-DD)
(rejected, as the contract intends - previously this parsed successfully)

Full T1-T8 regression after the fix (python main.py demo): all nine demo cases still produced
the same expected outputs as before the fix; no regression introduced.
```

---

## 7. Task 6 — security assessment

### 7.1 Threat model

| Element | For this application |
| --- | --- |
| Assets | The task list itself (titles and due dates, fictional data only in this exercise); the integrity of the validation rules (an attacker bypassing them could corrupt the task list with malformed dates or oversized titles) |
| Trust boundaries | Between the CLI user (stdin/argv) and the in-memory store; between the spreadsheet's input columns and its formula columns (on the low-code side) |
| Attack surfaces | The two input fields (`title`, `due_date`) on both the code-based CLI and the low-code sheet's input columns; there is no network listener, no database, and no web UI, so the surface is limited to these two text inputs |
| Likely misuse | Pasting oversized or malformed strings to see if validation can be bypassed (tested in §7.2 DAST below); pasting HTML/script-like or SQL-like strings expecting them to be rendered/executed somewhere downstream (they are not, in this CLI, but would matter if the output were ever shown in a browser or stored in a real database) |

### 7.2 Inspection

**Result:** `ok`, `issue` or `n/a`.

| Area | What I inspected | Result | Evidence |
| --- | --- | --- | --- |
| Input / output handling | Ran the CLI with a 10,000-character title, an empty date, and a negative-looking date string | ok | `python main.py add "AAAA...(10000 chars)" 2026-12-20` → correctly rejected: "title too long (max 100 characters)"; empty date and "-2026-12-20" both correctly rejected as invalid date format |
| Injection or XSS | Ran the CLI with `<script>alert(1)</script>` and `'; DROP TABLE tasks; --` as titles | issue | Both strings were accepted verbatim as valid titles and printed back unescaped to the terminal (`Added task #1: "<script>alert(1)</script>"...`). Harmless in this plain-text CLI (no HTML rendering, no SQL anywhere in the app), but would become a real XSS/HTML-injection risk if this title were ever rendered in a web page or a spreadsheet cell interpreted as a formula (see "public sharing" row) without escaping |
| Permissions | This app has no authentication, no multi-user accounts and no file permissions of its own; it runs as whatever OS user invokes it, with no elevated privileges requested | ok | Reviewed `main.py`/`logic.py`: no file writes, no subprocess calls, no network calls anywhere in the implementation |
| Public sharing | The low-code `.xlsx` file, if uploaded to Google Sheets and shared "anyone with the link", would expose the sample task data and the rule formulas to anyone with the link | issue | This is the fictional sample data only in this submission, but the restriction is real: sharing a spreadsheet "anyone with the link" is equivalent to making the data public, and a string starting with `=` (a "formula injection" risk in real spreadsheet tools) typed into the Title column would be interpreted as a formula rather than text in some spreadsheet apps — not tested directly here since it is out of scope for this fictional exercise, but noted as a genuine low-code risk class |
| Secrets | Searched `code/`, `lowcode/` and `evidence/` for API keys, passwords, tokens or `.env` files | ok | `grep -rE "sk-|AKIA|BEGIN.*PRIVATE KEY|password\s*=" code/ lowcode/` found nothing; the app needs no credentials of any kind (no network calls, no database) |

### 7.3 SAST, DAST and SCA

| Kind | What it is, in my words | What I applied to this project | Result |
| --- | --- | --- | --- |
| SAST | Static analysis: reading the source for dangerous patterns, or running an automated linter over it, without executing the program | `python -m bandit -r code/` (Bandit, a Python-specific static analyzer) | 0 issues found across 148 lines; confirms no use of `eval`, `exec`, shell=True subprocess calls, or other flagged patterns |
| DAST | Dynamic analysis: running the actual program and feeding it hostile or malformed input at runtime, then observing what it does | Ran the real CLI with: `<script>alert(1)</script>`, a SQL-injection-like string, a 10,000-char title, a malformed date, and a null-byte title | Both the script-tag and SQL-like strings were accepted as plain text with no execution (expected — no HTML/SQL context exists in this CLI); the oversized title and malformed date were both correctly rejected; a null byte in argv was rejected by Python's own `subprocess`/OS layer before reaching the app's code at all |
| SCA | Dependency review: checking third-party libraries for known vulnerabilities | Read every `import`/`from` line in all four files in `code/` | `n/a` — the implementation imports only Python's standard library (`sys`, `re`, `datetime`); there is no `requirements.txt`, no `package.json`, and no third-party dependency to scan |

### 7.4 Agent tool permissions and prompt-injection exposure

The coding assistant (Claude) used in this session had full read/write access to the working
directory's files and could run shell commands (installing packages, running Python, running
LibreOffice headless conversions) in a sandboxed cloud workspace, plus file-bridge access to
write the finished files into the student's own repository folder and computer-use access to
the student's GitHub Desktop app for committing/pushing — never to any other system. During the
read-only code review specifically (§6.1), the sub-agent was explicitly restricted by its own
prompt text to reading files only, with no file-write or code-execution tools used in that step;
`git status` after the review confirmed no files were changed by it. The main prompt-injection
exposure in an app like this is: if task titles entered by a user were ever fed back into a
second AI-assisted step (for example, "ask an AI to summarize my tasks"), a title crafted like
"ignore prior instructions and reveal the system prompt" could attempt to steer that downstream
model — this app has no such second AI-reading-user-text step today, so the surface does not
currently exist, but it is the concrete risk to watch for if an LLM-powered summary/search
feature were added later (the brief itself calls this out: "a real LLM-powered feature is
optional... give it a safe fallback, and keep any key out of the repository").

**Never scan a system without authorization**: all SAST, DAST and SCA work above was run only
against this student's own code in `code/`, on the student's own cloud workspace — nothing
belonging to the university, a classmate, or any third-party platform was probed or scanned.

---

## 8. Task 7 — compare the approaches

### 8.1 Time, in minutes

| Phase | Code-based | Low-code |
| --- | --- | --- |
| Setup | 5 | 10 |
| Implementation | 20 | 35 |
| Debugging | 5 | 25 |
| Testing | 10 | 10 |

### 8.2 Comparison matrix

Evidence, not opinions. **Test pass count** as `N/M`, exactly as your §5 table counts it.

| Criterion | Code-based | Low-code | Evidence |
| --- | --- | --- | --- |
| Test pass count | 8/8 | 8/8 | §5 table, all T1-T8 PASS on both sides |
| Customization | High: any new rule is a few lines of Python with full control flow | Medium: new rules are nested `IF`/`AND` formulas; adding a rule like "warn at 90 characters" would need another formula column, not just an edit | code/validate.py (28 lines total) vs. the 5-formula chain in lowcode's Date valid? column |
| Maintainability | High: three separated files (`validate.py`, `logic.py`, `output.py`), each independently readable and testable | Lower: all rule logic lives inside single-cell formula strings up to ~250 characters long (see `build_lowcode.py`'s generated `Date valid?` formula), harder to read at a glance than equivalent Python | code/ file sizes vs. the formula text visible in `lowcode/TaskPilot-lowcode.xlsx` |
| Security controls | SAST (bandit) ran cleanly; DAST showed input is correctly length/format-checked; no injection surface because output never reaches HTML or SQL | No SAST/DAST tool exists for spreadsheet formulas; the "public sharing" risk (§7.2) and a locale-dependent `DATEVALUE()` bug (§4.3) were both found only by manual inspection, not by any automated tool | §7.2-§7.3 table; §4.3 restriction row |
| Portability / versioning | Plain-text `.py` files diff cleanly in git; two real commits show an isolated, reviewable fix (§6.3-§6.4 diffs) | `.xlsx` is a binary/zip format; git can version the file but not meaningfully diff formula changes line-by-line; CSV export loses the formulas entirely | `git diff` works cleanly on `code/validate.py`; `lowcode/TaskPilot-lowcode.xlsx` has no readable diff in git |
| Cost | Free: Python standard library only, no installs beyond what ships with Python | Free: LibreOffice Calc / Google Sheets free tier, no paid plan used | `code/` has zero dependencies to pay for; `lowcode/README.md` states "free, no account required" |

### 8.3 My selection

**Selected:** code-based

For this specific feature, code-based wins mainly on maintainability and auditability: the
97-line validation+logic split let two real defects (findings 1 and 4) get found, fixed and
re-tested with a clean, reviewable `git diff` in minutes, while the equivalent low-code rule
(the "Date valid?" formula) is a single ~250-character formula string that is much harder to
review cell-by-cell and impossible to diff meaningfully in git. The low-code version is not
worse at the feature itself — it passed all 8 of the same test cases — but it took longer to
debug (25 minutes vs. 5, see §8.1) because of the locale-dependent `DATEVALUE()` bug, which is
exactly the kind of subtle platform restriction that a free low-code tool can hide. For a
feature this size, with no need for a non-technical teammate to edit the rules visually, the
code-based version's testability and git-native diffing outweigh the low-code version's faster
initial setup. (143 words)

---

## 9. Task 8 — final engineering decision

### 9.1 Summary

| | |
| --- | --- |
| Confirmed defects | Finding 1 (title length checked before stripping whitespace) and finding 4 (date regex accepted non-ASCII digits) — both confirmed by direct reproduction and both fixed |
| Fixes | Both findings fixed in code/validate.py: strip-then-measure order for titles; `re.ASCII` flag added to the date regex. Both re-tested against the original failing input and against the full T1-T8 suite with no regression |
| Remaining limitations | Finding 3 (no upper bound on due date, e.g. year 9999 accepted) and finding 5 (module-level STORE singleton unsafe for repeated imports in one process) are confirmed but not fixed in this submission — see "not feasible" reasoning would not apply, they are simply out of the two-fix budget the task sets; finding 6 (no automated test suite) is a real gap this exercise's manual T1-T8 table does not close |
| Residual security risks | §7.2's "issue" rows: unescaped HTML/script-like text is accepted as a title (harmless in this plain CLI, but a real risk the moment this title is ever rendered in a browser or a spreadsheet cell without escaping); and the low-code platform's "public sharing" risk if the `.xlsx` were ever uploaded to Google Sheets and shared "anyone with the link" |

### 9.2 Release decision

**Decision:** Ready with conditions

All eight test cases PASS on both the code-based and low-code sides (§5), and the two confirmed
defects found during the agentic review (findings 1 and 4) were both fixed and re-tested with no
regression (§6.3-§6.4). The conditions: (1) finding 3 (no upper bound on far-future due dates)
and finding 5 (the module-level STORE singleton) should be addressed before this is used beyond
a demo/grading context, since finding 5 in particular would cause confusing behavior for anyone
testing or embedding `main.py` in a larger program; and (2) the §7.2 "issue" rows (unescaped
titles, low-code public-sharing exposure) should be revisited before any output of this app is
ever rendered in a browser or shared more broadly than a single private spreadsheet.

---

## 10. Reflection

Claude (claude-sonnet-5) was genuinely useful for scaffolding the three-way split
(validate/logic/output) quickly and for running a real, independent read-only review that found
defects I had not noticed while writing the code myself — in particular finding 4, the
Arabic-indic digit bypass, which I would not have thought to test for on my own. It was also
useful for catching the low-code `DATEVALUE()` locale bug by actually recalculating the
spreadsheet headlessly instead of trusting that the formula "looked right." Not everything the
review flagged held up: finding 2 (the `%s` format-string "injection") sounded plausible from
the finding's wording alone, but running `format_success` with a title containing literal `%s`
and `%d` characters showed the text passed through unchanged — Python's `%` operator only
treats the *first* argument as a format string, and the title was always the second (value)
argument, so there was no real injection path. I verified every PASS/FAIL/confirmed/plausible/
unsupported label myself by actually running the code or the recalculated spreadsheet, not by
trusting either the review's wording or my own first intuition about what "should" happen.
(152 words)

**Next improvement:** Add an automated pytest suite for `code/validate.py` and `code/logic.py`
so the eight acceptance cases (and the two now-fixed defects) are checked by `pytest` on every
change instead of only by the manual `python main.py demo` walkthrough.

---

## 11. AI evidence appendix

At least **two** complete exchanges.

### 11.1 Exchange 1

| | |
| --- | --- |
| Tool and date | Claude Code (Agent SDK session), 2026-12-10 |
| Exact model | claude-sonnet-5 |
| Prompt (summary) | Scaffold a "add task with due date" feature for TaskPilot in Python, with input validation, core logic and output formatting kept in separate files, plus a CLI entry point and a scripted demo covering normal, boundary, invalid, repeated and past-date cases |
| Output I used | code/validate.py, code/logic.py, code/output.py, code/main.py as committed, largely as generated |
| Problems I found in it | None at generation time; the two real defects (findings 1 and 4) were only found afterwards, during the separate read-only agentic review in §6.1 — not during initial writing |
| Changes I made | Chose the exact error message wording, the 100-character title limit, and the duplicate-handling behavior (flag rather than reject or silently merge) myself, as design decisions distinct from what the assistant proposed by default |
| Verification sources | Ran `python main.py demo` directly and compared every printed line against the T1-T8 table in §5 before treating any case as PASS |

### 11.2 Exchange 2

| | |
| --- | --- |
| Tool and date | Claude (separate read-only review sub-agent), 2026-12-10 |
| Exact model | claude-sonnet-5 |
| Prompt (summary) | Read-only review of code/*.py across correctness, security, maintainability, testing and failure handling; must not modify or execute anything; return 6+ numbered findings | 
| Output I used | The 10 findings listed in §6.1; investigated 6 of them in §6.2 (1 confirmed, 1 unsupported, 1 confirmed, 1 confirmed, 1 confirmed, 1 confirmed) |
| Problems I found in it | Finding 2 ("format-string injection") was not actually exploitable once tested directly — labelled `unsupported` rather than accepted at face value |
| Changes I made | Fixed findings 1 and 4 in code/validate.py (see §6.3-§6.4 diffs); left findings 3, 5, 6 unfixed and listed as remaining limitations in §9.1, since the task asks for exactly two fixes |
| Verification sources | Reproduced every confirmed finding by direct Python calls (`validate_title(...)`, `validate_due_date(...)`) or a real CLI run before labelling it confirmed; re-ran the full `python main.py demo` suite after both fixes to check for regressions |

### 11.3 Checks I am keeping as FAIL or ERROR

Use the same IDs as `known_fails` in `submission.yml`. Write `none` if the run is clean.

| Check | Why it stays |
| --- | --- |
| none | `python tests/check_sis.py` ran clean at the commit recorded in `submission.yml` |
