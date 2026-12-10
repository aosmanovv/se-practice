"""
output.py - user-facing output formatting for TaskPilot's "add task" feature.

The only module that turns a result or an error into the text the user sees.
Logic and validation never format text themselves; they raise/return data.
"""


def format_success(task, warning=None):
    line = "Added task #%d: \"%s\" (due %s)" % (task["id"], task["title"], task["due_date"])
    if warning:
        line += "  [warning: %s]" % warning
    return line


def format_error(message):
    return "Rejected: %s" % message


def format_task_list(tasks):
    if not tasks:
        return "(no tasks yet)"
    return "\n".join(
        "#%d  %-30s due %s" % (t["id"], t["title"], t["due_date"]) for t in tasks
    )
