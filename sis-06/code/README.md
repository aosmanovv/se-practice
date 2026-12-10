# TaskPilot — code-based implementation

A minimal in-memory task tracker. Feature under test: **add a task with a title and a due
date**, rejecting an empty/too-long title or an invalid/past due date.

## Structure

| File | Role |
| --- | --- |
| `validate.py` | input validation only — `validate_title`, `validate_due_date` |
| `logic.py` | core logic — `TaskStore.add_task` (duplicate detection, id assignment) |
| `output.py` | user-facing text — `format_success`, `format_error`, `format_task_list` |
| `main.py` | CLI entry point wiring the three together |

## Requirements

Python 3.8+. Standard library only, no third-party dependencies.

## Run it

```text
cd code
python main.py demo                       # scripted walk-through of several cases
python main.py add "Buy groceries" 2026-12-20
python main.py add "" 2026-12-20           # rejected: title is required
python main.py list
```

## Fictional data

All task titles and dates above are fictional sample data for grading purposes only.
