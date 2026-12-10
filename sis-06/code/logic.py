"""
logic.py - core logic for TaskPilot's "add task with due date" feature.

Holds the in-memory task store and the add_task operation. Calls into
validate.py for input checking; never formats user-facing text itself
(that is output.py's job).
"""

from validate import validate_title, validate_due_date, ValidationError


class TaskStore:
    """A minimal in-memory task list. Reset per run; no persistence (out of scope)."""

    def __init__(self):
        self._tasks = []
        self._next_id = 1

    def add_task(self, title, due_date_str, today=None):
        """Validate, then add a task. Returns (task_dict, warning_or_None).

        Raises ValidationError if the input is rejected by the contract.
        Duplicate (same title + due_date) is accepted (AC: duplicates allowed)
        but flagged with a warning string, never silently merged or counted twice.
        """
        clean_title = validate_title(title)
        parsed_date = validate_due_date(due_date_str, today=today)

        warning = None
        for existing in self._tasks:
            if existing["title"] == clean_title and existing["due_date"] == str(parsed_date):
                warning = "duplicate of task #%d" % existing["id"]
                break

        task = {
            "id": self._next_id,
            "title": clean_title,
            "due_date": str(parsed_date),
            "status": "added",
        }
        self._tasks.append(task)
        self._next_id += 1
        return task, warning

    def all_tasks(self):
        return list(self._tasks)
