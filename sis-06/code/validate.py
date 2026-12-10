"""
validate.py - input validation for TaskPilot's "add task with due date" feature.

Pure functions only: no I/O, no printing. Returns a ValidationError with a
stable, user-facing message, or None when the input is acceptable.
"""

import re
from datetime import date

MAX_TITLE_LEN = 100
# re.ASCII: findings review (finding 4) showed that plain \d matches any Unicode
# decimal digit (e.g. Arabic-indic ٠-٩), so a non-ASCII "date" could slip past this
# regex and still parse via int(). The contract is ASCII YYYY-MM-DD only.
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$", re.ASCII)


class ValidationError(Exception):
    def __init__(self, message):
        super().__init__(message)
        self.message = message


def validate_title(title):
    """Raise ValidationError if the title is empty, whitespace-only, or too long."""
    if title is None or not str(title).strip():
        raise ValidationError("title is required")
    # findings review (finding 1): strip BEFORE measuring length, not after - a
    # title padded with whitespace that is <=100 chars once stripped must not be
    # rejected just because the raw, unstripped string ran longer.
    stripped = title.strip()
    if len(stripped) > MAX_TITLE_LEN:
        raise ValidationError("title too long (max %d characters)" % MAX_TITLE_LEN)
    return stripped


def validate_due_date(due_date_str, today=None):
    """Raise ValidationError if the date string is not YYYY-MM-DD, not a real
    calendar date, or earlier than today. Returns a date object on success."""
    today = today or date.today()
    if not due_date_str or not DATE_RE.match(str(due_date_str)):
        raise ValidationError("invalid date format (expected YYYY-MM-DD)")
    year, month, day = (int(p) for p in due_date_str.split("-"))
    try:
        parsed = date(year, month, day)
    except ValueError:
        raise ValidationError("invalid date format (expected YYYY-MM-DD)")
    if parsed < today:
        raise ValidationError("due date is in the past")
    return parsed
