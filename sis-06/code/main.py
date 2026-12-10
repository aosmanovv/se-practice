"""
main.py - TaskPilot CLI entry point.

Usage:
    python main.py add "<title>" <YYYY-MM-DD>
    python main.py list
    python main.py demo        # runs a small scripted demo of several cases

Fictional data only, in-memory, no persistence. See ../report.md for the
feature contract and ../../tests for the acceptance test suite.
"""

import sys

from logic import TaskStore
from output import format_success, format_error, format_task_list
from validate import ValidationError

STORE = TaskStore()


def run_add(title, due_date_str):
    try:
        task, warning = STORE.add_task(title, due_date_str)
        print(format_success(task, warning))
        return 0
    except ValidationError as e:
        print(format_error(e.message))
        return 1


def run_demo():
    """A scripted walk-through of normal, boundary, invalid, repeated and
    error cases, for a quick manual demonstration (see evidence/code-....png)."""
    cases = [
        ("Buy groceries", "2026-12-20"),
        ("Submit report", "2026-12-11"),
        ("X" * 100, "2026-12-25"),
        ("X" * 101, "2026-12-25"),
        ("", "2026-12-25"),
        ("Call dentist", "2026-13-01"),
        ("Pay rent", "2026-12-15"),
        ("Pay rent", "2026-12-15"),
        ("Renew license", "2020-01-01"),
    ]
    print("=== TaskPilot demo ===")
    for title, due in cases:
        shown = title if title else "<empty>"
        print("\n> add \"%s\" %s" % (shown, due))
        run_add(title, due)
    print("\n=== current task list ===")
    print(format_task_list(STORE.all_tasks()))


def main(argv):
    if not argv:
        print("usage: python main.py [add \"<title>\" <YYYY-MM-DD> | list | demo]")
        return 2
    cmd = argv[0]
    if cmd == "add" and len(argv) == 3:
        return run_add(argv[1], argv[2])
    if cmd == "list":
        print(format_task_list(STORE.all_tasks()))
        return 0
    if cmd == "demo":
        run_demo()
        return 0
    print("usage: python main.py [add \"<title>\" <YYYY-MM-DD> | list | demo]")
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
