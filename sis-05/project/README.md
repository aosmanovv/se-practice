# Pocket Ledger

A small command-line expense tracker. Expenses are kept in a local JSON file
(`expenses.json` in the current folder, or the path in the `LEDGER_FILE` environment variable).

Python 3.10+, standard library only: nothing to install.

## Usage

```
python -m expenses add 1500 food --note "lunch" --date 2026-12-01
python -m expenses list
python -m expenses list --month 2026-12 --format csv
python -m expenses summary
python -m expenses summary --format json
python -m expenses remove 3
```

Formats: `table` (default), `csv`, `json`.

## Tests

```
python -m unittest discover -s tests -v
```
