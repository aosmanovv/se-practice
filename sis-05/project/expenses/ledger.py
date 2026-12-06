import math
from datetime import date


def parse_amount(text):
    """Return the amount as a float; reject anything that is not a finite number above zero."""
    amount = float(text)
    if not math.isfinite(amount) or amount <= 0:
        raise ValueError(f"amount must be a finite number above 0, got {text!r}")
    return amount


def make_expense(expenses, amount, category, note="", when=None):
    from expenses.storage import next_id
    return {
        "id": next_id(expenses),
        "date": when or date.today().isoformat(),
        "amount": parse_amount(amount),
        "category": category.strip().lower(),
        "note": note,
    }


def total(expenses):
    return sum(e["amount"] for e in expenses)


def by_category(expenses):
    result = {}
    for e in expenses:
        result[e["category"]] = result.get(e["category"], 0) + e["amount"]
    return result


def in_month(expenses, month):
    # month is "YYYY-MM"
    return [e for e in expenses if e["date"].startswith(month)]


def remove(expenses, expense_id):
    return [e for e in expenses if e["id"] != expense_id]
