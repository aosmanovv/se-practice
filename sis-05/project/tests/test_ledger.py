import unittest

from expenses import ledger


def sample():
    return [
        {"id": 1, "date": "2026-11-03", "amount": 1500.0, "category": "food", "note": "lunch"},
        {"id": 2, "date": "2026-11-20", "amount": 900.0, "category": "transport", "note": "bus card"},
        {"id": 3, "date": "2026-12-01", "amount": 2500.0, "category": "food", "note": "groceries"},
    ]


class LedgerTest(unittest.TestCase):
    def test_total(self):
        self.assertEqual(ledger.total(sample()), 4900.0)

    def test_total_empty(self):
        self.assertEqual(ledger.total([]), 0)

    def test_by_category(self):
        self.assertEqual(ledger.by_category(sample()), {"food": 4000.0, "transport": 900.0})

    def test_in_month(self):
        self.assertEqual([e["id"] for e in ledger.in_month(sample(), "2026-11")], [1, 2])

    def test_make_expense_gets_next_id_and_normalises_category(self):
        e = ledger.make_expense(sample(), "350", "  Coffee ", "latte", "2026-12-02")
        self.assertEqual(e["id"], 4)
        self.assertEqual(e["amount"], 350.0)
        self.assertEqual(e["category"], "coffee")

    def test_remove(self):
        self.assertEqual([e["id"] for e in ledger.remove(sample(), 2)], [1, 3])


if __name__ == "__main__":
    unittest.main()
