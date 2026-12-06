# AGENTS.md — Pocket Ledger

Instructions for a coding agent (and for people) working in this folder.

## Purpose

Pocket Ledger is a small command-line expense tracker. It adds, lists, filters, summarises and
removes expenses kept in one local JSON file. It is a personal tool: no server, no network, no
accounts.

## Architecture

| File | What it does |
| --- | --- |
| `expenses/__main__.py` | entry point for `python -m expenses`; calls `cli.main()` |
| `expenses/cli.py` | argument parsing (`argparse`), the four commands, and the table / csv / json output |
| `expenses/ledger.py` | pure logic on a list of expense dicts: `make_expense`, `total`, `by_category`, `in_month`, `remove` |
| `expenses/storage.py` | reading and writing the JSON file (`load_expenses`, `save_expenses`), `next_id` |
| `tests/` | `unittest` tests for `ledger.py` and `storage.py` |

An expense is a dict: `{"id": int, "date": "YYYY-MM-DD", "amount": float, "category": str, "note": str}`.
The data file is `expenses.json` in the current folder, or the path in the `LEDGER_FILE`
environment variable.

## Setup

- Python 3.10 or newer. Standard library only: there is nothing to install and no virtual
  environment is needed.
- Run every command from this folder (`project/`).

## Safe commands

These are the only commands an agent runs without asking:

```text
python -m unittest discover -s tests -v      # test: all tests
python -m compileall -q expenses tests       # build check: every file compiles
python -m expenses --help                    # run: shows the commands, changes nothing
```

To try a command that writes (`add`, `remove`), **always point it at a scratch file first**, never
at the real ledger:

```text
# PowerShell
$env:LEDGER_FILE = "$env:TEMP\ledger_scratch.json"
# bash
export LEDGER_FILE=/tmp/ledger_scratch.json
```

Lint and type check: **none is configured in this project.** Do not add one without review (see
Forbidden actions).

## Coding conventions

- Standard library only.
- `ledger.py` stays pure: no file access, no printing, no `input()`. Files are only touched in
  `storage.py`; printing is only done in `cli.py`.
- Functions return new lists; they do not change the list they were given.
- Dates are ISO strings `YYYY-MM-DD`; months are `YYYY-MM`.
- 4-space indentation, `snake_case` names, no new global state.
- Keep changes small: one problem per commit, with a message that says what and why.

## Test expectations

- `python -m unittest discover -s tests -v` must end with `OK` before a change is finished.
- A bug fix comes with a test that fails before the fix and passes after it. A test for a risk
  from the register starts with the risk ID (`test_R1_...`).
- Tests never touch the real `expenses.json`: they use `tempfile` or in-memory lists.
- Report the real output of the run. Never write that tests pass without having run them.

## Forbidden actions

An agent must **never**:

1. **Commit secrets** — no keys, passwords, tokens, `.env` files or real personal or financial
   data (including a real `expenses.json`).
2. **Deploy to production** — this project has no deployment; do not publish it to PyPI, a server
   or any other place.
3. **Run destructive commands** — no `rm -rf`, `del /s`, `git reset --hard`, `git push --force`,
   `git clean`, and no `add` / `remove` against the real ledger file.
4. **Change dependencies without review** — do not add a third-party package, a
   `requirements.txt`, a `pyproject.toml` or a new tool without a human approving it first.

Also: do not merge your own changes. Every change is reviewed by a human as a diff before it is
accepted.
