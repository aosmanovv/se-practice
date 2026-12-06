import os
import tempfile
import unittest

from expenses import storage


class StorageTest(unittest.TestCase):
    def test_missing_file_is_empty_list(self):
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(storage.load_expenses(os.path.join(d, "none.json")), [])

    def test_save_then_load(self):
        with tempfile.TemporaryDirectory() as d:
            path = os.path.join(d, "x.json")
            data = [{"id": 1, "date": "2026-12-01", "amount": 10.0, "category": "food", "note": ""}]
            storage.save_expenses(data, path)
            self.assertEqual(storage.load_expenses(path), data)

    def test_next_id(self):
        self.assertEqual(storage.next_id([]), 1)
        self.assertEqual(storage.next_id([{"id": 4}, {"id": 2}]), 5)


if __name__ == "__main__":
    unittest.main()
