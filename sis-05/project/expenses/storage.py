import json
import os

DEFAULT_FILE = "expenses.json"


def data_file():
    return os.environ.get("LEDGER_FILE", DEFAULT_FILE)


def load_expenses(path=None):
    path = path or data_file()
    if not os.path.exists(path):
        return []
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def save_expenses(expenses, path=None):
    path = path or data_file()
    with open(path, "w", encoding="utf-8") as f:
        json.dump(expenses, f, indent=2)


def next_id(expenses):
    if not expenses:
        return 1
    return max(e["id"] for e in expenses) + 1
