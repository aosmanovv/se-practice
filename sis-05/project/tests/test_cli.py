import io
import os
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from unittest import mock

from expenses import cli, storage


class CliTest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path = os.path.join(self.dir.name, "ledger.json")
        storage.save_expenses(
            [{"id": 1, "date": "2026-12-01", "amount": 10.0, "category": "food", "note": ""}],
            self.path,
        )
        self.env = mock.patch.dict(os.environ, {"LEDGER_FILE": self.path})
        self.env.start()

    def tearDown(self):
        self.env.stop()
        self.dir.cleanup()

    def read_file(self):
        with open(self.path, encoding="utf-8") as f:
            return f.read()

    def run_cli(self, *argv):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            try:
                cli.main(list(argv))
                code = 0
            except SystemExit as e:
                code = e.code
        return code, out.getvalue(), err.getvalue()

    def test_R1_remove_missing_id_fails_and_keeps_the_file(self):
        before = self.read_file()
        code, out, err = self.run_cli("remove", "99")
        self.assertNotEqual(code, 0)
        self.assertNotIn("Removed", out)
        self.assertIn("99", err)
        self.assertEqual(self.read_file(), before)

    def test_R1_remove_existing_id_still_works(self):
        code, out, err = self.run_cli("remove", "1")
        self.assertEqual(code, 0)
        self.assertIn("Removed #1", out)
        self.assertEqual(storage.load_expenses(self.path), [])

    def test_R2_add_nan_amount_fails_and_saves_nothing(self):
        before = self.read_file()
        code, out, err = self.run_cli("add", "nan", "food")
        self.assertNotEqual(code, 0)
        self.assertNotIn("Added", out)
        self.assertEqual(self.read_file(), before)


if __name__ == "__main__":
    unittest.main()
