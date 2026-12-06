from datetime import date


def make_expense(expenses, amount, category, note="", when=None):
    from expenses.storage import next_id
    return {
        "id": next_id(expenses),
        "date": when or date.today().isoformat(),
        "amount": float(amount),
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
